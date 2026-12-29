import { ReactNode } from 'react';
import { motion } from 'framer-motion';

export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

interface SectionHeadingProps {
  label: string;
  title: ReactNode;
  description?: string;
  align?: 'left' | 'center';
}

export default function SectionHeading({ label, title, description, align = 'center' }: SectionHeadingProps) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-80px' }}
      className={`max-w-2xl ${align === 'center' ? 'mx-auto text-center' : ''}`}
    >
      <p className="section-label">{label}</p>
      <h2 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-[1.2]">{title}</h2>
      {description && <p className="mt-4 text-base text-slate-400 leading-relaxed">{description}</p>}
    </motion.div>
  );
}
