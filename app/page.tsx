'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Icon } from '@iconify/react';
import AlarmClock from '@/app/components/AlarmClock';
import Stopwatch from '@/app/components/Stopwatch';
import Timer from '@/app/components/Timer';
import WeatherCard from '@/app/components/WeatherCard';

// Orientation types aligned with Screen Orientation API labels
// portrait-primary: upright portrait
// portrait-secondary: upside-down portrait
// landscape-primary and landscape-secondary: left/right landscape

type OrientationType =
  | 'portrait-primary'
  | 'portrait-secondary'
  | 'landscape-primary'
  | 'landscape-secondary';

function getOrientation(): OrientationType {
  if (typeof window === 'undefined') return 'portrait-primary';
  // Prefer Screen Orientation API
  const so = (window.screen as unknown as { orientation?: { type?: string; angle?: number } }).orientation;
  if (so?.type && (['portrait-primary','portrait-secondary','landscape-primary','landscape-secondary'] as string[]).includes(so.type)) {
    return so.type as OrientationType;
  }
  // iOS fallback: window.orientation
  const angle = (window as unknown as { orientation?: number }).orientation ?? 0;
  if (angle === 0) return 'portrait-primary';
  if (angle === 180) return 'portrait-secondary';
  if (angle === 90) return 'landscape-primary';
  if (angle === -90 || angle === 270) return 'landscape-secondary';
  // Generic fallback
  const isPortrait = window.matchMedia('(orientation: portrait)').matches;
  return isPortrait ? 'portrait-primary' : 'landscape-primary';
}

const fade = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.25 } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
};

export default function Home() {
  const [orientation, setOrientation] = React.useState<OrientationType>(getOrientation());
  const [debugOverride, setDebugOverride] = React.useState<OrientationType | null>(null);

  React.useEffect(() => {
    const update = () => setOrientation(getOrientation());
    window.addEventListener('orientationchange', update);
    // Some browsers only fire resize
    window.addEventListener('resize', update);
    const so = (window.screen as unknown as { orientation?: { addEventListener?: (t: string, cb: () => void) => void } }).orientation;
    so?.addEventListener?.('change', update);
    return () => {
      window.removeEventListener('orientationchange', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const effective = debugOverride ?? orientation;

  const label = {
    'portrait-primary': 'Portrait (Upright) – Alarm',
    'portrait-secondary': 'Portrait (Upside Down) – Timer',
    'landscape-primary': 'Landscape – Stopwatch',
    'landscape-secondary': 'Landscape – Weather',
  }[effective];

  const icon = {
    'portrait-primary': 'material-symbols:alarm',
    'portrait-secondary': 'material-symbols:timer',
    'landscape-primary': 'mdi:stopwatch',
    'landscape-secondary': 'material-symbols:weather-mix',
  }[effective];

  return (
    <div
      style={{
        backgroundImage:
          'radial-gradient( circle farthest-corner at 10% 20%,  rgba(2,37,78,1) 0%, rgba(4,56,126,1) 19.7%, rgba(85,245,221,1) 100.2% )',
      }}
      className="min-h-screen text-white"
    >
      <div className="pt-24 pb-20">
        <div className="mx-auto max-w-md px-4">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.4 } }}
            className="mb-4 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-white/10 border border-white/15">
                <Icon icon={icon} width={18} height={18} />
              </span>
              <div>
                <div className="text-xs opacity-85">Prompt This Into Existence! Hackathon</div>
                <div className="text-sm font-medium">{label}</div>
              </div>
            </div>

            {typeof navigator !== 'undefined' && (navigator.maxTouchPoints ?? 0) === 0 && (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  onClick={() => setDebugOverride('portrait-primary')}
                  className={`px-2 py-1 rounded-md text-xs border ${effective==='portrait-primary' ? 'bg-white text-slate-900' : 'bg-white/10 border-white/20'}`}
                >P</button>
                <button
                  onClick={() => setDebugOverride('portrait-secondary')}
                  className={`px-2 py-1 rounded-md text-xs border ${effective==='portrait-secondary' ? 'bg-white text-slate-900' : 'bg-white/10 border-white/20'}`}
                >P↓</button>
                <button
                  onClick={() => setDebugOverride('landscape-primary')}
                  className={`px-2 py-1 rounded-md text-xs border ${effective==='landscape-primary' ? 'bg-white text-slate-900' : 'bg-white/10 border-white/20'}`}
                >L</button>
                <button
                  onClick={() => setDebugOverride('landscape-secondary')}
                  className={`px-2 py-1 rounded-md text-xs border ${effective==='landscape-secondary' ? 'bg-white text-slate-900' : 'bg-white/10 border-white/20'}`}
                >L↺</button>
                <button
                  onClick={() => setDebugOverride(null)}
                  className="px-2 py-1 rounded-md text-xs border bg-white/10 border-white/20"
                >Auto</button>
              </div>
            )}
          </motion.div>

          <AnimatePresence mode="wait">
            {effective === 'portrait-primary' && (
              <motion.div key="alarm" variants={fade} initial="initial" animate="animate" exit="exit">
                <AlarmClock />
              </motion.div>
            )}
            {effective === 'portrait-secondary' && (
              <motion.div key="timer" variants={fade} initial="initial" animate="animate" exit="exit">
                <Timer />
              </motion.div>
            )}
            {effective === 'landscape-primary' && (
              <motion.div key="stopwatch" variants={fade} initial="initial" animate="animate" exit="exit">
                <Stopwatch />
              </motion.div>
            )}
            {effective === 'landscape-secondary' && (
              <motion.div key="weather" variants={fade} initial="initial" animate="animate" exit="exit">
                <WeatherCard />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-6 text-center text-xs opacity-80">
            Rotate your device to switch between tools.
          </div>
        </div>
      </div>
    </div>
  );
}