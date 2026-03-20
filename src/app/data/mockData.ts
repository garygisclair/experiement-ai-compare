import type { AITool, CategoryData, IndustryAdoption, SankeyFlow, FilterState } from '../types/dashboard';
import { parseCSV } from '../utils/csvParser';
import type { CSVRow } from '../utils/csvParser';

const csvRows = parseCSV();

export function filterRows(filters: FilterState): CSVRow[] {
  return csvRows.filter(row => {
    if (filters.aiCategory.length > 0 && !filters.aiCategory.includes(row.category)) return false;
    if (filters.industry.length > 0 && !filters.industry.includes(row.industry)) return false;
    if (filters.userRole.length > 0 && !filters.userRole.includes(row.user_role)) return false;
    if (filters.company.length > 0 && !filters.company.includes(row.company)) return false;
    return true;
  });
}

function aggregateToolData(rows: CSVRow[] = csvRows): AITool[] {
  const toolMap = new Map<string, CSVRow[]>();
  rows.forEach(row => {
    if (!toolMap.has(row.tool_name)) toolMap.set(row.tool_name, []);
    toolMap.get(row.tool_name)!.push(row);
  });
  const tools: AITool[] = [];
  toolMap.forEach((rows, toolName) => {
    const sortedRows = rows.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const latestRow = sortedRows[0];
    const avgMAU = rows.reduce((sum, r) => sum + r.monthly_active_users, 0) / rows.length;
    const avgSession = rows.reduce((sum, r) => sum + r.avg_session_minutes, 0) / rows.length;
    const avgEnterprise = rows.reduce((sum, r) => sum + r.enterprise_adoption_pct, 0) / rows.length;
    const avgGrowth = rows.reduce((sum, r) => sum + r.growth_rate_pct, 0) / rows.length;
    const totalRevenue = rows.reduce((sum, r) => sum + r.estimated_monthly_revenue_usd, 0);
    const monthlyData = new Map<string, number>();
    rows.forEach(row => {
      const monthKey = row.date.substring(0, 7);
      if (!monthlyData.has(monthKey)) monthlyData.set(monthKey, 0);
      monthlyData.set(monthKey, monthlyData.get(monthKey)! + row.monthly_active_users);
    });
    const sortedMonths = Array.from(monthlyData.entries()).sort((a, b) => a[0].localeCompare(b[0])).slice(-6);
    const history = sortedMonths.map(([_, value]) => value);
    tools.push({
      name: toolName,
      company: latestRow.company,
      monthlyActiveUsers: Math.round(avgMAU),
      growthRate: parseFloat(avgGrowth.toFixed(2)),
      avgSessionMinutes: parseFloat(avgSession.toFixed(1)),
      enterpriseAdoption: parseFloat(avgEnterprise.toFixed(0)),
      estimatedRevenue: Math.round(totalRevenue),
      category: latestRow.category,
      history: history.length >= 6 ? history : Array(6).fill(avgMAU)
    });
  });
  return tools.sort((a, b) => b.monthlyActiveUsers - a.monthlyActiveUsers);
}

function aggregateCategoryData(rows: CSVRow[] = csvRows): CategoryData[] {
  const categoryMap = new Map<string, Map<string, number>>();
  rows.forEach(row => {
    if (!categoryMap.has(row.category)) categoryMap.set(row.category, new Map());
    const toolMap = categoryMap.get(row.category)!;
    if (!toolMap.has(row.tool_name)) toolMap.set(row.tool_name, 0);
    toolMap.set(row.tool_name, toolMap.get(row.tool_name)! + row.monthly_active_users);
  });
  const categories: CategoryData[] = [];
  categoryMap.forEach((tools, category) => {
    const toolsArray = Array.from(tools.entries()).map(([name, value]) => ({ name, value: Math.round(value) }));
    categories.push({ category, tools: toolsArray });
  });
  return categories;
}

function aggregateIndustryData(rows: CSVRow[] = csvRows): IndustryAdoption[] {
  const industryMap = new Map<string, Map<string, number[]>>();
  rows.forEach(row => {
    if (!industryMap.has(row.industry)) industryMap.set(row.industry, new Map());
    const toolMap = industryMap.get(row.industry)!;
    if (!toolMap.has(row.tool_name)) toolMap.set(row.tool_name, []);
    toolMap.get(row.tool_name)!.push(row.enterprise_adoption_pct);
  });
  const industries: IndustryAdoption[] = [];
  industryMap.forEach((tools, industry) => {
    const toolsObj: { [key: string]: number } = {};
    tools.forEach((adoptionRates, toolName) => {
      const avg = adoptionRates.reduce((sum, val) => sum + val, 0) / adoptionRates.length;
      toolsObj[toolName] = Math.round(avg);
    });
    industries.push({ industry, tools: toolsObj });
  });
  return industries;
}

function aggregateIndustryDataForMonth(monthIndex: number): IndustryAdoption[] {
  const monthLabels = getMonthLabels();
  if (monthIndex < 0 || monthIndex >= monthLabels.length) return aggregateIndustryData();
  const targetMonth = monthLabels[monthIndex];
  const filteredRows = csvRows.filter(row => {
    const [year, monthNum] = row.date.substring(0, 7).split('-');
    const date = new Date(parseInt(year), parseInt(monthNum) - 1);
    const monthStr = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    return monthStr === targetMonth;
  });
  const industryMap = new Map<string, Map<string, number[]>>();
  filteredRows.forEach(row => {
    if (!industryMap.has(row.industry)) industryMap.set(row.industry, new Map());
    const toolMap = industryMap.get(row.industry)!;
    if (!toolMap.has(row.tool_name)) toolMap.set(row.tool_name, []);
    toolMap.get(row.tool_name)!.push(row.enterprise_adoption_pct);
  });
  const industries: IndustryAdoption[] = [];
  industryMap.forEach((tools, industry) => {
    const toolsObj: { [key: string]: number } = {};
    tools.forEach((adoptionRates, toolName) => {
      const avg = adoptionRates.reduce((sum, val) => sum + val, 0) / adoptionRates.length;
      toolsObj[toolName] = Math.round(avg);
    });
    industries.push({ industry, tools: toolsObj });
  });
  return industries;
}

function aggregateSankeyData(rows: CSVRow[] = csvRows): SankeyFlow[] {
  const flowMap = new Map<string, number>();
  rows.forEach(row => {
    const key = `${row.industry}|${row.category}|${row.tool_name}`;
    if (!flowMap.has(key)) flowMap.set(key, 0);
    flowMap.set(key, flowMap.get(key)! + row.monthly_active_users);
  });
  const flows: SankeyFlow[] = [];
  flowMap.forEach((value, key) => {
    const [industry, category, tool] = key.split('|');
    flows.push({ industry, category, tool, value: Math.round(value) });
  });
  return flows.sort((a, b) => b.value - a.value).slice(0, 12);
}

function aggregateSankeyDataForMonth(monthIndex: number): SankeyFlow[] {
  const monthLabels = getMonthLabels();
  if (monthIndex < 0 || monthIndex >= monthLabels.length) return aggregateSankeyData();
  const targetMonth = monthLabels[monthIndex];
  const filteredRows = csvRows.filter(row => {
    const [year, monthNum] = row.date.substring(0, 7).split('-');
    const date = new Date(parseInt(year), parseInt(monthNum) - 1);
    const monthStr = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    return monthStr === targetMonth;
  });
  const flowMap = new Map<string, number>();
  filteredRows.forEach(row => {
    const key = `${row.industry}|${row.category}|${row.tool_name}`;
    if (!flowMap.has(key)) flowMap.set(key, 0);
    flowMap.set(key, flowMap.get(key)! + row.monthly_active_users);
  });
  const flows: SankeyFlow[] = [];
  flowMap.forEach((value, key) => {
    const [industry, category, tool] = key.split('|');
    flows.push({ industry, category, tool, value: Math.round(value) });
  });
  return flows.sort((a, b) => b.value - a.value).slice(0, 12);
}

function getMonthLabels(): string[] {
  const monthSet = new Set<string>();
  csvRows.forEach(row => monthSet.add(row.date.substring(0, 7)));
  const sortedMonths = Array.from(monthSet).sort().slice(-6);
  return sortedMonths.map(month => {
    const [year, monthNum] = month.split('-');
    const date = new Date(parseInt(year), parseInt(monthNum) - 1);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  });
}

export const aiTools: AITool[] = aggregateToolData();
export const categoryData: CategoryData[] = aggregateCategoryData();
export const industryAdoption: IndustryAdoption[] = aggregateIndustryData();
export const sankeyFlows: SankeyFlow[] = aggregateSankeyData();
export const months = getMonthLabels();
export { aggregateToolData, aggregateCategoryData, aggregateIndustryData, aggregateSankeyData };
export { aggregateIndustryDataForMonth, aggregateSankeyDataForMonth };

export function getMostRecentDate(): string {
  if (csvRows.length === 0) return '';
  const dates = csvRows.map(row => new Date(row.date));
  const mostRecent = new Date(Math.max(...dates.map(d => d.getTime())));
  return mostRecent.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export { csvRows };
