export interface AITool {
  name: string;
  company: string;
  monthlyActiveUsers: number;
  growthRate: number;
  avgSessionMinutes: number;
  enterpriseAdoption: number;
  estimatedRevenue: number;
  category: string;
  history: number[];
}

export interface CategoryData {
  category: string;
  tools: { name: string; value: number }[];
}

export interface IndustryAdoption {
  industry: string;
  tools: { [key: string]: number };
}

export interface SankeyFlow {
  industry: string;
  category: string;
  tool: string;
  value: number;
}

export interface FilterState {
  timeRange: string;
  aiCategory: string[];
  industry: string[];
  userRole: string[];
  company: string[];
  month: string;
}
