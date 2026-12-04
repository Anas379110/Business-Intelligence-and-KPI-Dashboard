import type { Point } from './api';

export function downloadSvg(svgEl: SVGSVGElement | null, name: string) {
  if (!svgEl) return;
  const blob = new Blob([new XMLSerializer().serializeToString(svgEl)], { type: 'image/svg+xml' });
  trigger(blob, `${name}.svg`);
}

export function downloadPng(svgEl: SVGSVGElement | null, name: string) {
  if (!svgEl) return;
  const xml = new XMLSerializer().serializeToString(svgEl);
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = svgEl.clientWidth * 2; c.height = svgEl.clientHeight * 2;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(img, 0, 0, c.width, c.height);
    c.toBlob((b) => b && trigger(b, `${name}.png`), 'image/png');
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
}

export function downloadCsv(points: Point[], name: string) {
  const csv = 'date,value\n' + points.map((p) => `${p.date},${p.value}`).join('\n');
  trigger(new Blob([csv], { type: 'text/csv' }), `${name}.csv`);
}

function trigger(blob: Blob, filename: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
