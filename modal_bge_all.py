
import modal

app = modal.App("text-detector-bge-complete")

VOLUME_NAME = "text-detector-bge-data"
volume = modal.Volume.from_name(VOLUME_NAME)

image = (
    modal.Image.debian_slim(python_version="3.11")
    .pip_install("sentence-transformers", "pandas", "numpy")
)

@app.function(
    image=image,
    gpu="T4",
    timeout=86400,
    cpu=8,
    memory=32768,
    volumes={"/data": volume}
)
def generate_all_embeddings():

    import os
    import json
    import numpy as np
    import pandas as pd
    import torch

    from pathlib import Path
    from sentence_transformers import SentenceTransformer

    assert torch.cuda.is_available(), "CUDA GPU not available!"

    print("GPU:", torch.cuda.get_device_name(0))

    MODEL_NAME = "BAAI/bge-small-en-v1.5"

    model = SentenceTransformer(MODEL_NAME, device="cuda")
    model.max_seq_length = 512

    print("Model loaded:", MODEL_NAME)

    CHUNK_SIZE = 1000
    BATCH_SIZE = 64
    EMBEDDING_DIM = 384

    SPLITS = {
        "train": 3472143,
        "valid": 873859,
        "test": 1085073
    }

    results = {}

    def save_npy(path, array):
        temp = path.with_name(path.name + ".tmp")
        with open(temp, "wb") as f:
            np.save(f, array)
        os.replace(temp, path)

    def save_json(path, data):
        temp = path.with_name(path.name + ".tmp")
        with open(temp, "w") as f:
            json.dump(data, f)
        os.replace(temp, path)

    for split, expected_rows in SPLITS.items():

        print(f"\nStarting split: {split}")

        csv_path = Path(f"/data/splits/{split}.csv")

        if split == "train":
            output_dir = Path("/data/embeddings/train/train")
        else:
            output_dir = Path(f"/data/embeddings/{split}")

        output_dir.mkdir(parents=True, exist_ok=True)

        checkpoint_path = output_dir / "checkpoint.json"

        # Verify existing continuous chunks
        resume_rows = 0

        while resume_rows < expected_rows:

            emb_path = output_dir / f"embeddings_{resume_rows:09d}.npy"
            label_path = output_dir / f"labels_{resume_rows:09d}.npy"

            if not emb_path.exists() and not label_path.exists():
                break

            if not emb_path.exists() or not label_path.exists():
                raise RuntimeError(
                    f"Incomplete chunk at row {resume_rows}"
                )

            emb = np.load(emb_path, mmap_mode="r")
            labels = np.load(label_path, mmap_mode="r")

            expected_chunk = min(
                CHUNK_SIZE,
                expected_rows - resume_rows
            )

            assert emb.shape == (expected_chunk, EMBEDDING_DIM)
            assert labels.shape == (expected_chunk,)

            resume_rows += expected_chunk

        print("Already completed:", resume_rows)

        save_json(
            checkpoint_path,
            {"completed_rows": resume_rows}
        )

        # Read CSV safely and skip already completed records
        reader = pd.read_csv(csv_path, chunksize=CHUNK_SIZE)

        current_row = 0
        saved_chunks = 0

        for df in reader:

            if current_row < resume_rows:

                skip = min(
                    len(df),
                    resume_rows - current_row
                )

                df = df.iloc[skip:]
                current_row += skip

                if df.empty:
                    continue

            texts = df["text"].astype(str).tolist()

            labels = df["label"].to_numpy(dtype=np.int64)

            embeddings = model.encode(
                texts,
                batch_size=BATCH_SIZE,
                show_progress_bar=False,
                convert_to_numpy=True,
                normalize_embeddings=True
            ).astype(np.float32)

            assert embeddings.shape == (len(texts), EMBEDDING_DIM)
            assert np.isfinite(embeddings).all()

            emb_path = output_dir / f"embeddings_{current_row:09d}.npy"
            label_path = output_dir / f"labels_{current_row:09d}.npy"

            assert not emb_path.exists()
            assert not label_path.exists()

            save_npy(emb_path, embeddings)
            save_npy(label_path, labels)

            current_row += len(texts)
            saved_chunks += 1

            save_json(
                checkpoint_path,
                {"completed_rows": current_row}
            )

            if saved_chunks % 10 == 0:
                volume.commit()
                print(split, current_row, "/", expected_rows)

        assert current_row == expected_rows, (
            f"{split}: expected {expected_rows}, got {current_row}"
        )

        volume.commit()

        results[split] = {
            "completed_rows": current_row,
            "status": "complete"
        }

        print(f"{split} COMPLETE:", current_row)

    return results


@app.local_entrypoint()
def main():

    result = generate_all_embeddings.remote()

    print("\nALL SPLITS COMPLETED")
    print(result)
