import { useEffect, useRef, useState } from 'react';
import { api, type Point, type Widget } from '../api';
import { LineChart } from './LineChart';
import { BarChart } from './BarChart';
import { DoughnutChart } from './DoughnutChart';
import { downloadCsv, downloadPng, downloadSvg } from '../export';

export function WidgetCard({ widget }: { widget: Widget }) {
  const [points, setPoints] = useState<Point[]>([]);
  const [err, setErr] = useState('');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const isSvgChart = widget.type === 'line' || widget.type === 'bar';

  useEffect(() => {
    api.series(widget.metric).then((r) => setPoints(r.points)).catch((e) => setErr(String(e)));
  }, [widget.metric]);

  return (
    <div className="widget-card">
      <div className="widget-head">
        <h3>{widget.title}</h3>
        <div className="widget-actions">
          {isSvgChart && <button onClick={() => downloadPng(svgRef.current, widget.metric)} title="Export PNG">PNG</button>}
          {isSvgChart && <button onClick={() => downloadSvg(svgRef.current, widget.metric)} title="Export SVG">SVG</button>}
          <button onClick={() => downloadCsv(points, widget.metric)} title="Export CSV">CSV</button>
        </div>
      </div>
      {err && <p className="error">{err}</p>}
      {!err && points.length === 0 && <p className="loading">Loading series…</p>}
      {points.length > 0 && widget.type === 'line' && <LineChart points={points} svgRef={svgRef} />}
      {points.length > 0 && widget.type === 'bar' && <BarChart points={points} svgRef={svgRef} />}
      {points.length > 0 && widget.type === 'doughnut' && <DoughnutChart points={points} />}
    </div>
  );
}
