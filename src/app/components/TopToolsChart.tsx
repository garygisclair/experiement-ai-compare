import type { AITool } from '../types/dashboard';
import { months } from '../data/mockData';
import styles from './TopToolsChart.module.css';

interface TopToolsChartProps {
  data: AITool[];
  selectedMonthIndex: number | null;
}

export function TopToolsChart({ data, selectedMonthIndex }: TopToolsChartProps) {
  const dataWithValues = data.map(tool => ({
    ...tool,
    displayValue: selectedMonthIndex !== null ? tool.history[selectedMonthIndex] : tool.monthlyActiveUsers
  }));
  const sortedData = [...dataWithValues].sort((a, b) => b.displayValue - a.displayValue);
  const maxValue = Math.max(...sortedData.map(t => t.displayValue));
  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    return num.toLocaleString();
  };
  return (
    <div className={styles.container}>
      <h3 className={styles.title}>
        Top AI Tools by Monthly Active Users
        {selectedMonthIndex !== null && (
          <span className={styles.monthBadge}>({months[selectedMonthIndex]})</span>
        )}
      </h3>
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead className={styles.thead}>
            <tr>
              <th className={styles.thLeft}>Tool</th>
              <th className={styles.thRight}>Monthly Active Users</th>
              <th className={styles.thLeft} style={{ width: '192px' }}></th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((tool, index) => (
              <tr key={tool.name} className={`${styles.row} ${index % 2 === 0 ? styles.rowEven : styles.rowOdd}`}>
                <td className={styles.cellName}>{tool.name}</td>
                <td className={styles.cellValue}>{formatNumber(tool.displayValue)}</td>
                <td className={styles.cellBar}>
                  <div className={styles.bar} style={{ width: `${(tool.displayValue / maxValue) * 240}px` }} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
