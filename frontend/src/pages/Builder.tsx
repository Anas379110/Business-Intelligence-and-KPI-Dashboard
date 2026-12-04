import { useEffect, useState } from 'react';
import { api, type Dashboard, type Widget } from '../api';

const METRICS = ['mrr', 'new_signups', 'active_users', 'churned_users', 'support_tickets', 'nps'];
const TYPES: Widget['type'][] = ['kpi', 'line', 'bar', 'doughnut'];

export function Builder() {
  const [board, setBoard] = useState<Dashboard | null>(null);
  const [metric, setMetric] = useState(METRICS[0]);
  const [type, setType] = useState<Widget['type']>('line');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.dashboards().then((b) => setBoard(b[0] ?? null)).catch((e) => setMsg(String(e)));
  }, []);

  if (!board) return <p className="loading">Loading dashboard…</p>;

  function mutate(layout: Widget[]) {
    setBoard({ ...board!, layout });
  }

  async function save() {
    setMsg('saving…');
    try {
      const saved = await api.saveDashboard({ id: board!.id, name: board!.name, layout: board!.layout });
      setBoard(saved);
      setMsg('saved to the API');
    } catch (e) {
      setMsg('save failed: ' + String(e));
    }
  }

  function move(i: number, dir: -1 | 1) {
    const layout = [...board!.layout];
    const j = i + dir;
    if (j < 0 || j >= layout.length) return;
    [layout[i], layout[j]] = [layout[j], layout[i]];
    mutate(layout);
  }

  return (
    <section>
      <div className="page-head">
        <h2>Dashboard builder</h2>
        <span className="as-of">Customize "{board.name}" — persisted via the API</span>
      </div>
      <div className="builder-bar">
        <select value={metric} onChange={(e) => setMetric(e.target.value)}>
          {METRICS.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value as Widget['type'])}>
          {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <button className="primary" onClick={() => mutate([...board.layout, { type, metric, title: `${metric} (${type})` }])}>Add widget</button>
        <button onClick={save}>Save layout</button>
        {msg && <span className="status">{msg}</span>}
      </div>
      <ul className="widget-list">
        {board.layout.map((w, i) => (
          <li key={i}>
            <span className="widget-kind">{w.type}</span>
            <span className="widget-title">{w.title}</span>
            <span className="widget-metric">{w.metric}</span>
            <span className="widget-ops">
              <button onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
              <button onClick={() => move(i, 1)} disabled={i === board.layout.length - 1}>↓</button>
              <button onClick={() => mutate(board.layout.filter((_, j) => j !== i))}>Remove</button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
