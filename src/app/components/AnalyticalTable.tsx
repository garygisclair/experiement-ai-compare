import type { AITool } from '../types/dashboard';
import { Sparkline } from './Sparkline';
import styles from './AnalyticalTable.module.css';

interface AnalyticalTableProps {
  data: AITool[];
  selectedMonthIndex: number | null;
}

export function AnalyticalTable({ data, selectedMonthIndex }: AnalyticalTableProps) {
  const sortedData = [...data].map(tool => {
    if (selectedMonthIndex !== null && tool.history?.[selectedMonthIndex]) {
      return { ...tool, monthlyActiveUsers: tool.history[selectedMonthIndex] };
    }
    return tool;
  }).sort((a, b) => b.monthlyActiveUsers - a.monthlyActiveUsers);

  const formatNumber = (num: number) => {
    if (num >= 1000000000) return `$${(num / 1000000000).toFixed(2)}B`;
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    return num.toLocaleString();
  };

  const getGrowthClass = (rate: number) => {
    if (rate >= 30) return styles.growthHigh;
    if (rate >= 15) return styles.growthMid;
    if (rate >= 5) return styles.growthNormal;
    return styles.growthLow;
  };

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Detailed Analytical Table</h3>
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead className={styles.thead}>
            <tr>
              <th className={styles.thLeft}>Tool</th>
              <th className={styles.thLeft}>Company</th>
              <th className={styles.thRight}>Monthly Active Users</th>
              <th className={styles.thRight}>Growth Rate</th>
              <th className={styles.thRight}>Avg Session (min)</th>
              <th className={styles.thRight}>Enterprise %</th>
              <th className={styles.thRight}>Est. Revenue</th>
              <th className={styles.thCenter}>Trend</th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((tool, index) => (
              <tr key={tool.name} className={`${styles.row} ${index % 2 === 0 ? styles.rowEven : styles.rowOdd}`}>
                <td className={styles.cellName}>{tool.name}</td>
                <td className={styles.cellCompany}>{tool.company}</td>
                <td className={styles.cellRight}>
                  <div className={styles.barWrapper}>
                    <span>{formatNumber(tool.monthlyActiveUsers)}</span>
                    <div className={styles.barBlue} style={{ width: `${(tool.monthlyActiveUsers / 180000000) * 60}px` }} />
                  </div>
                </td>
                <td className={`${styles.cellRight} ${getGrowthClass(tool.growthRate)}`}>
                  {tool.growthRate > 0 ? '+' : ''}{tool.growthRate}%
                </td>
                <td className={styles.cellRight}>{tool.avgSessionMinutes.toFixed(1)}</td>
                <td className={styles.cellRight}>
                  <div className={styles.barWrapper}>
                    <span>{tool.enterpriseAdoption}%</span>
                    <div className={styles.barGray} style={{ width: `${(tool.enterpriseAdoption / 100) * 40}px` }} />
                  </div>
                </td>
                <td className={styles.cellRight}>{formatNumber(tool.estimatedRevenue)}</td>
                <td className={styles.cellCenter}>
                  <Sparkline data={tool.history} width={60} height={20} color="#3b82f6" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
