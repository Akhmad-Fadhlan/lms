'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export interface CampusChartPoint {
  readonly nama: string;
  readonly siswa: number;
  readonly projects: number;
}

export function CampusComparisonChart({
  data,
}: {
  readonly data: readonly CampusChartPoint[];
}) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={[...data]} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(16, 185, 129, 0.14)" vertical={false} />
          <XAxis
            dataKey="nama"
            tick={{ fontSize: 12, fill: '#6C8378' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#6C8378' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '12px',
              border: '1px solid #DCE7E1',
              fontSize: '12px',
            }}
          />
          <Bar dataKey="projects" name="Total Project" fill="#059669" radius={[8, 8, 0, 0]} />
          <Bar dataKey="siswa" name="Total Siswa" fill="#0D9488" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
