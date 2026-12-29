import modal

app = modal.App("text-detector-test")

image = modal.Image.debian_slim().pip_install("torch")

@app.function(image=image, gpu="T4", timeout=600)
def test_gpu():
    import torch
    print("GPU available:", torch.cuda.is_available())
    print("GPU:", torch.cuda.get_device_name(0))
    return torch.cuda.get_device_name(0)

@app.local_entrypoint()
def main():
    print("Testing Modal GPU...")
    print("Result:", test_gpu.remote())