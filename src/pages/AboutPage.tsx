import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, Code2, ShieldCheck, AlertTriangle } from 'lucide-react';
import { fadeUp } from '@/components/SectionHeading';

const STACK = [
  { category: 'Frontend', detail: 'React with TypeScript, built with Vite and styled with Tailwind CSS.' },
  { category: 'Interaction', detail: 'Framer Motion for page transitions and micro-interactions throughout.' },
  { category: 'Visualisation', detail: 'Recharts renders probability comparisons and model contribution views.' },
  { category: 'Icons', detail: 'Lucide React provides the consistent icon system across the product.' },
  { category: 'Detection core', detail: 'A local FastAPI backend serving the trained Python TF-IDF + BGE weighted ensemble.' },
];

const PRINCIPLES = [
  {
    title: 'Human oversight first',
    desc: 'Every result is framed as supporting evidence for a human decision-maker. OriginX never recommends punitive action on its own.',
  },
  {
    title: 'Transparent by construction',
    desc: 'Model weights, the decision threshold and evaluation context are published on the methodology page — nothing is hidden behind abstraction.',
  },
  {
    title: 'Honest uncertainty',
    desc: 'Low-confidence results are labelled as such, and every result carries a reminder that probability is not proof.',
  },
  {
    title: 'Privacy-respecting flow',
    desc: 'Analyses run only on text the user actively submits, and the interface is designed to avoid encouraging surveillance use.',
  },
];

const LIMITATIONS = [
  'Detection models can be inaccurate on short texts, heavily edited or co-written passages, and non-English writing.',
  'Performance varies across topics, genres and writing skill levels — formal academic prose and casual messaging behave very differently.',
  'Adversarial edits (paraphrasing, deliberate humanisation) can shift results substantially.',
  'A high AI score does not prove machine authorship, and a low score does not prove human authorship.',
  'Results depend on the trained ensemble models and frozen validation threshold (0.05812); always treat scores as probabilistic evidence.',
];

export default function AboutPage() {
  useEffect(() => {
    document.title = 'About — OriginX';
  }, []);

  return (
    <div className="pt-28 pb-24 bg-hero-radial min-h-screen">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <p className="section-label">About</p>
          <h1 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.15]">
            Research, built with care
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-400 leading-relaxed">
            OriginX is a research demonstration project: a complete product experience for AI text detection,
            designed to show how probabilistic authorship signals can be presented honestly and beautifully.
          </p>
        </motion.div>

        <motion.section
          id="overview"
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-14 glass-panel p-8 sm:p-10"
        >
          <div className="flex items-center gap-3">
            <Compass size={20} className="text-violet-soft" />
            <h2 className="font-display text-xl font-bold text-white">Project overview</h2>
          </div>
          <p className="mt-4 text-sm sm:text-[15px] text-slate-400 leading-relaxed">
            The project explores a simple question: what should a responsible AI-detection product look like? The
            answer combines a weighted three-model ensemble — two models reading lexical structure, one reading
            meaning — with an interface that always shows its evidence, its uncertainty and its limits. It is built
            as a portfolio-quality demonstration of both the machine-learning workflow and the product thinking
            around it.
          </p>
        </motion.section>

        <motion.section
          id="stack"
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-6 glass-panel p-8 sm:p-10"
        >
          <div className="flex items-center gap-3">
            <Code2 size={20} className="text-azure" />
            <h2 className="font-display text-xl font-bold text-white">Technology stack</h2>
          </div>
          <div className="mt-6 space-y-2.5">
            {STACK.map((s) => (
              <div
                key={s.category}
                className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-5 rounded-xl bg-night-900/50 border border-white/[0.05] px-5 py-3.5"
              >
                <span className="text-sm font-semibold text-white sm:w-40 shrink-0">{s.category}</span>
                <span className="text-sm text-slate-400 leading-relaxed">{s.detail}</span>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.section
          id="responsible-ai"
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-6 glass-panel p-8 sm:p-10"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck size={20} className="text-emerald-400" />
            <h2 className="font-display text-xl font-bold text-white">Responsible AI principles</h2>
          </div>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="rounded-xl bg-night-900/50 border border-white/[0.06] p-5">
                <p className="text-sm font-semibold text-white">{p.title}</p>
                <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </motion.section>

        <motion.section
          id="limitations"
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-6 glass-panel p-8 sm:p-10"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle size={20} className="text-amber-300" />
            <h2 className="font-display text-xl font-bold text-white">Limitations</h2>
          </div>
          <ul className="mt-6 space-y-3">
            {LIMITATIONS.map((l, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-400 leading-relaxed">
                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-amber-300/70 shrink-0" />
                {l}
              </li>
            ))}
          </ul>
        </motion.section>

        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="mt-14 text-center"
        >
          <Link to="/workspace" className="btn-primary !px-7 !py-3.5">
            Open the workspace
            <ArrowRight size={16} />
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
