export interface Point { date: string; value: number }
export interface Kpis {
  mrr: number; mrr_growth_pct: number; churn_rate_pct: number; arpu: number;
  signups_30d: number; avg_nps_30d: number; active_users: number; as_of: string;
}
export interface Widget { type: 'kpi' | 'line' | 'bar' | 'doughnut'; metric: string; title: string }
export interface Dashboard { id: number; name: string; layout: Widget[] }

const base = import.meta.env.VITE_API_URL ?? '';

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(base + path, { headers: { 'Content-Type': 'application/json' }, ...init });
  if (!r.ok) throw new Error(`${init?.method ?? 'GET'} ${path} -> ${r.status}`);
  return r.json();
}

export const api = {
  kpis: () => req<Kpis>('/api/kpis'),
  metrics: () => req<{ metrics: string[] }>('/api/metrics'),
  series: (m: string) => req<{ metric: string; points: Point[] }>(`/api/metrics/${m}`),
  dashboards: () => req<Dashboard[]>('/api/dashboards'),
  saveDashboard: (d: { id?: number; name: string; layout: Widget[] }) =>
    d.id
      ? req<Dashboard>(`/api/dashboards/${d.id}`, { method: 'PUT', body: JSON.stringify(d) })
      : req<Dashboard>('/api/dashboards', { method: 'POST', body: JSON.stringify(d) }),
  deleteDashboard: (id: number) => req<void>(`/api/dashboards/${id}`, { method: 'DELETE' }),
  makeReport: (kind: 'pdf' | 'xlsx') => req<{ bytes: number; path: string }>(`/api/reports/${kind}`, { method: 'POST' }),
  reportUrl: (kind: 'pdf' | 'xlsx') => `${base}/api/reports/${kind}/download`,
};
