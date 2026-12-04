import { useEffect, useRef, useState } from 'react';
import { LineChart } from '../components/LineChart';
import { downloadCsv, downloadPng, downloadSvg } from '../export';
import type { Point } from '../api';

const pts: Point[] = [
  { date: '2026-01-01', value: 10 }, { date: '2026-02-01', value: 14 },
  { date: '2026-03-01', value: 9 }, { date: '2026-04-01', value: 18 },
];

export function SelfTest() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [out, setOut] = useState('pending');

  useEffect(() => {
    const t = setTimeout(() => {
      const el = svgRef.current;
      if (!el) { setOut('no-svg'); return; }
      const xml = new XMLSerializer().serializeToString(el);
      const csvLen = ('date,value\n' + pts.map((p) => `${p.date},${p.value}`).join('\n')).length;
      const c = document.createElement('canvas');
      c.width = 400; c.height = 240;
      const ctx = c.getContext('2d')!;
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
        const png = c.toDataURL('image/png');
        setOut(JSON.stringify({
          svgBytes: xml.length,
          svgHasPath: xml.includes('<path'),
          csvBytes: csvLen,
          pngDataUrlBytes: png.length,
          pngHeader: png.slice(0, 22),
        }));
      };
      img.onerror = () => setOut('png-raster-failed');
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
    }, 600);
    return () => clearTimeout(t);
  }, []);

  return (
    <div>
      <LineChart points={pts} svgRef={svgRef} />
      <pre id="selftest-result">{out}</pre>
    </div>
  );
}
