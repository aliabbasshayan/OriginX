import { Link } from 'react-router-dom';
import { Github, Mail } from 'lucide-react';
import Logo from './Logo';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Detection Workspace', to: '/workspace' },
      { label: 'How It Works', to: '/#how-it-works' },
      { label: 'Model Technology', to: '/methodology' },
    ],
  },
  {
    title: 'Research',
    links: [
      { label: 'Methodology', to: '/methodology' },
      { label: 'Responsible AI', to: '/about#responsible-ai' },
      { label: 'Limitations', to: '/about#limitations' },
    ],
  },
  {
    title: 'Project',
    links: [
      { label: 'About', to: '/about' },
      { label: 'Technology Stack', to: '/about#stack' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-night-900/40">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <Logo />
            <p className="mt-4 text-sm text-slate-400 leading-relaxed max-w-xs">
              Discover the origin of every word. OriginX is a research-driven platform for detecting AI-generated text with transparency and care.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="mailto:hello@originx.ai"
                className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-white/[0.06] transition-colors"
                aria-label="Email"
              >
                <Mail size={17} />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-white/[0.06] transition-colors"
                aria-label="GitHub"
              >
                <Github size={17} />
              </a>
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title} className="md:col-span-2">
              <h4 className="text-sm font-semibold text-white mb-4">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm text-slate-500 hover:text-slate-200 transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t border-white/[0.05] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="text-xs text-slate-600">© {new Date().getFullYear()} OriginX. A research demonstration project.</p>
          <p className="text-xs text-slate-600">Predictions are probabilistic and should never be used as sole proof of authorship.</p>
        </div>
      </div>
    </footer>
  );
}
