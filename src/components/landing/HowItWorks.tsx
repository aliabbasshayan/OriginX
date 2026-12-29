import { motion } from 'framer-motion';
import { PenLine, Cpu, Gauge } from 'lucide-react';
import SectionHeading from '@/components/SectionHeading';
import { fadeUp } from '@/components/SectionHeading';

const STEPS = [
  {
    icon: PenLine,
    step: '01',
    title: 'Submit your text',
    desc: 'Paste or type any passage of 20+ words into the detection workspace. Your text stays in the editor until you choose to analyse it.',
  },
  {
    icon: Cpu,
    step: '02',
    title: 'Ensemble analysis',
    desc: 'The text is featurised twice: TF-IDF vectors for lexical structure and BGE embeddings for semantics. Three models score both views.',
  },
  {
    icon: Gauge,
    step: '03',
    title: 'Verdict & evidence',
    desc: 'Weighted scores are combined against the decision threshold, producing a classification, per-model contributions and honest confidence.',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 sm:py-28 border-t border-white/[0.04] bg-night-900/30">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          label="How it works"
          title={<>From words to verdict in <span className="text-gradient">three steps</span></>}
        />

        <div className="mt-16 relative grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="hidden md:block absolute top-[52px] left-[16%] right-[16%] h-px bg-gradient-to-r from-violet/40 via-azure/40 to-violet/40" />
          {STEPS.map((s, i) => (
            <motion.div
              key={s.step}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-60px' }}
              className="relative text-center px-2"
            >
              <div className="relative mx-auto w-[104px] h-[104px]">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-violet/25 to-azure/15 border border-white/[0.08]" />
                <div className="absolute inset-[10px] rounded-full bg-night-800 flex items-center justify-center">
                  <s.icon size={28} className="text-violet-soft" />
                </div>
                <span className="absolute -top-1 -right-1 text-[11px] font-mono font-semibold text-violet-soft bg-night-950 border border-violet/30 rounded-full px-2 py-0.5">
                  {s.step}
                </span>
              </div>
              <h3 className="mt-6 font-semibold text-white text-lg">{s.title}</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed max-w-xs mx-auto">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
