import { ScatterChart, Scatter, XAxis, YAxis, Tooltip, ResponsiveContainer, ZAxis } from 'recharts';
import type { AITool } from '../types/dashboard';
import styles from './EngagementScatterChart.module.css';

interface EngagementScatterChartProps {
  data: AITool[];
  selectedMonthIndex: number | null;
}

export function EngagementScatterChart({ data, selectedMonthIndex }: EngagementScatterChartProps) {
  const chartData = data.map(tool => {
    const users = selectedMonthIndex !== null && tool.history?.[selectedMonthIndex]
      ? tool.history[selectedMonthIndex]
      : tool.monthlyActiveUsers;
    return { name: tool.name, users, engagement: tool.avgSessionMinutes, growth: tool.growthRate };
  });

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Engagement vs Adoption</h3>
      <p className={styles.subtitle}>Bubble size represents growth rate</p>
      <ResponsiveContainer width="100%" height={320}>
        <ScatterChart margin={{ top: 20, right: 30, left: 60, bottom: 20 }}>
          <XAxis
            type="number" dataKey="users" name="Monthly Active Users"
            domain={[90000000, 'auto']}
            tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`}
            tick={{ fontSize: 11, fill: '#9ca3af', fontFamily: 'Roboto, sans-serif' }}
            axisLine={{ stroke: '#e5e7eb' }}
            label={{ value: 'Monthly Active Users', position: 'bottom', fontSize: 11, fill: '#9ca3af', fontFamily: 'Roboto, sans-serif' }}
          />
          <YAxis
            type="number" dataKey="engagement" name="Avg Session (min)"
            domain={[8, 'auto']}
            tick={{ fontSize: 11, fill: '#9ca3af', fontFamily: 'Roboto, sans-serif' }}
            axisLine={{ stroke: '#e5e7eb' }}
            label={{ value: 'Avg Session Duration (min)', angle: -90, position: 'center', fontSize: 11, fill: '#9ca3af', fontFamily: 'Roboto, sans-serif', offset: 10 }}
          />
          <ZAxis type="number" dataKey="growth" range={[20, 2500]} />
          <Tooltip
            cursor={{ strokeDasharray: '3 3' }}
            content={({ active, payload }) => {
              if (active && payload?.length) {
                const d = payload[0].payload;
                return (
                  <div className={styles.tooltip}>
                    <p className={styles.tooltipName}>{d.name}</p>
                    <p className={styles.tooltipRow}>MAU: {(d.users / 1000000).toFixed(1)}M</p>
                    <p className={styles.tooltipRow}>Session: {d.engagement.toFixed(1)} min</p>
                    <p className={styles.tooltipRow}>Growth: {d.growth}%</p>
                  </div>
                );
              }
              return null;
            }}
          />
          <Scatter name="AI Tools" data={chartData} fill="#3b82f6" fillOpacity={0.6} />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
