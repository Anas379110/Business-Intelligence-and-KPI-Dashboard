export function KpiCard({ title, value, hint, tone }: { title: string; value: string; hint?: string; tone?: 'up' | 'down' }) {
  return (
    <div className="kpi-card">
      <span className="kpi-title">{title}</span>
      <span className={`kpi-value ${tone ?? ''}`}>{value}</span>
      {hint && <span className="kpi-hint">{hint}</span>}
    </div>
  );
}

export const fmt = {
  money: (n: number) => '$' + Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n),
  num: (n: number) => Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n),
  pct: (n: number) => n.toFixed(1) + '%',
};
