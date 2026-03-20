import csvData from '../../assets/ai_tool_usage_dashboard_dataset.csv?raw';

export interface CSVRow {
  date: string;
  tool_name: string;
  company: string;
  category: string;
  industry: string;
  user_role: string;
  monthly_active_users: number;
  daily_active_users: number;
  sessions_per_user_week: number;
  avg_session_minutes: number;
  enterprise_adoption_pct: number;
  growth_rate_pct: number;
  estimated_monthly_revenue_usd: number;
}

export function parseCSV(): CSVRow[] {
  const lines = csvData.trim().split('\n');
  const headers = lines[0].split(',');

  const rows: CSVRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    if (values.length === headers.length) {
      rows.push({
        date: values[0],
        tool_name: values[1],
        company: values[2],
        category: values[3],
        industry: values[4],
        user_role: values[5],
        monthly_active_users: parseFloat(values[6]) || 0,
        daily_active_users: parseFloat(values[7]) || 0,
        sessions_per_user_week: parseFloat(values[8]) || 0,
        avg_session_minutes: parseFloat(values[9]) || 0,
        enterprise_adoption_pct: parseFloat(values[10]) || 0,
        growth_rate_pct: parseFloat(values[11]) || 0,
        estimated_monthly_revenue_usd: parseFloat(values[12]) || 0
      });
    }
  }

  return rows;
}
