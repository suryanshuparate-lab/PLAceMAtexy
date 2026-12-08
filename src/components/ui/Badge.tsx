import React from 'react';

export type BadgeTone = 'neutral' | 'indigo' | 'green' | 'orange' | 'red';

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200/80',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  orange: 'bg-amber-50 text-amber-800 border-amber-200/80',
  red: 'bg-red-50 text-red-700 border-red-200/80',
};

export function Badge({ children, tone = 'neutral', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
