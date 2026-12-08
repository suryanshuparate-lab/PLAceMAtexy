interface ProgressBarProps {
  value: number; // 0 to 100
  tone?: 'indigo' | 'green' | 'orange' | 'red';
  size?: 'sm' | 'md';
  showLabel?: boolean;
  className?: string;
}

const fillClasses = {
  indigo: 'bg-indigo-600',
  green: 'bg-emerald-600',
  orange: 'bg-amber-500',
  red: 'bg-red-600',
};

export function ProgressBar({
  value,
  tone = 'indigo',
  size = 'md',
  showLabel = false,
  className = '',
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const heightClass = size === 'sm' ? 'h-1.5' : 'h-2.5';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div
        className={`flex-1 bg-slate-100 rounded-full overflow-hidden ${heightClass}`}
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`${heightClass} ${fillClasses[tone]} rounded-full transition-all duration-300`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-slate-600 tabular-nums shrink-0 w-9 text-right">
          {clamped}%
        </span>
      )}
    </div>
  );
}
