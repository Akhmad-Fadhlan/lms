import * as React from 'react';
import { cn, getInitials, resolveMediaUrl } from '@/lib/utils';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'teal';
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'clay-btn-primary',
  teal: 'clay-btn-teal',
  secondary:
    'bg-emerald-50 text-emerald-800 hover:bg-emerald-100/90 border border-emerald-200/80 shadow-[inset_0_1px_2px_rgba(255,255,255,0.85),0_4px_10px_-6px_rgba(5,150,105,0.25)] dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-800/70',
  outline:
    'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] shadow-[0_2px_6px_-2px_rgba(6,78,59,0.08)]',
  ghost:
    'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]',
  danger:
    'bg-gradient-to-b from-rose-500 to-rose-600 text-white hover:from-rose-600 hover:to-rose-700 shadow-[0_8px_16px_-6px_rgba(225,29,72,0.45),inset_0_1px_2px_rgba(255,255,255,0.3)]',
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-xs rounded-xl gap-1.5',
  md: 'h-10.5 px-4 text-sm rounded-2xl gap-2',
  lg: 'h-12 px-5 text-sm rounded-2xl gap-2',
  icon: 'h-10 w-10 rounded-2xl p-0 justify-center',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center font-semibold transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:pointer-events-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40',
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className
      )}
      {...props}
    />
  );
}

export function Card({
  variant = 'default',
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  readonly variant?: 'default' | 'clay';
}) {
  return (
    <div
      className={cn(
        variant === 'clay'
          ? 'clay-card'
          : 'rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[0_4px_18px_-10px_rgba(6,78,59,0.12)]',
        className
      )}
      {...props}
    />
  );
}

type BadgeTone = 'emerald' | 'teal' | 'amber' | 'rose' | 'slate' | 'forest';

const BADGE_TONES: Record<BadgeTone, string> = {
  emerald:
    'bg-emerald-50 text-emerald-800 border-emerald-200/80 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/60',
  teal: 'bg-teal-50 text-teal-800 border-teal-200/80 dark:bg-teal-950/70 dark:text-teal-300 dark:border-teal-800/60',
  amber:
    'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/60',
  rose: 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800/60',
  slate:
    'bg-slate-100 text-slate-700 border-slate-200/80 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700',
  forest:
    'bg-emerald-700 text-white border-emerald-700 dark:bg-emerald-600',
};

export function Badge({
  tone = 'emerald',
  className,
  children,
}: {
  readonly tone?: BadgeTone;
  readonly className?: string;
  readonly children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        BADGE_TONES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'clay-input h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all',
        className
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        'clay-input h-11 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 text-sm text-[var(--text-primary)] focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all',
        className
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'clay-input w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all',
        className
      )}
      {...props}
    />
  );
}

export function ProgressBar({
  value,
  className,
}: {
  readonly value: number;
  readonly className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn(
        'clay-track h-2.5 w-full overflow-hidden rounded-full bg-emerald-100/90 dark:bg-emerald-950/90',
        className
      )}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-500 shadow-[inset_0_1px_2px_rgba(255,255,255,0.4)] transition-all duration-500"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function Avatar({
  name,
  src,
  size = 'md',
}: {
  readonly name: string;
  readonly src?: string | null;
  readonly size?: 'sm' | 'md' | 'lg';
}) {
  const resolved = resolveMediaUrl(src);
  const sizeClass =
    size === 'sm' ? 'h-9 w-9 text-xs' : size === 'lg' ? 'h-14 w-14 text-lg' : 'h-10 w-10 text-sm';

  if (resolved) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={resolved}
        alt={name}
        className={cn(
          'rounded-full object-cover border-2 border-white dark:border-emerald-900 shadow-sm shrink-0',
          sizeClass
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        'flex items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 font-bold text-white shadow-[inset_0_2px_3px_rgba(255,255,255,0.35),0_4px_10px_-4px_rgba(5,150,105,0.4)] shrink-0',
        sizeClass
      )}
    >
      {getInitials(name)}
    </div>
  );
}

type ClayTone = 'emerald' | 'teal' | 'amber';

const CLAY_ICON_CLASS: Record<ClayTone, string> = {
  emerald: 'clay-icon-emerald',
  teal: 'clay-icon-teal',
  amber: 'clay-icon-amber',
};

export function StatCard({
  label,
  value,
  sublabel,
  icon,
  trend,
  tone = 'emerald',
}: {
  readonly label: string;
  readonly value: string | number;
  readonly sublabel?: string;
  readonly icon?: React.ReactNode;
  readonly trend?: string;
  readonly tone?: ClayTone;
}) {
  return (
    <div className="clay-card clay-card-interactive min-w-0 p-3.5 sm:p-5 flex flex-col justify-between gap-2.5 sm:gap-3">
      <div className="flex items-start justify-between gap-2 min-w-0">
        <span className="text-[11px] sm:text-xs font-bold leading-snug tracking-wide text-[var(--text-secondary)] break-words">
          {label}
        </span>
        {icon && (
          <div
            className={cn(
              'flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl sm:rounded-2xl shrink-0',
              CLAY_ICON_CLASS[tone]
            )}
          >
            {icon}
          </div>
        )}
      </div>
      <div className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap min-w-0">
        <span className="font-mono-num text-xl sm:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight leading-none">
          {value}
        </span>
        {trend && <Badge tone="emerald">{trend}</Badge>}
      </div>
      {sublabel && (
        <p className="text-[11px] sm:text-xs text-[var(--text-muted)] line-clamp-2 leading-snug">
          {sublabel}
        </p>
      )}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  readonly icon: React.ReactNode;
  readonly title: string;
  readonly description: string;
  readonly action?: React.ReactNode;
}) {
  return (
    <div className="clay-card flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[20px] clay-icon-emerald">
        {icon}
      </div>
      <h3 className="text-base font-bold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[var(--text-muted)] leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
