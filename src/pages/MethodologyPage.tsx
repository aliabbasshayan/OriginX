import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Binary, BrainCircuit, Layers, SlidersHorizontal } from 'lucide-react';
import { fadeUp } from '@/components/SectionHeading';

const MODELS = [
  {
    icon: Binary,
    name: 'TF-IDF + Logistic Regression',
    weight: '12%',
    role: 'Sparse lexical baseline',
    desc: 'Term-frequency inverse-document-frequency vectors capture which words appear and how often. A logistic regression head turns those counts into a fast, interpretable signal — excellent at surfacing repetitive phrasing and common generation patterns.',
  },
  {
    icon: Layers,
    name: 'TF-IDF + MLP',
    weight: '82%',
    role: 'Deep lexical structure',
    desc: 'The same TF-IDF features feed a small multi-layer perceptron that learns non-linear combinations of word statistics. This is the ensemble\'s strongest member, catching subtler lexical fingerprints that a linear model misses.',
  },
  {
    icon: BrainCircuit,
    name: 'BGE Embeddings + MLP',
    weight: '6%',
    role: 'Semantic understanding',
    desc: 'The text is embedded with a BGE transformer, producing dense vectors that encode meaning rather than word counts. A compact MLP reads those embeddings, adding a meaning-level perspective on coherence and style.',
  },
];

export default function MethodologyPage() {
  useEffect(() => {
    document.title = 'Methodology — OriginX';
  }, []);

  return (
    <div className="pt-28 pb-24 bg-hero-radial min-h-screen">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="max-w-3xl">
          <p className="section-label">Methodology</p>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.15]">
            How OriginX decides
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-400 leading-relaxed">
            OriginX is a weighted ensemble of three models spanning two feature families: traditional TF-IDF text
            statistics and modern semantic embeddings. Together they cover both how a text is written and what it
            appears to mean.
          </p>
        </motion.div>

        <div className="mt-16 space-y-5">
          {MODELS.map((m, i) => (
            <motion.article
              key={m.name}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-60px' }}
              className="glass-panel p-7 sm:p-8 flex flex-col sm:flex-row gap-6 hover:border-white/[0.14] transition-colors duration-300"
            >
              <div className="shrink-0">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet/20 to-azure/10 border border-white/[0.08] flex items-center justify-center">
                  <m.icon size={22} className="text-violet-soft" />
                </div>
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-lg font-bold text-white">{m.name}</h2>
                  <span className="font-mono text-sm font-semibold text-violet-soft bg-violet/10 border border-violet/25 rounded-full px-3 py-1">
                    {m.weight} of ensemble
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium uppercase tracking-wider text-slate-500">{m.role}</p>
                <p className="mt-3 text-sm text-slate-400 leading-relaxed">{m.desc}</p>
              </div>
            </motion.article>
          ))}
        </div>

        <motion.section
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-12 glass-panel p-8 sm:p-10"
        >
          <div className="flex items-center gap-3">
            <SlidersHorizontal size={20} className="text-azure" />
            <h2 className="font-display text-xl font-bold text-white">Decision threshold</h2>
          </div>
          <p className="mt-4 text-sm sm:text-[15px] text-slate-400 leading-relaxed">
            The three model outputs are combined into a single weighted score. That score is compared against a frozen
            decision threshold selected on the validation split to optimise macro-F1 across human and AI classes.
          </p>
          <div className="mt-6 rounded-xl bg-night-900/70 border border-white/[0.08] px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">Classification threshold</p>
              <p className="mt-1 font-mono text-3xl font-bold text-gradient">0.05812</p>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
              Scores above this value lean towards AI-generated; below it, towards human-written. The threshold is
              intentionally low to stay sensitive rather than permissive.
            </p>
          </div>
        </motion.section>

        <motion.section
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-6 glass-panel p-8 sm:p-10"
        >
          <h2 className="font-display text-xl font-bold text-white">Why combine classical and semantic features?</h2>
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl bg-night-900/50 border border-white/[0.06] p-6">
              <p className="text-sm font-semibold text-white">Traditional text features</p>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                TF-IDF vectors are cheap, stable and surprisingly strong at detecting the statistical rhythms of
                machine-written prose — repeated constructions, uniform sentence lengths and generic phrasing.
              </p>
            </div>
            <div className="rounded-xl bg-night-900/50 border border-white/[0.06] p-6">
              <p className="text-sm font-semibold text-white">Semantic embeddings</p>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Embeddings understand what the text says, not just how it is worded. They pick up meaning-level
                signals — overly smooth topical flow, low lexical surprise — that surface statistics can miss.
              </p>
            </div>
          </div>
          <p className="mt-6 text-sm text-slate-400 leading-relaxed">
            Blending both families means the ensemble is robust: when one perspective is inconclusive, the others can
            still contribute evidence. Full details of the design principles are on the{' '}
            <Link to="/about" className="text-violet-soft hover:text-white transition-colors font-medium">
              About page
            </Link>
            .
          </p>
        </motion.section>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="mt-14 text-center"
        >
          <Link to="/workspace" className="btn-primary !px-7 !py-3.5">
            Try the workspace
            <ArrowRight size={16} />
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
