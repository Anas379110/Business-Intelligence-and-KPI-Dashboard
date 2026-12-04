import { useMemo } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import * as d3 from 'd3';
import type { Point } from '../api';

ChartJS.register(ArcElement, Tooltip, Legend);

export function DoughnutChart({ points }: { points: Point[] }) {
  const data = useMemo(() => {
    const byQuarter = d3.rollups(points, (v) => d3.sum(v, (p) => p.value), (p) => `Q${Math.ceil((new Date(p.date).getMonth() + 1) / 3)}`);
    return {
      labels: byQuarter.map((q) => q[0]),
      datasets: [{
        data: byQuarter.map((q) => Math.round(q[1])),
        backgroundColor: ['#2563eb', '#0d9488', '#b45309', '#7c3aed'],
        borderColor: '#ffffff',
        borderWidth: 2,
      }],
    };
  }, [points]);

  return (
    <div className="doughnut-wrap">
      <Doughnut data={data} options={{ plugins: { legend: { position: 'bottom', labels: { color: '#475569' } } }, cutout: '62%' }} />
    </div>
  );
}
