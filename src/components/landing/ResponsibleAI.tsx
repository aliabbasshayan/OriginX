import { motion } from 'framer-motion';
import { Scale, Eye, HandHeart } from 'lucide-react';
import SectionHeading from '@/components/SectionHeading';
import { fadeUp } from '@/components/SectionHeading';

const PRINCIPLES = [
  {
    icon: Scale,
    title: 'Evidence, not verdicts',
    desc: 'OriginX reports probability and confidence — never a definitive accusation. Human review always comes first.',
  },
  {
    icon: Eye,
    title: 'Full transparency',
    desc: 'Model weights, decision threshold and known limitations are published openly on the methodology page.',
  },
  {
    icon: HandHeart,
    title: 'Bias awareness',
    desc: 'Detection systems can perform unevenly across languages, topics and writing styles. We name those limits instead of hiding them.',
  },
];

export default function ResponsibleAI() {
  return (
    <section className="py-24 sm:py-28 border-t border-white/[0.04] bg-night-900/30">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          label="Responsible AI"
          title={<>Detection is a signal. <span className="text-gradient">People decide.</span></>}
          description="Automated authorship detection carries real consequences. OriginX is designed around honesty about what a model can and cannot know."
        />
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5">
          {PRINCIPLES.map((p, i) => (
            <motion.div
              key={p.title}
              custom={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: '-60px' }}
              className="glass-panel p-7"
            >
              <p.icon size={22} className="text-azure" />
              <h3 className="mt-4 font-semibold text-white">{p.title}</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">{p.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
