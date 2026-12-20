'use client';

import Hyperspeed from './Hyperspeed';
import { useTheme } from './ThemeProvider';

export default function HyperspeedBackground() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div
      className={`pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-colors duration-300 ${
        isDark ? 'bg-[#060913]' : 'bg-[#F8FAFC]'
      }`}
      aria-hidden="true"
    >
      <div className={`absolute inset-0 transition-opacity duration-300 ${isDark ? 'opacity-90' : 'opacity-65'}`}>
        <Hyperspeed
          theme={isDark ? 'dark' : 'light'}
          curve="winding"
          curvature={1}
          speed={1}
          boost={3}
          fov={90}
          boostFov={130}
          lanes={3}
          roadWidth={10}
          medianWidth={2}
          density={40}
          trailLength={1}
          lightSize={1}
          poles={20}
          dust={100}
          glow={isDark ? 0.85 : 0.6}
          reflections={isDark ? 0.65 : 0.5}
          roadOpacity={isDark ? 0.25 : 0.08}
          steer={0.35}
          tailColors={['#d856bf', '#6750a2', '#c247ac']}
          headColors={['#03b3c3', '#0e5ea5', '#324555']}
          poleColors={['#03b3c3']}
          interactive={false}
        />
      </div>
      {/* Soft readability veil tuned for both Light and Dark modes */}
      <div
        className={`absolute inset-0 transition-colors duration-300 ${
          isDark
            ? 'bg-gradient-to-b from-[#060913]/65 via-[#060913]/40 to-[#060913]/75'
            : 'bg-gradient-to-b from-white/55 via-[#F8FAFC]/35 to-white/60'
        }`}
      />
    </div>
  );
}
