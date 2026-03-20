import { useState, useMemo } from 'react';
import Avatar from '@mui/material/Avatar';
import { Filter, X, Moon, Sun } from 'lucide-react';
import { FilterBar } from './components/FilterBar';
import { TopToolsChart } from './components/TopToolsChart';
import { AdoptionTrendChart } from './components/AdoptionTrendChart';
import { EngagementScatterChart } from './components/EngagementScatterChart';
import { BulletChart } from './components/BulletChart';
import { CategoryStackedChart } from './components/CategoryStackedChart';
import { AnalyticalTable } from './components/AnalyticalTable';
import { SankeyDiagram } from './components/SankeyDiagram';
import { IndustryHeatmap } from './components/IndustryHeatmap';
import { getMostRecentDate, months, filterRows, aggregateToolData, aggregateCategoryData, aggregateIndustryData, aggregateSankeyData } from './data/mockData';
import type { FilterState } from './types/dashboard';
import { DarkModeProvider, useDarkMode } from './context/DarkModeContext';
import styles from './App.module.css';

function DashboardContent() {
  const { darkMode, toggleDarkMode } = useDarkMode();
  const [filters, setFilters] = useState<FilterState>({
    timeRange: '6m', aiCategory: [], industry: [], userRole: [], company: [], month: 'all'
  });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedMonthIndex, setSelectedMonthIndex] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const rows = filterRows(filters);
    return {
      aiTools: aggregateToolData(rows),
      categoryData: aggregateCategoryData(rows),
      industryAdoption: aggregateIndustryData(rows),
      sankeyFlows: aggregateSankeyData(rows),
    };
  }, [filters]);

  const handleFilterChange = (key: keyof FilterState, value: string | string[]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    if (key === 'month') {
      const v = value as string;
      setSelectedMonthIndex(v === 'all' ? null : parseInt(v));
    }
  };

  const handleMonthClick = (monthIndex: number) => {
    setSelectedMonthIndex(monthIndex);
    setFilters(prev => ({ ...prev, month: monthIndex.toString() }));
  };

  const handleClearAll = () => {
    setFilters({ timeRange: '6m', aiCategory: [], industry: [], userRole: [], company: [], month: 'all' });
    setSelectedMonthIndex(null);
  };

  return (
    <div className={styles.app}>
      {/* Sidebar */}
      <div className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarMobileOpen : ''}`}>
        <button className={styles.closeBtn} onClick={() => setSidebarOpen(false)}>
          <X size={20} />
        </button>
        <div className={styles.logoArea}>
          <div className={styles.logoRow}>
            <Avatar sx={{ width: 36, height: 36, bgcolor: '#1976d2', fontSize: '12px' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M7 14c-1.66 0-3 1.34-3 3 0 1.31-1.16 2-2 2 .92 1.22 2.49 2 4 2 2.21 0 4-1.79 4-4 0-1.66-1.34-3-3-3zm13.71-9.37l-1.34-1.34c-.39-.39-1.02-.39-1.41 0L9 12.25 11.75 15l8.96-8.96c.39-.39.39-1.02 0-1.41z"/></svg>
            </Avatar>
            <h1 className={styles.appTitle}>Figma Make</h1>
          </div>
        </div>
        <div className={styles.filtersArea}>
          <FilterBar filters={filters} onFilterChange={handleFilterChange} onClearAll={handleClearAll} onApply={() => setSidebarOpen(false)} />
        </div>
        <div className={styles.darkModeArea}>
          <button className={styles.darkModeBtn} onClick={toggleDarkMode}>
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </div>

      {/* Backdrop */}
      {sidebarOpen && <div className={styles.backdrop} onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className={styles.main}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.headerTitle}>AI Tool Adoption &amp; Engagement Dashboard</h2>
            <p className={styles.headerSubtitle}>Comprehensive analysis of AI tool usage across industries</p>
          </div>
          <button className={styles.mobileFilterBtn} onClick={() => setSidebarOpen(true)}>
            <Filter size={16} />
            Filters
          </button>
        </div>

        <div className={styles.content}>
          {/* Section 1: Adoption Overview */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Adoption Overview</h3>
            <p className={styles.sectionDate}>As of {getMostRecentDate()}</p>
            <div className={styles.grid2}>
              <AdoptionTrendChart data={filtered.aiTools} onMonthClick={handleMonthClick} selectedMonthIndex={selectedMonthIndex} />
              <TopToolsChart data={filtered.aiTools} selectedMonthIndex={selectedMonthIndex} />
            </div>
          </div>

          {/* Section 2: Engagement */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              Engagement Analysis
              {selectedMonthIndex !== null && <span className={styles.filterBadge}>(Filtered: {months[selectedMonthIndex]})</span>}
            </h3>
            <p className={styles.sectionDate}>As of {getMostRecentDate()}</p>
            <EngagementScatterChart data={filtered.aiTools} selectedMonthIndex={selectedMonthIndex} />
          </div>

          {/* Section 3: Enterprise */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              Enterprise Adoption
              {selectedMonthIndex !== null && <span className={styles.filterBadge}>(Filtered: {months[selectedMonthIndex]})</span>}
            </h3>
            <p className={styles.sectionDate}>As of {getMostRecentDate()}</p>
            <BulletChart data={filtered.aiTools} selectedMonthIndex={selectedMonthIndex} />
          </div>

          {/* Section 4: Category */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              Category Distribution
              {selectedMonthIndex !== null && <span className={styles.filterBadge}>(Filtered: {months[selectedMonthIndex]})</span>}
            </h3>
            <p className={styles.sectionDate}>As of {getMostRecentDate()}</p>
            <CategoryStackedChart data={filtered.categoryData} selectedMonthIndex={selectedMonthIndex} />
          </div>

          {/* Section 5: Flow & Industry */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              Flow &amp; Industry Analysis
              {selectedMonthIndex !== null && <span className={styles.filterBadge}>(Filtered: {months[selectedMonthIndex]})</span>}
            </h3>
            <p className={styles.sectionDate}>As of {getMostRecentDate()}</p>
            <div className={styles.stack}>
              <SankeyDiagram data={filtered.sankeyFlows} selectedMonthIndex={selectedMonthIndex} />
              <IndustryHeatmap data={filtered.industryAdoption} selectedMonthIndex={selectedMonthIndex} />
            </div>
          </div>

          {/* Section 6: Detailed Table */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              Detailed Metrics
              {selectedMonthIndex !== null && <span className={styles.filterBadge}>(Filtered: {months[selectedMonthIndex]})</span>}
            </h3>
            <p className={styles.sectionDate}>As of {getMostRecentDate()}</p>
            <AnalyticalTable data={filtered.aiTools} selectedMonthIndex={selectedMonthIndex} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <DarkModeProvider>
      <DashboardContent />
    </DarkModeProvider>
  );
}
