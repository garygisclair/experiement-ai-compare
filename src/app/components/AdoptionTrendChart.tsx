import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { MouseHandlerDataParam } from 'recharts/types/synchronisation/types';
import type { AITool } from '../types/dashboard';
import { months } from '../data/mockData';
import { useDarkMode } from '../context/DarkModeContext';
import styles from './AdoptionTrendChart.module.css';

interface AdoptionTrendChartProps {
  data: AITool[];
  onMonthClick: (monthIndex: number) => void;
  selectedMonthIndex: number | null;
}

const COLORS = ['#1e3a8a', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#0c4a6e', '#075985', '#0ea5e9', '#7dd3fc'];

export function AdoptionTrendChart({ data, onMonthClick, selectedMonthIndex }: AdoptionTrendChartProps) {
  const { darkMode } = useDarkMode();
  const tooltipStyle = darkMode
    ? { backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '2px', fontSize: '12px', fontFamily: 'Roboto, sans-serif', color: '#f3f4f6' }
    : { backgroundColor: '#ffffff', border: '1px solid #d1d5db', borderRadius: '2px', fontSize: '12px', fontFamily: 'Roboto, sans-serif', color: '#111827' };

  const chartData = months.map((month, index) => {
    const dataPoint: Record<string, unknown> = { month, monthIndex: index };
    data.forEach(tool => { dataPoint[tool.name] = tool.history[index]; });
    return dataPoint;
  });

  const handleClick = (clickData: MouseHandlerDataParam) => {
    if (clickData?.activeLabel && typeof clickData.activeLabel === 'string') {
      const monthIndex = months.indexOf(clickData.activeLabel);
      if (monthIndex !== -1) onMonthClick(monthIndex);
    }
  };

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>
        Adoption Trend Over Time
        {selectedMonthIndex !== null && (
          <span className={styles.selectedBadge}>(Selected: {months[selectedMonthIndex]})</span>
        )}
      </h3>
      <p className={styles.subtitle}>Click a month to view the details in the table to the right</p>
      <ResponsiveContainer width="100%" height={420}>
        <LineChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }} onClick={handleClick}>
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: '#9ca3af', fontFamily: 'Roboto, sans-serif' }}
            axisLine={{ stroke: '#e5e7eb' }}
            style={{ cursor: 'pointer' }}
            label={{ value: 'Month', position: 'center', fontSize: 11, fill: '#9ca3af', fontFamily: 'Roboto, sans-serif', offset: -5 }}
          />
          <YAxis
            tickFormatter={(value) => `${(value / 1000000).toFixed(0)}M`}
            tick={{ fontSize: 11, fill: '#9ca3af', fontFamily: 'Roboto, sans-serif' }}
            axisLine={{ stroke: '#e5e7eb' }}
          />
          <Tooltip
            formatter={(value) => {
              if (typeof value === 'number') return `${(value / 1000000).toFixed(1)}M`;
              return String(value);
            }}
            contentStyle={tooltipStyle}
          />
          <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'Roboto, sans-serif' }} iconType="line" />
          {data.slice(0, 6).map((tool, index) => (
            <Line key={tool.name} type="monotone" dataKey={tool.name} stroke={COLORS[index]} strokeWidth={2} dot={false} style={{ cursor: 'pointer' }} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
