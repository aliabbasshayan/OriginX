import { motion } from 'framer-motion';
import { Gauge, Layers, ScanText, Lock, Zap, FileSearch } from 'lucide-react';
import SectionHeading from '@/components/SectionHeading';
import { fadeUp } from '@/components/SectionHeading';

const FEATURES = [
  {
    icon: Layers,
    title: 'Three-model ensemble',
    desc: 'TF-IDF logistic regression, a TF-IDF MLP and a BGE embedding MLP each cast a weighted vote — no single point of failure.',
  },
  {
    icon: Gauge,
    title: 'Calibrated threshold',
    desc: 'A frozen decision threshold of 0.05812 tuned on validation data separates human from AI output by optimising macro-F1.',
  },
  {
    icon: ScanText,
    title: 'Lexical + semantic',
    desc: 'Traditional sparse features capture word patterns; transformer embeddings capture meaning. Both perspectives, one verdict.',
  },
  {
    icon: Zap,
    title: 'Fast by design',
    desc: 'Lightweight classical models do the heavy lifting, keeping analysis responsive without GPU infrastructure.',
  },
  {
    icon: FileSearch,
    title: 'Explainable output',
    desc: 'Every result shows per-model contributions, text statistics and a plain-language summary — never just a score.',
  },
  {
    icon: Lock,
    title: 'Responsible framing',
    desc: 'Probabilities are presented as evidence, not proof. OriginX is built to assist judgement, never replace it.',
  },
];

export default function Features() {
  return (
    <section className="py-24 sm:py-28 border-t border-white/[0.04]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          label="Features"
          title={<>Built for careful, <span className="text-gradient">evidence-based</span> detection</>}
          description="OriginX combines complementary model families so that no single weakness decides an outcome."
        />

        <div className="mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              custom={i % 3}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-60px' }}
              className="group glass-panel p-7 hover:border-violet/30 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet/20 to-azure/10 border border-white/[0.08] flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <f.icon size={19} className="text-violet-soft" />
              </div>
              <h3 className="mt-5 font-semibold text-white">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
