import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import SectionHeading from '@/components/SectionHeading';
import { fadeUp } from '@/components/SectionHeading';

const MODELS = [
  { name: 'TF-IDF + Logistic Regression', weight: '12%', role: 'Sparse lexical baseline', color: 'bg-azure', bar: 'w-[12%]' },
  { name: 'TF-IDF + MLP', weight: '82%', role: 'Deep lexical structure', color: 'bg-violet', bar: 'w-[82%]' },
  { name: 'BGE Embeddings + MLP', weight: '6%', role: 'Semantic understanding', color: 'bg-emerald-400', bar: 'w-[6%]' },
];

export default function TechOverview() {
  return (
    <section className="py-24 sm:py-28 border-t border-white/[0.04]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
        <SectionHeading
          align="left"
          label="Model technology"
          title={<>A balanced ensemble of <span className="text-gradient">classical and neural</span> models</>}
          description="OriginX blends traditional text features with modern semantic embeddings. Each model contributes a fixed, transparent weight to the final decision — no black box."
        />

        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="glass-panel p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 mb-6">Ensemble weighting</p>
          <div className="space-y-6">
            {MODELS.map((m, i) => (
              <motion.div key={m.name} custom={i} variants={fadeUp}>
                <div className="flex items-baseline justify-between mb-2">
                  <div>
                    <p className="text-sm font-semibold text-white">{m.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{m.role}</p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-violet-soft">{m.weight}</span>
                </div>
                <div className="h-2 rounded-full bg-night-600 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: m.weight }}
                    viewport={{ once: true }}
                    transition={{ duration: 1, delay: i * 0.15, ease: 'easeOut' }}
                    className={`h-full ${m.color} rounded-full`}
                  />
                </div>
              </motion.div>
            ))}
          </div>
          <Link to="/methodology" className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-soft hover:text-white transition-colors group">
            Read the full methodology
            <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
