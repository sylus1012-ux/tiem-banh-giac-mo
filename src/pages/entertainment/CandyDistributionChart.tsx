import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export interface CandyChartDatum {
  rarity: string;
  count: number;
}

const BAR_COLORS = ['#f43f5e', '#a855f7', '#3b82f6', '#10b981', '#f59e0b'];

export const CandyDistributionChart: React.FC<{ data: CandyChartDatum[] }> = ({ data }) => {
  return (
    <div className="w-full h-44">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
          <XAxis
            dataKey="rarity"
            tick={{ fontSize: 11, fill: '#000000', fontWeight: 700 }}
            stroke="#000000"
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: '#000000', fontWeight: 700 }}
            stroke="#000000"
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              color: '#000000',
              borderRadius: '12px',
              fontSize: '12px',
              fontWeight: 700,
              border: '1px solid #f43f5e',
            }}
            itemStyle={{ color: '#000000' }}
            labelStyle={{ color: '#000000', fontWeight: 800 }}
          />
          <Bar dataKey="count" name="Số lượng" radius={[8, 8, 0, 0]} isAnimationActive={false}>
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
