import { useEffect, useState } from 'react';
import { api, type Dashboard, type Kpis } from '../api';
import { KpiCard, fmt } from '../components/KpiCard';
import { WidgetCard } from '../components/WidgetCard';

export function Overview() {
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [board, setBoard] = useState<Dashboard | null>(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    Promise.all([api.kpis(), api.dashboards()])
      .then(([k, boards]) => { setKpis(k); setBoard(boards[0] ?? null); })
      .catch((e) => setErr(String(e)));
  }, []);

  if (err) return <p className="error">API error: {err}</p>;
  if (!kpis) return <p className="loading">Loading KPIs…</p>;

  return (
    <section>
      <div className="page-head">
        <h2>{board?.name ?? 'Overview'}</h2>
        <span className="as-of">Data as of {kpis.as_of} · fictional Mizan Analytics dataset</span>
      </div>
      <div className="kpi-grid">
        <KpiCard title="MRR" value={fmt.money(kpis.mrr)} hint={`${kpis.mrr_growth_pct >= 0 ? '+' : ''}${fmt.pct(kpis.mrr_growth_pct)} vs 30d ago`} tone={kpis.mrr_growth_pct >= 0 ? 'up' : 'down'} />
        <KpiCard title="Active users" value={fmt.num(kpis.active_users)} hint={`${fmt.num(kpis.signups_30d)} signups / 30d`} />
        <KpiCard title="Churn rate (30d)" value={fmt.pct(kpis.churn_rate_pct)} tone={kpis.churn_rate_pct < 1 ? 'up' : 'down'} />
        <KpiCard title="ARPU" value={'$' + kpis.arpu.toFixed(2)} />
        <KpiCard title="Avg NPS (30d)" value={String(kpis.avg_nps_30d)} />
      </div>
      <div className="widget-grid">
        {(board?.layout ?? []).filter((w) => w.type !== 'kpi').map((w, i) => <WidgetCard key={i} widget={w} />)}
      </div>
    </section>
  );
}
