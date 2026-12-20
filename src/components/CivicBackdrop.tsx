import { useEffect, useState } from 'react';

export type BackdropIntensity = 'hero' | 'workspace' | 'reading';

interface CivicBackdropProps {
  intensity: BackdropIntensity;
  reducedMotion?: boolean;
}

/**
 * Restrained civic-intelligence animated background.
 * Uses pure CSS/SVG (zero heavy animation libraries), pauses when the browser
 * tab is hidden, respects `prefers-reduced-motion`, and lowers opacity behind
 * forms, documents, and reading views.
 */
export function CivicBackdrop({ intensity, reducedMotion = false }: CivicBackdropProps) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const opacityClass =
    intensity === 'hero'
      ? 'opacity-100'
      : intensity === 'workspace'
        ? 'opacity-50'
        : 'opacity-25';

  const paused = hidden || reducedMotion;

  return (
    <div
      className={`civic-backdrop-root pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-opacity duration-500 ${opacityClass} ${
        paused ? 'civic-motion-paused' : ''
      }`}
      aria-hidden="true"
    >
      {/* Whisper-soft warm/civic atmospheric light */}
      <div
        className="civic-ambient-orb absolute -top-32 -left-24 h-[460px] w-[460px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(13,110,102,0.085) 0%, rgba(13,110,102,0.0) 70%)',
        }}
      />
      <div
        className="civic-ambient-orb absolute top-1/4 -right-32 h-[520px] w-[520px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(12,35,64,0.065) 0%, rgba(12,35,64,0.0) 72%)',
          animationDelay: '-12s',
        }}
      />
      <div
        className="civic-ambient-orb absolute -bottom-36 left-1/3 h-[420px] w-[420px] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(100,116,139,0.055) 0%, rgba(100,116,139,0.0) 72%)',
          animationDelay: '-6s',
        }}
      />

      {/* Slowly shifting abstract topographic contours & civic network nodes */}
      <svg
        className="civic-topo-layer absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g stroke="rgba(12,35,64,0.075)" strokeWidth="1">
          <path d="M-80 220 C 210 130, 440 310, 740 210 C 1030 110, 1240 270, 1520 180" />
          <path d="M-80 285 C 230 195, 470 365, 760 270 C 1060 175, 1270 330, 1520 245" />
          <path d="M-80 355 C 250 265, 500 420, 790 335 C 1085 245, 1290 390, 1520 315" />
          <path d="M-80 610 C 240 530, 520 680, 820 580 C 1100 490, 1290 640, 1520 555" />
          <path d="M-80 685 C 260 605, 540 740, 845 650 C 1125 565, 1315 705, 1520 630" />
        </g>

        <g stroke="rgba(13,110,102,0.07)" strokeWidth="1">
          <path d="M120 -40 C 310 160, 290 390, 510 540 C 710 675, 920 640, 1180 940" />
          <path d="M1320 -40 C 1140 180, 1180 410, 960 560 C 770 690, 560 670, 320 940" />
        </g>

        {/* Faint interconnected network lines */}
        <g stroke="rgba(12,35,64,0.06)" strokeWidth="0.9" strokeDasharray="3 5">
          <line x1="210" y1="190" x2="430" y2="275" />
          <line x1="430" y1="275" x2="660" y2="230" />
          <line x1="980" y1="195" x2="1180" y2="290" />
          <line x1="1180" y1="290" x2="1090" y2="490" />
          <line x1="290" y1="620" x2="540" y2="665" />
        </g>

        {/* Subtle civic node points */}
        <g fill="rgba(13,110,102,0.22)">
          <circle className="civic-node-dot" cx="210" cy="190" r="2.5" />
          <circle className="civic-node-dot" cx="430" cy="275" r="2" style={{ animationDelay: '-2s' }} />
          <circle className="civic-node-dot" cx="660" cy="230" r="2.2" style={{ animationDelay: '-5s' }} />
          <circle className="civic-node-dot" cx="980" cy="195" r="2.4" style={{ animationDelay: '-3s' }} />
          <circle className="civic-node-dot" cx="1180" cy="290" r="2.8" style={{ animationDelay: '-1s' }} />
          <circle className="civic-node-dot" cx="1090" cy="490" r="2" style={{ animationDelay: '-4s' }} />
          <circle className="civic-node-dot" cx="290" cy="620" r="2.3" style={{ animationDelay: '-6s' }} />
          <circle className="civic-node-dot" cx="540" cy="665" r="2" style={{ animationDelay: '-3.5s' }} />
        </g>
      </svg>
    </div>
  );
}
