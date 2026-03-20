import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Checkbox from '@mui/material/Checkbox';
import ListItemText from '@mui/material/ListItemText';
import Link from '@mui/material/Link';
import type { SelectChangeEvent } from '@mui/material/Select';
import type { FilterState } from '../types/dashboard';
import { months } from '../data/mockData';
import styles from './FilterBar.module.css';

interface FilterBarProps {
  filters: FilterState;
  onFilterChange: (key: keyof FilterState, value: string | string[]) => void;
  onClearAll: () => void;
  onApply?: () => void;
}

function MultiSelect({ label, value, options, onChange }: {
  label: string;
  value: string[];
  options: { value: string; label: string }[];
  onChange: (value: string[]) => void;
}) {
  const handleChange = (e: SelectChangeEvent<string[]>) => {
    onChange(e.target.value as string[]);
  };

  const renderValue = (selected: string[]) => {
    if (selected.length === 0) return <span style={{ color: '#9ca3af' }}>All</span>;
    if (selected.length === 1) return selected[0];
    return `${selected.length} selected`;
  };

  return (
    <FormControl variant="outlined" size="small" fullWidth>
      <InputLabel sx={{ fontSize: '12px' }}>{label}</InputLabel>
      <Select
        multiple
        value={value}
        label={label}
        onChange={handleChange}
        renderValue={renderValue}
        sx={{ fontSize: '12px' }}
        MenuProps={{ PaperProps: { sx: { maxHeight: 240 } } }}
      >
        {options.map(opt => (
          <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: '12px', padding: '4px 12px' }}>
            <Checkbox checked={value.includes(opt.value)} size="small" sx={{ padding: '2px 6px 2px 0' }} />
            <ListItemText primary={opt.label} primaryTypographyProps={{ fontSize: '12px' }} />
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

function SingleSelect({ label, value, options, onChange }: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <FormControl variant="outlined" size="small" fullWidth>
      <InputLabel sx={{ fontSize: '12px' }}>{label}</InputLabel>
      <Select
        value={value}
        label={label}
        onChange={(e) => onChange(e.target.value)}
        sx={{ fontSize: '12px' }}
      >
        {options.map(opt => (
          <MenuItem key={opt.value} value={opt.value} sx={{ fontSize: '12px' }}>
            {opt.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

export function FilterBar({ filters, onFilterChange, onClearAll, onApply }: FilterBarProps) {
  const timeRangeOptions = [
    { value: '6m', label: 'Last 6 months' },
    { value: '12m', label: 'Last 12 months' },
    { value: '24m', label: 'Last 24 months' },
    { value: 'all', label: 'All time' }
  ];
  const monthOptions = [
    { value: 'all', label: 'All Months' },
    ...months.map((month, index) => ({ value: index.toString(), label: month }))
  ];
  const categoryOptions = [
    { value: 'Conversational AI', label: 'Conversational AI' },
    { value: 'Image Generation', label: 'Image Generation' },
    { value: 'Video Generation', label: 'Video Generation' },
    { value: 'Code Generation', label: 'Code Generation' },
    { value: 'AI Search', label: 'AI Search' },
    { value: 'Productivity AI', label: 'Productivity AI' },
  ];
  const industryOptions = [
    { value: 'Technology', label: 'Technology' },
    { value: 'Marketing', label: 'Marketing' },
    { value: 'Finance', label: 'Finance' },
    { value: 'Design', label: 'Design' },
    { value: 'Healthcare', label: 'Healthcare' },
    { value: 'Education', label: 'Education' },
  ];
  const roleOptions = [
    { value: 'Developer', label: 'Developer' },
    { value: 'Designer', label: 'Designer' },
    { value: 'Analyst', label: 'Analyst' },
    { value: 'Marketer', label: 'Marketer' },
    { value: 'Manager', label: 'Manager' },
    { value: 'Researcher', label: 'Researcher' },
  ];
  const companyOptions = [
    { value: 'OpenAI', label: 'OpenAI' },
    { value: 'Google', label: 'Google' },
    { value: 'Anthropic', label: 'Anthropic' },
    { value: 'Microsoft', label: 'Microsoft' },
    { value: 'Midjourney', label: 'Midjourney' },
    { value: 'Notion', label: 'Notion' },
    { value: 'Perplexity', label: 'Perplexity' },
    { value: 'Runway', label: 'Runway' },
    { value: 'Character AI', label: 'Character AI' },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <p className={styles.label}>Filters</p>
        <Link component="button" onClick={onClearAll} underline="hover" sx={{ fontSize: '0.75rem', cursor: 'pointer' }}>
          Clear all
        </Link>
      </div>
      <SingleSelect label="Time Range" value={filters.timeRange} options={timeRangeOptions} onChange={(v) => onFilterChange('timeRange', v)} />
      <SingleSelect label="Month" value={filters.month} options={monthOptions} onChange={(v) => onFilterChange('month', v)} />
      <MultiSelect label="AI Category" value={filters.aiCategory} options={categoryOptions} onChange={(v) => onFilterChange('aiCategory', v)} />
      <MultiSelect label="Industry" value={filters.industry} options={industryOptions} onChange={(v) => onFilterChange('industry', v)} />
      <MultiSelect label="User Role" value={filters.userRole} options={roleOptions} onChange={(v) => onFilterChange('userRole', v)} />
      <MultiSelect label="Company" value={filters.company} options={companyOptions} onChange={(v) => onFilterChange('company', v)} />
      <div>
        <button className={styles.applyBtn} onClick={onApply}>Apply</button>
      </div>
    </div>
  );
}
