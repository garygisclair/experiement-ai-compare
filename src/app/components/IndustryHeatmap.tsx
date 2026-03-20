import { useMemo } from 'react';
import type { IndustryAdoption } from '../types/dashboard';
import { aggregateIndustryDataForMonth } from '../data/mockData';
import styles from './IndustryHeatmap.module.css';

interface IndustryHeatmapProps {
  data: IndustryAdoption[];
  selectedMonthIndex: number | null;
}

export function IndustryHeatmap({ data, selectedMonthIndex }: IndustryHeatmapProps) {
  const filteredData = useMemo(() => {
    if (selectedMonthIndex !== null) return aggregateIndustryDataForMonth(selectedMonthIndex);
    return data;
  }, [selectedMonthIndex, data]);

  const allTools = Array.from(new Set(filteredData.flatMap(industry => Object.keys(industry.tools))));

  const getHeatClass = (value: number | undefined) => {
    if (!value) return styles.heat0;
    if (value >= 90) return styles.heat6;
    if (value >= 80) return styles.heat5;
    if (value >= 70) return styles.heat4;
    if (value >= 60) return styles.heat3;
    if (value >= 50) return styles.heat2;
    if (value >= 30) return styles.heat1;
    return styles.heat0;
  };

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Tool Adoption by Industry</h3>
      <p className={styles.subtitle}>Heatmap showing adoption rates across industries</p>
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.thIndustry}>Industry</th>
              {allTools.map(tool => <th key={tool} className={styles.thTool}>{tool}</th>)}
            </tr>
          </thead>
          <tbody>
            {filteredData.map(industry => (
              <tr key={industry.industry}>
                <td className={styles.tdIndustry}>{industry.industry}</td>
                {allTools.map(tool => {
                  const value = industry.tools[tool];
                  return (
                    <td key={tool} className={`${styles.tdCell} ${getHeatClass(value)}`}>
                      {value || '—'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={styles.legend}>
        <span>Adoption rate:</span>
        <div className={styles.legendItem}><div className={styles.legendSwatch} style={{ background: '#dbeafe' }} /><span>Low</span></div>
        <div className={styles.legendItem}><div className={styles.legendSwatch} style={{ background: '#60a5fa' }} /><span>Medium</span></div>
        <div className={styles.legendItem}><div className={styles.legendSwatch} style={{ background: '#1d4ed8' }} /><span>High</span></div>
      </div>
    </div>
  );
}
