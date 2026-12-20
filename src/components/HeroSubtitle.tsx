'use client';

import { useRef } from 'react';
import VariableProximity from './VariableProximity';
import { useTheme } from './ThemeProvider';

export default function HeroSubtitle() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <div ref={containerRef} className="relative mt-4 max-w-xl leading-relaxed">
      <VariableProximity
        label="We don't just do projects... We turn your ideas into reality! Submit your topic in minutes, chat directly with our Admin to discuss scope and agree on a fair INR price, and download your finished project on time."
        fromFontVariationSettings="'wght' 400, 'opsz' 14"
        toFontVariationSettings="'wght' 950, 'opsz' 40"
        containerRef={containerRef}
        radius={100}
        falloff="linear"
        smoothing={0.2}
        fromColor={isDark ? '#cbd5e1' : '#475569'}
        toColor={isDark ? '#818cf8' : '#4F46E5'}
        scale={1.06}
        lift={0.04}
        idleWave={false}
        className="text-base leading-relaxed"
      />
    </div>
  );
}
