import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { Point } from '../api';

export function LineChart({ points, color = '#2563eb', svgRef }: { points: Point[]; color?: string; svgRef?: React.MutableRefObject<SVGSVGElement | null> }) {
  const localRef = useRef<SVGSVGElement | null>(null);
  const ref = svgRef ?? localRef;

  useEffect(() => {
    const el = ref.current;
    if (!el || points.length === 0) return;
    const width = el.clientWidth || 560;
    const height = 240;
    const margin = { top: 12, right: 14, bottom: 26, left: 52 };
    const svg = d3.select(el);
    svg.selectAll('*').remove();
    svg.attr('viewBox', `0 0 ${width} ${height}`);
    const x = d3.scaleTime()
      .domain(d3.extent(points, (p) => new Date(p.date)) as [Date, Date])
      .range([margin.left, width - margin.right]);
    const y = d3.scaleLinear()
      .domain([0, d3.max(points, (p) => p.value)! * 1.05])
      .nice()
      .range([height - margin.bottom, margin.top]);
    svg.append('g')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x).ticks(6).tickFormat(d3.timeFormat('%b') as never))
      .call((g) => g.selectAll('text').attr('fill', '#64748b'));
    svg.append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).ticks(5).tickFormat(d3.format('~s') as never))
      .call((g) => g.selectAll('text').attr('fill', '#64748b'))
      .call((g) => g.selectAll('.domain,.tick line').attr('stroke', '#cbd5e1'));
    svg.append('path')
      .datum(points)
      .attr('fill', 'none')
      .attr('stroke', color)
      .attr('stroke-width', 2)
      .attr('d', d3.line<Point>().x((p) => x(new Date(p.date))).y((p) => y(p.value)).curve(d3.curveMonotoneX));
    svg.append('path')
      .datum(points)
      .attr('fill', color)
      .attr('opacity', 0.08)
      .attr('d', d3.area<Point>().x((p) => x(new Date(p.date))).y0(height - margin.bottom).y1((p) => y(p.value)).curve(d3.curveMonotoneX));
  }, [points, color, ref]);

  return <svg ref={ref} className="chart" role="img" />;
}
