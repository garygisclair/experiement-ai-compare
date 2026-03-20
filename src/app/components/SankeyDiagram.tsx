import { useMemo, useState } from 'react';
import type { SankeyFlow } from '../types/dashboard';
import { aggregateSankeyDataForMonth } from '../data/mockData';
import styles from './SankeyDiagram.module.css';

interface SankeyDiagramProps {
  data: SankeyFlow[];
  selectedMonthIndex: number | null;
}

// Uniform palette: all Tailwind-500-level cool hues, perceptually balanced
const industryColors: Record<string, string> = {
  'Marketing': '#6366f1',
  'Technology': '#3b82f6',
  'Finance': '#10b981',
  'Design': '#8b5cf6',
  'Healthcare': '#0ea5e9',
  'Education': '#14b8a6'
};

// SVG layout constants
const SVG_WIDTH = 580;
const SVG_HEIGHT = 200;
const NODE_WIDTH = 12;
const NODE_GAP = 5;
// x positions of left edge of each column's node rect (leaves room for col-0 labels on left)
const COL_X = [95, 285, 490];

function formatValue(v: number): string {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`;
  if (v >= 1_000) return `${Math.round(v / 1_000)}K`;
  return String(v);
}

interface NodeRect {
  id: string;
  colIndex: number;
  x: number;
  y: number;
  height: number;
  total: number;
  color: string;
}

interface SankeyLink {
  sourceNode: NodeRect;
  targetNode: NodeRect;
  sourceYStart: number;
  sourceYEnd: number;
  targetYStart: number;
  targetYEnd: number;
  value: number;
  color: string;
}

function assignNodePositions(
  totalsMap: Map<string, number>,
  colIndex: number,
  colorFn: (name: string) => string
): Map<string, NodeRect> {
  const entries = Array.from(totalsMap.entries()).sort((a, b) => b[1] - a[1]);
  const totalSum = entries.reduce((s, [, v]) => s + v, 0);
  const availableHeight = SVG_HEIGHT - Math.max(0, entries.length - 1) * NODE_GAP;
  const nodeMap = new Map<string, NodeRect>();
  let yOffset = 0;
  entries.forEach(([name, total]) => {
    const height = Math.max(4, (total / totalSum) * availableHeight);
    nodeMap.set(name, {
      id: name,
      colIndex,
      x: COL_X[colIndex],
      y: yOffset,
      height,
      total,
      color: colorFn(name)
    });
    yOffset += height + NODE_GAP;
  });
  return nodeMap;
}

function computeLayout(flows: SankeyFlow[]) {
  // Aggregate totals per node
  const col0Totals = new Map<string, number>();
  const col1Totals = new Map<string, number>();
  const col2Totals = new Map<string, number>();
  flows.forEach(f => {
    col0Totals.set(f.industry, (col0Totals.get(f.industry) || 0) + f.value);
    col1Totals.set(f.category, (col1Totals.get(f.category) || 0) + f.value);
    col2Totals.set(f.tool, (col2Totals.get(f.tool) || 0) + f.value);
  });

  const col0Nodes = assignNodePositions(col0Totals, 0, n => industryColors[n] || '#6b7280');
  const col1Nodes = assignNodePositions(col1Totals, 1, () => '#94a3b8');  // slate-400
  const col2Nodes = assignNodePositions(col2Totals, 2, () => '#818cf8'); // indigo-400

  // Build industry→category links
  const icAgg = new Map<string, number>();
  flows.forEach(f => {
    const k = `${f.industry}|${f.category}`;
    icAgg.set(k, (icAgg.get(k) || 0) + f.value);
  });
  const icEntries = Array.from(icAgg.entries())
    .map(([k, value]) => { const [industry, category] = k.split('|'); return { industry, category, value }; })
    .sort((a, b) => (col0Nodes.get(a.industry)?.y ?? 0) - (col0Nodes.get(b.industry)?.y ?? 0));

  const icSrcOffset = new Map<string, number>();
  const icTgtOffset = new Map<string, number>();
  const icLinks: SankeyLink[] = [];
  icEntries.forEach(({ industry, category, value }) => {
    const srcNode = col0Nodes.get(industry);
    const tgtNode = col1Nodes.get(category);
    if (!srcNode || !tgtNode) return;
    const srcH = (value / col0Totals.get(industry)!) * srcNode.height;
    const tgtH = (value / col1Totals.get(category)!) * tgtNode.height;
    const srcOff = icSrcOffset.get(industry) || 0;
    const tgtOff = icTgtOffset.get(category) || 0;
    icLinks.push({
      sourceNode: srcNode, targetNode: tgtNode,
      sourceYStart: srcNode.y + srcOff, sourceYEnd: srcNode.y + srcOff + srcH,
      targetYStart: tgtNode.y + tgtOff, targetYEnd: tgtNode.y + tgtOff + tgtH,
      value,
      color: industryColors[industry] || '#6b7280'
    });
    icSrcOffset.set(industry, srcOff + srcH);
    icTgtOffset.set(category, tgtOff + tgtH);
  });

  // Build category→tool links, inheriting industry color from primary contributor
  const ctAgg = new Map<string, number>();
  const ctColor = new Map<string, string>();
  flows.forEach(f => {
    const k = `${f.category}|${f.tool}`;
    ctAgg.set(k, (ctAgg.get(k) || 0) + f.value);
    if (!ctColor.has(k)) ctColor.set(k, industryColors[f.industry] || '#6b7280');
  });
  const ctEntries = Array.from(ctAgg.entries())
    .map(([k, value]) => { const [category, tool] = k.split('|'); return { category, tool, value }; })
    .sort((a, b) => (col1Nodes.get(a.category)?.y ?? 0) - (col1Nodes.get(b.category)?.y ?? 0));

  const ctSrcOffset = new Map<string, number>();
  const ctTgtOffset = new Map<string, number>();
  const ctLinks: SankeyLink[] = [];
  ctEntries.forEach(({ category, tool, value }) => {
    const srcNode = col1Nodes.get(category);
    const tgtNode = col2Nodes.get(tool);
    if (!srcNode || !tgtNode) return;
    const srcH = (value / col1Totals.get(category)!) * srcNode.height;
    const tgtH = (value / col2Totals.get(tool)!) * tgtNode.height;
    const srcOff = ctSrcOffset.get(category) || 0;
    const tgtOff = ctTgtOffset.get(tool) || 0;
    ctLinks.push({
      sourceNode: srcNode, targetNode: tgtNode,
      sourceYStart: srcNode.y + srcOff, sourceYEnd: srcNode.y + srcOff + srcH,
      targetYStart: tgtNode.y + tgtOff, targetYEnd: tgtNode.y + tgtOff + tgtH,
      value,
      color: ctColor.get(`${category}|${tool}`) || '#6b7280'
    });
    ctSrcOffset.set(category, srcOff + srcH);
    ctTgtOffset.set(tool, tgtOff + tgtH);
  });

  return {
    col0Nodes: Array.from(col0Nodes.values()),
    col1Nodes: Array.from(col1Nodes.values()),
    col2Nodes: Array.from(col2Nodes.values()),
    icLinks,
    ctLinks
  };
}

function bandPath(link: SankeyLink, colIndex: number): string {
  const x0 = COL_X[colIndex] + NODE_WIDTH;
  const x1 = COL_X[colIndex + 1];
  const midX = (x0 + x1) / 2;
  const { sourceYStart: y0s, sourceYEnd: y0e, targetYStart: y1s, targetYEnd: y1e } = link;
  return `M ${x0} ${y0s} C ${midX} ${y0s}, ${midX} ${y1s}, ${x1} ${y1s} L ${x1} ${y1e} C ${midX} ${y1e}, ${midX} ${y0e}, ${x0} ${y0e} Z`;
}

export function SankeyDiagram({ data, selectedMonthIndex }: SankeyDiagramProps) {
  const [hoveredIdx, setHoveredIdx] = useState<string | null>(null);

  const filteredData = useMemo(() => {
    if (selectedMonthIndex !== null) return aggregateSankeyDataForMonth(selectedMonthIndex);
    return data;
  }, [selectedMonthIndex, data]);

  const layout = useMemo(() => computeLayout(filteredData), [filteredData]);
  const { col0Nodes, col1Nodes, col2Nodes, icLinks, ctLinks } = layout;

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Industry &#8594; Category &#8594; Tool Flow</h3>
      <p className={styles.subtitle}>Flow width represents user volume</p>
      <svg
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        className={styles.svg}
        aria-label="Sankey flow diagram: industry to category to tool"
      >
        {/* Industry → Category bands */}
        {icLinks.map((link, i) => {
          const key = `ic-${i}`;
          return (
            <path
              key={key}
              d={bandPath(link, 0)}
              fill={link.color}
              fillOpacity={hoveredIdx === key ? 0.45 : 0.25}
              stroke="none"
              className={styles.band}
              onMouseEnter={() => setHoveredIdx(key)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          );
        })}

        {/* Category → Tool bands */}
        {ctLinks.map((link, i) => {
          const key = `ct-${i}`;
          return (
            <path
              key={key}
              d={bandPath(link, 1)}
              fill={link.color}
              fillOpacity={hoveredIdx === key ? 0.45 : 0.25}
              stroke="none"
              className={styles.band}
              onMouseEnter={() => setHoveredIdx(key)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          );
        })}

        {/* Column 0: Industry nodes + labels (label to the left) */}
        {col0Nodes.map(node => (
          <g key={`n0-${node.id}`}>
            <rect x={node.x} y={node.y} width={NODE_WIDTH} height={node.height} fill={node.color} />
            <text
              x={node.x - 4}
              y={node.y + node.height / 2}
              textAnchor="end"
              dominantBaseline="middle"
              className={styles.label}
            >
              {node.id}<tspan className={styles.labelValue}> {formatValue(node.total)}</tspan>
            </text>
          </g>
        ))}

        {/* Column 1: Category nodes + labels (label to the right) */}
        {col1Nodes.map(node => (
          <g key={`n1-${node.id}`}>
            <rect x={node.x} y={node.y} width={NODE_WIDTH} height={node.height} fill={node.color} />
            <text
              x={node.x + NODE_WIDTH + 4}
              y={node.y + node.height / 2}
              textAnchor="start"
              dominantBaseline="middle"
              className={styles.label}
            >
              {node.id}<tspan className={styles.labelValue}> {formatValue(node.total)}</tspan>
            </text>
          </g>
        ))}

        {/* Column 2: Tool nodes + labels (label to the right) */}
        {col2Nodes.map(node => (
          <g key={`n2-${node.id}`}>
            <rect x={node.x} y={node.y} width={NODE_WIDTH} height={node.height} fill={node.color} />
            <text
              x={node.x + NODE_WIDTH + 4}
              y={node.y + node.height / 2}
              textAnchor="start"
              dominantBaseline="middle"
              className={styles.label}
            >
              {node.id}<tspan className={styles.labelValue}> {formatValue(node.total)}</tspan>
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
