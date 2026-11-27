import React from 'react';
import { ArrowDownRight, ArrowUpRight, Minus, Moon, Sun, Info } from 'lucide-react';
import { DataClassification } from '../data/types';

export interface PageHeaderProps {
  kicker?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function PageHeader({ kicker, title, description, action }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-6 border-b border-[var(--border-soft)]">
      <div className="max-w-3xl">
        {kicker && (
          <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[var(--text-muted)] mb-1.5">
            {kicker}
          </p>
        )}
        <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.02em] leading-[1.18] text-[var(--text-primary)] [text-wrap:balance]">
          {title}
        </h1>
        <p className="mt-2 text-[15px] leading-[1.55] text-[var(--text-secondary)]">
          {description}
        </p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  rightContent?: React.ReactNode;
}

export function SectionHeader({ title, subtitle, rightContent }: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between mb-4">
      <div>
        <h2 className="text-[18px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">
          {title}
        </h2>
        {subtitle && (
          <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">{subtitle}</p>
        )}
      </div>
      {rightContent && <div className="shrink-0 mt-2 sm:mt-0">{rightContent}</div>}
    </div>
  );
}

export interface MetricChangeProps {
  value: string;
  outcome: 'adverse' | 'favorable' | 'neutral';
  direction?: 'up' | 'down' | 'flat';
  label?: string;
}

export function MetricChange({ value, outcome, direction, label }: MetricChangeProps) {
  const colorClass =
    outcome === 'adverse'
      ? 'text-[var(--semantic-negative)]'
      : outcome === 'favorable'
        ? 'text-[var(--semantic-positive)]'
        : 'text-[var(--text-secondary)]';

  const resolvedDirection =
    direction ??
    (value.trim().startsWith('+') ? 'up' : value.trim().startsWith('-') ? 'down' : 'flat');

  return (
    <span className={`inline-flex items-center gap-1 text-[13px] font-medium tabular-nums ${colorClass}`}>
      {resolvedDirection === 'up' && <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      {resolvedDirection === 'down' && <ArrowDownRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      {resolvedDirection === 'flat' && <Minus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      <span>{value}</span>
      {label && <span className="font-normal text-[var(--text-secondary)]">· {label}</span>}
    </span>
  );
}

export interface FinancialMetricProps {
  label: string;
  value: string;
  change?: string;
  outcome?: 'adverse' | 'favorable' | 'neutral';
  changeLabel?: string;
  footnote?: string;
  valueEmphasis?: 'default' | 'adverse' | 'favorable';
}

export function FinancialMetric({
  label,
  value,
  change,
  outcome = 'neutral',
  changeLabel,
  footnote,
  valueEmphasis = 'default',
}: FinancialMetricProps) {
  const valueColor =
    valueEmphasis === 'adverse'
      ? 'text-[var(--semantic-negative)]'
      : valueEmphasis === 'favorable'
        ? 'text-[var(--semantic-positive)]'
        : 'text-[var(--text-primary)]';

  return (
    <div className="bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-[10px] p-5 flex flex-col justify-between gap-3">
      <div>
        <p className="text-[12px] font-medium tracking-[0.04em] uppercase text-[var(--text-secondary)]">
          {label}
        </p>
        <p className={`mt-2 text-[28px] sm:text-[30px] font-semibold tracking-[-0.02em] leading-[1.15] tabular-nums ${valueColor}`}>
          {value}
        </p>
      </div>
      <div className="space-y-1">
        {change && <MetricChange value={change} outcome={outcome} label={changeLabel} />}
        {footnote && (
          <p className="text-[12px] text-[var(--text-muted)] leading-snug">{footnote}</p>
        )}
      </div>
    </div>
  );
}

export interface DataSourceLabelProps {
  source: string;
  classification: DataClassification;
  dateRange?: string;
  frequency?: string;
}

export function DataSourceLabel({
  source,
  classification,
  dateRange,
  frequency,
}: DataSourceLabelProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[var(--text-muted)]">
      <span>Source: {source}</span>
      {dateRange && (
        <>
          <span aria-hidden="true">·</span>
          <span>{dateRange}</span>
        </>
      )}
      {frequency && (
        <>
          <span aria-hidden="true">·</span>
          <span>{frequency}</span>
        </>
      )}
      <span aria-hidden="true">·</span>
      <span className="font-medium text-[var(--text-secondary)]">{classification}</span>
    </div>
  );
}

export function PreviewNotice({ text }: { text: string }) {
  return (
    <div
      role="note"
      className="flex items-start gap-2.5 bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-[8px] px-4 py-3 text-[13px] text-[var(--text-secondary)]"
    >
      <Info className="w-4 h-4 shrink-0 mt-0.5 text-[var(--semantic-warning)]" aria-hidden="true" />
      <p className="leading-[1.5]">{text}</p>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-[var(--surface-secondary)] border border-[var(--border-primary)] rounded-[10px] p-6 text-left">
      <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">{title}</h3>
      <p className="mt-1.5 text-[13px] text-[var(--text-secondary)] leading-[1.55]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ThemeToggle({
  isDark,
  onToggle,
}: {
  isDark: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[8px] border border-[var(--border-primary)] bg-[var(--surface-primary)] text-[13px] font-medium text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition-colors whitespace-nowrap shrink-0"
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4" aria-hidden="true" />
          <span className="hidden xl:inline">Light</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4" aria-hidden="true" />
          <span className="hidden xl:inline">Dark</span>
        </>
      )}
    </button>
  );
}
