import { useState } from 'react';
import { api } from '../api';

export function Reports() {
  const [status, setStatus] = useState<Record<string, string>>({});

  async function run(kind: 'pdf' | 'xlsx') {
    setStatus((s) => ({ ...s, [kind]: 'generating…' }));
    try {
      const r = await api.makeReport(kind);
      setStatus((s) => ({ ...s, [kind]: `ready (${(r.bytes / 1024).toFixed(1)} KB)` }));
    } catch (e) {
      setStatus((s) => ({ ...s, [kind]: 'failed: ' + String(e) }));
    }
  }

  return (
    <section>
      <div className="page-head"><h2>Automated reports</h2></div>
      <p className="muted">Report files are produced by Celery tasks (eager execution in this dev environment; a Redis broker in the production compose file).</p>
      <div className="report-grid">
        {(['pdf', 'xlsx'] as const).map((kind) => (
          <div className="report-card" key={kind}>
            <h3>{kind === 'pdf' ? 'Executive PDF summary' : 'Excel workbook (KPIs + daily rows)'}</h3>
            <button className="primary" onClick={() => run(kind)}>Generate {kind.toUpperCase()}</button>
            {status[kind] && <span className="status">{status[kind]}</span>}
            {status[kind]?.startsWith('ready') && (
              <a className="download" href={api.reportUrl(kind)}>Download {kind.toUpperCase()}</a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
