'use client';

import {
  Send,
  Inbox,
  MessageSquareText,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import BounceCards from './BounceCards';
import { useTheme } from './ThemeProvider';

const STEPS = [
  {
    step: '01',
    title: 'Student Submits Request',
    description:
      'Share your project topic, theme, type, deadline, budget range, and any special requirements in under 2 minutes.',
    icon: Send,
    color: 'bg-sky-50 text-sky-600 border-sky-200'
  },
  {
    step: '02',
    title: 'Admin Receives Request',
    description:
      'Our Project Executors team immediately reviews your brief, complexity, and timeline against your deadline.',
    icon: Inbox,
    color: 'bg-indigo-50 text-indigo-600 border-indigo-200'
  },
  {
    step: '03',
    title: 'Contact & Discuss',
    description:
      'Chat directly inside the built-in messenger to finalize scope and confirm your final price within 24 hours.',
    icon: MessageSquareText,
    color: 'bg-amber-50 text-amber-600 border-amber-200'
  },
  {
    step: '04',
    title: 'Project Creation',
    description:
      'We craft charts, slides, reports, or working models with care — and keep you updated until delivery.',
    icon: Sparkles,
    color: 'bg-violet-50 text-violet-600 border-violet-200'
  },
  {
    step: '05',
    title: 'Final Delivery & Feedback',
    description:
      'Download your finished project file directly from your dashboard and share a quick rating & review.',
    icon: CheckCircle2,
    color: 'bg-emerald-50 text-emerald-600 border-emerald-200'
  }
];

export default function HowItWorksBounce() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const cardItems = STEPS.map(item => {
    const Icon = item.icon;
    return {
      alt: `${item.step} ${item.title}`,
      content: (
        <div
          className={`flex h-full w-full flex-col p-5 transition-colors duration-200 ${
            isDark ? 'bg-slate-900/95' : 'bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl border ${item.color}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <span className="text-2xl font-extrabold text-slate-200">
              {item.step}
            </span>
          </div>
          <h3 className="mt-4 text-sm font-bold leading-snug text-slate-900">
            {item.title}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            {item.description}
          </p>
        </div>
      )
    };
  });

  return (
    <div className="mt-12">
      {/* Desktop / Wide Screens: Full BounceCards physics */}
      <div className="hidden lg:flex lg:justify-center">
        <BounceCards
          images={cardItems}
          containerWidth="100%"
          containerHeight={300}
          cardWidth={208}
          cardHeight={240}
          spread={216}
          rotation={5}
          arc={14}
          pushDistance={24}
          hoverScale={1.08}
          bounciness={0.62}
          animationDelay={0.15}
          animationStagger={0.07}
          borderWidth={1}
          borderColor={isDark ? '#334155' : '#e2e8f0'}
          radius={20}
          shadow
          enableHover
        />
      </div>

      {/* Tablet / Mobile: Clean responsive grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:hidden">
        {STEPS.map(item => {
          const Icon = item.icon;
          return (
            <div
              key={item.step}
              className="card flex flex-col p-5 transition-transform duration-200 hover:-translate-y-1 active:scale-[0.98]"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border ${item.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-2xl font-extrabold text-slate-200">
                  {item.step}
                </span>
              </div>
              <h3 className="mt-4 text-sm font-bold text-slate-900">
                {item.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
