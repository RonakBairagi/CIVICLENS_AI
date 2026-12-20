import { useEffect, useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';

export type BackdropIntensity = 'hero' | 'workspace' | 'reading';

interface CivicBackdropProps {
  intensity: BackdropIntensity;
  reducedMotion?: boolean;
}

/**
 * Restored animated civic-intelligence background.
 *
 * Root cause fix: previously used `-z-10`, which placed the fixed backdrop
 * behind the opaque `<html>` / `<body>` background. Now sits cleanly at `z-0`
 * while header/main/footer render at `relative z-10`.
 *
 * Adapts colors for both light and dark modes, pauses when the tab is hidden,
 * and respects `prefers-reduced-motion`.
 */
export function CivicBackdrop({ intensity, reducedMotion = false }: CivicBackdropProps) {
  const { theme } = useTheme();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const isDark = theme === 'dark';
  const paused = hidden || reducedMotion;

  const opacityClass =
    intensity === 'hero'
      ? 'opacity-100'
      : intensity === 'workspace'
        ? 'opacity-70'
        : 'opacity-45';

  const orbPrimary = isDark
    ? 'radial-gradient(circle, rgba(45,212,191,0.16) 0%, rgba(45,212,191,0) 70%)'
    : 'radial-gradient(circle, rgba(13,110,102,0.15) 0%, rgba(13,110,102,0) 70%)';

  const orbSecondary = isDark
    ? 'radial-gradient(circle, rgba(59,130,246,0.14) 0%, rgba(59,130,246,0) 72%)'
    : 'radial-gradient(circle, rgba(12,35,64,0.11) 0%, rgba(12,35,64,0) 72%)';

  const orbTertiary = isDark
    ? 'radial-gradient(circle, rgba(99,102,241,0.11) 0%, rgba(99,102,241,0) 72%)'
    : 'radial-gradient(circle, rgba(14,116,144,0.09) 0%, rgba(14,116,144,0) 72%)';

  const strokeMain = isDark ? 'rgba(148,163,184,0.16)' : 'rgba(12,35,64,0.12)';
  const strokeAccent = isDark ? 'rgba(45,212,191,0.18)' : 'rgba(13,110,102,0.13)';
  const strokeMesh = isDark ? 'rgba(94,234,212,0.15)' : 'rgba(12,35,64,0.11)';
  const dotFill = isDark ? 'rgba(94,234,212,0.58)' : 'rgba(13,110,102,0.42)';

  return (
    <div
      className={`civic-backdrop-root pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-500 ${opacityClass} ${
        paused ? 'civic-motion-paused' : ''
      }`}
      aria-hidden="true"
    >
      {/* Slowly drifting atmospheric light orbs */}
      <div
        className="civic-ambient-orb absolute -top-28 -left-24 h-[520px] w-[520px] rounded-full blur-3xl"
        style={{ background: orbPrimary }}
      />
      <div
        className="civic-ambient-orb absolute top-1/4 -right-28 h-[560px] w-[560px] rounded-full blur-3xl"
        style={{ background: orbSecondary, animationDelay: '-10s' }}
      />
      <div
        className="civic-ambient-orb absolute -bottom-36 left-1/3 h-[480px] w-[480px] rounded-full blur-3xl"
        style={{ background: orbTertiary, animationDelay: '-5s' }}
      />

      {/* Slowly shifting abstract topographic contours & civic network nodes */}
      <svg
        className="civic-topo-layer absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <g stroke={strokeMain} strokeWidth="1.2">
          <path d="M-80 210 C 210 120, 440 300, 740 200 C 1030 100, 1240 260, 1520 170" />
          <path d="M-80 280 C 230 190, 470 360, 760 265 C 1060 170, 1270 325, 1520 240" />
          <path d="M-80 355 C 250 265, 500 420, 790 335 C 1085 245, 1290 390, 1520 315" />
          <path d="M-80 610 C 240 530, 520 680, 820 580 C 1100 490, 1290 640, 1520 555" />
          <path d="M-80 690 C 260 610, 540 745, 845 655 C 1125 570, 1315 710, 1520 635" />
        </g>

        <g stroke={strokeAccent} strokeWidth="1.2">
          <path d="M120 -40 C 310 160, 290 390, 510 540 C 710 675, 920 640, 1180 940" />
          <path d="M1320 -40 C 1140 180, 1180 410, 960 560 C 770 690, 560 670, 320 940" />
        </g>

        <g stroke={strokeMesh} strokeWidth="1" strokeDasharray="4 6">
          <line x1="210" y1="190" x2="430" y2="275" />
          <line x1="430" y1="275" x2="660" y2="230" />
          <line x1="660" y1="230" x2="980" y2="195" />
          <line x1="980" y1="195" x2="1180" y2="290" />
          <line x1="1180" y1="290" x2="1090" y2="490" />
          <line x1="290" y1="620" x2="540" y2="665" />
          <line x1="540" y1="665" x2="840" y2="590" />
        </g>

        <g fill={dotFill}>
          <circle className="civic-node-dot" cx="210" cy="190" r="3" />
          <circle className="civic-node-dot" cx="430" cy="275" r="2.5" style={{ animationDelay: '-1.5s' }} />
          <circle className="civic-node-dot" cx="660" cy="230" r="3" style={{ animationDelay: '-3.5s' }} />
          <circle className="civic-node-dot" cx="980" cy="195" r="2.8" style={{ animationDelay: '-2.2s' }} />
          <circle className="civic-node-dot" cx="1180" cy="290" r="3.4" style={{ animationDelay: '-0.8s' }} />
          <circle className="civic-node-dot" cx="1090" cy="490" r="2.5" style={{ animationDelay: '-4.2s' }} />
          <circle className="civic-node-dot" cx="290" cy="620" r="3" style={{ animationDelay: '-5s' }} />
          <circle className="civic-node-dot" cx="540" cy="665" r="2.5" style={{ animationDelay: '-3s' }} />
          <circle className="civic-node-dot" cx="840" cy="590" r="2.8" style={{ animationDelay: '-1.2s' }} />
        </g>
      </svg>
    </div>
  );
}
