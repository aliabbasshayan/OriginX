# Project memory

## Product intent & audience

- **OriginX** — frontend-only AI text detection SaaS (portfolio + research demo quality); user will connect their own Python FastAPI backend later. No backend, DB, or fake inference.
- Audience: professional/academic evaluators; results must not look like real predictions — sample data always clearly badged.
- Backend integration surface: typed service layer with a clearly marked placeholder handler in `services/`; UI typed to a backend response shape.

## Brand personality & voice

- Premium, precise, honest; inspired by Linear/Vercel/Stripe.
- Transparent about AI limitations: confidence disclaimers, responsible-AI messaging, honest limitations list on About.
- Tagline: "Discover the Origin of Every Word."

## Visual design & UX direction

- Dark SaaS theme: deep charcoal / midnight navy backgrounds; violet + electric blue accents; subtle gradients, glass panels; avoid glowing effects and decorative filler cards.
- Typography: Inter (body) + Space Grotesk (display/headings).
- Landing: hero with subtle grid backdrop, dual CTAs (Analyze Text → workspace, Explore Technology → methodology), animated product preview with "sample" badge, features grid, 3-step How It Works, ensemble-weighting tech overview, Responsible AI section, professional footer.
- Workspace: large editor, Paste/Clear, live word/char counters, min 20 words with "N more words needed" hint, inline error banner, staged animated loading state.
- Results: verdict card, AI/human probabilities, Recharts bar comparison + radar for model contributions, text stats (words, chars, sentences, paragraphs, avg sentence length), summary, disclaimer; amber "Sample data for design preview only" banner.
- Framer Motion: page transitions, scroll-reveal animations, animated loading stages; responsive mobile menu.
- Custom origin-themed logo mark built with Lucide iconography.

## Decisions, constraints & rationale

- Stack: React + Vite + TypeScript + Tailwind; Framer Motion, Recharts, lucide-react. No extra UI/icon packages per global instructions.
- Model facts (fixed, from user): TF-IDF LogReg 12%, TF-IDF MLP 82%, BGE MLP 6%; decision threshold 0.05812; combines classical TF-IDF features with BGE semantic embeddings.
- Architecture: `src/{components,pages,layouts,hooks,services,types,assets}` with `@/` alias.
- Build + typecheck verified passing.

## Open questions & assumptions

- Exact backend response JSON shape not yet defined by user; frontend types are provisional and may need alignment.
- Min word count (20) chosen for validation; confirm actual backend minimum.
- Analysis loading flow (3-stage animation) is simulated timing until real API latency is known.
- No auth implemented; none requested so far.