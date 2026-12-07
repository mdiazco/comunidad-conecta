import React from 'react';
import { cn } from '@/lib/utils';

const TONES = {
  primary: { box: 'bg-primary/10', icon: 'text-primary', value: 'text-foreground' },
  success: { box: 'bg-emerald-50', icon: 'text-emerald-600', value: 'text-emerald-700' },
  warning: { box: 'bg-amber-50', icon: 'text-amber-600', value: 'text-amber-700' },
  danger: { box: 'bg-red-50', icon: 'text-red-600', value: 'text-red-700' },
  muted: { box: 'bg-muted', icon: 'text-muted-foreground', value: 'text-foreground' },
};

export default function KpiCard({ label, value, hint, icon: Icon, tone = 'primary' }) {
  const t = TONES[tone] || TONES.primary;
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground truncate">{label}</p>
          <p className={cn("text-2xl font-extrabold tabular-nums mt-1.5", t.value)}>{value}</p>
          {hint && <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{hint}</p>}
        </div>
        {Icon && (
          <div className={cn("h-9 w-9 rounded-lg grid place-items-center shrink-0", t.box)}>
            <Icon className={cn("h-[18px] w-[18px]", t.icon)} />
          </div>
        )}
      </div>
    </div>
  );
}