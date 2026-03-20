import type { AITool } from '../types/dashboard';
import styles from './BulletChart.module.css';

interface BulletChartProps {
  data: AITool[];
  selectedMonthIndex: number | null;
}

export function BulletChart({ data }: BulletChartProps) {
  const enterpriseTools = data
    .filter(tool => ['GitHub Copilot', 'ChatGPT', 'Claude', 'Gemini', 'Notion AI'].includes(tool.name))
    .map(tool => ({ ...tool }))
    .sort((a, b) => b.enterpriseAdoption - a.enterpriseAdoption);
  const target = 70;
  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Enterprise Adoption</h3>
      <p className={styles.subtitle}>Target: {target}%</p>
      <div className={styles.rows}>
        {enterpriseTools.map(tool => (
          <div key={tool.name} className={styles.row}>
            <div className={styles.toolLabel}>
              <span>{tool.name}</span>
              <span className={styles.toolPct}>({tool.enterpriseAdoption}%)</span>
            </div>
            <div className={styles.barWrapper}>
              <div className={styles.rangeBg}>
                <div className={styles.rangeLow} />
                <div className={styles.rangeMid} />
                <div className={styles.rangeHigh} />
              </div>
              <div className={styles.valueBar} style={{ width: `${tool.enterpriseAdoption}%` }} />
              <div className={styles.targetLine} style={{ left: `${target}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className={styles.legend}>
        <div className={styles.legendItem}><div className={styles.legendSwatch} /><span>Current Adoption</span></div>
        <div className={styles.legendItem}><div className={styles.legendRange} /><span>Performance Range</span></div>
        <div className={styles.legendItem}><div className={styles.legendTarget} /><span>Target</span></div>
      </div>
    </div>
  );
}
