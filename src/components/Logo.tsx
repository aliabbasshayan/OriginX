import { Link } from 'react-router-dom';

interface LogoProps {
  size?: number;
}

export default function Logo({ size = 32 }: LogoProps) {
  return (
    <Link to="/" className="flex items-center gap-2.5 group" aria-label="OriginX home">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-500 group-hover:rotate-[30deg]"
      >
        <defs>
          <linearGradient id="originx-g" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7c5cff" />
            <stop offset="1" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill="url(#originx-g)" fillOpacity="0.14" />
        <rect x="0.5" y="0.5" width="39" height="39" rx="9.5" stroke="url(#originx-g)" strokeOpacity="0.4" />
        <circle cx="20" cy="20" r="10.5" stroke="url(#originx-g)" strokeWidth="2.4" />
        <circle cx="20" cy="20" r="3.2" fill="url(#originx-g)" />
        <path d="M27.5 27.5 L34 34" stroke="url(#originx-g)" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
      <span className="font-display text-lg font-bold tracking-tight text-white">
        Origin<span className="text-violet-soft">X</span>
      </span>
    </Link>
  );
}
