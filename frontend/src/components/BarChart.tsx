import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { Point } from '../api';

export function BarChart({ points, color = '#0d9488', svgRef }: { points: Point[]; color?: string; svgRef?: React.MutableRefObject<SVGSVGElement | null> }) {
  const localRef = useRef<SVGSVGElement | null>(null);
  const ref = svgRef ?? localRef;

  useEffect(() => {
    const el = ref.current;
    if (!el || points.length === 0) return;
    const monthly = d3.rollups(points, (v) => d3.sum(v, (p) => p.value), (p) => p.date.slice(0, 7));
    const width = el.clientWidth || 560;
    const height = 240;
    const margin = { top: 12, right: 14, bottom: 26, left: 52 };
    const svg = d3.select(el);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${width} ${height}`);
    const x = d3.scaleBand().domain(monthly.map((m) => m[0])).range([margin.left, width - margin.right]).padding(0.25);
    const y = d3.scaleLinear().domain([0, d3.max(monthly, (m) => m[1])! * 1.05]).nice().range([height - margin.bottom, margin.top]);
    svg.append('g')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).tickFormat((m) => d3.timeFormat('%b')(new Date(m + '-01')) as never))
      .call((g) => g.selectAll('text').attr('fill', '#64748b'));
    svg.append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).ticks(5).tickFormat(d3.format('~s') as never))
      .call((g) => g.selectAll('text').attr('fill', '#64748b'))
      .call((g) => g.selectAll('.domain,.tick line').attr('stroke', '#cbd5e1'));
    svg.selectAll('rect.bar')
      .data(monthly)
      .join('rect')
      .attr('class', 'bar')
      .attr('x', (m) => x(m[0])!)
      .attr('y', (m) => y(m[1]))
      .attr('width', x.bandwidth())
      .attr('height', (m) => height - margin.bottom - y(m[1]))
      .attr('rx', 3)
      .attr('fill', color);
  }, [points, color, ref]);

  return <svg ref={ref} className="chart" role="img" />;
}
