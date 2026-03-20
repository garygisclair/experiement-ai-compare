import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { CategoryData } from '../types/dashboard';
import { useDarkMode } from '../context/DarkModeContext';
import styles from './CategoryStackedChart.module.css';

interface CategoryStackedChartProps {
  data: CategoryData[];
  selectedMonthIndex: number | null;
}

const COLORS = ['#1e3a8a', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#0c4a6e', '#075985', '#0ea5e9', '#7dd3fc'];

export function CategoryStackedChart({ data }: CategoryStackedChartProps) {
  const { darkMode } = useDarkMode();
  const tooltipStyle = darkMode
    ? { backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '2px', fontSize: '11px', fontFamily: 'Roboto, sans-serif', color: '#f3f4f6' }
    : { backgroundColor: '#ffffff', border: '1px solid #d1d5db', borderRadius: '2px', fontSize: '11px', fontFamily: 'Roboto, sans-serif', color: '#111827' };

  // Get all unique tool names
  const allTools = Array.from(new Set(data.flatMap(c => c.tools.map(t => t.name))));

  // Build chart data: one bar per category, stacked by tool
  const chartData = data.map(cat => {
    const entry: Record<string, unknown> = { category: cat.category };
    cat.tools.forEach(t => { entry[t.name] = t.value; });
    return entry;
  });

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Category Market Share</h3>
      <p className={styles.subtitle}>Stacked bar shows user base per tool in each category</p>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 60, bottom: 20 }}>
          <XAxis
            dataKey="category"
            tick={{ fontSize: 11, fill: '#9ca3af', fontFamily: 'Roboto, sans-serif' }}
            axisLine={{ stroke: '#e5e7eb' }}
          />
          <YAxis
            tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`}
            tick={{ fontSize: 11, fill: '#9ca3af', fontFamily: 'Roboto, sans-serif' }}
            axisLine={{ stroke: '#e5e7eb' }}
            label={{ value: 'Monthly Active Users', angle: -90, position: 'insideLeft', fontSize: 11, fill: '#9ca3af', fontFamily: 'Roboto, sans-serif', offset: -5 }}
          />
          <Tooltip
            formatter={(value, name) => {
              const formatted = typeof value === 'number' ? `${(value / 1000000).toFixed(1)}M` : String(value);
              return [formatted, name];
            }}
            contentStyle={tooltipStyle}
          />
          <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'Roboto, sans-serif' }} />
          {allTools.slice(0, 10).map((tool, index) => (
            <Bar key={tool} dataKey={tool} stackId="a" fill={COLORS[index % COLORS.length]} fillOpacity={0.8} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
