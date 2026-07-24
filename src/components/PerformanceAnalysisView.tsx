import React, { useState, useMemo } from 'react';
import { SpecialAccount, AccountPerformanceData } from '../types';
import { generatePerformanceData } from '../utils/performanceData';
import { ProductDetailView } from './ProductDetailView';
import { 
  TrendingUp, 
  Search, 
  Filter, 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  Download, 
  Eye, 
  Layers, 
  SlidersHorizontal,
  X,
  Check,
  Building2,
  PieChart,
  ShieldAlert,
  BarChart2,
  ExternalLink,
  Calendar,
  FileText
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface PerformanceAnalysisViewProps {
  accounts: SpecialAccount[];
}

export type TimeIntervalKey = 'YTD' | '1M' | '3M' | '6M' | '1Y' | 'Inception' | 'custom';

export const ALL_TIME_INTERVALS: { key: TimeIntervalKey; label: string }[] = [
  { key: '1M', label: '近1月' },
  { key: '3M', label: '近3月' },
  { key: '6M', label: '近6月' },
  { key: '1Y', label: '近1年' },
  { key: 'YTD', label: '今年以来' },
  { key: 'Inception', label: '成立以来' },
  { key: 'custom', label: '自定义区间' },
];

interface ColumnDef {
  key: string;
  label: string;
  unit?: string;
  intervalKey?: TimeIntervalKey;
}

// 10 Column Groups Definition
interface ColumnGroupDef {
  key: string;
  title: string;
  colorBg: string;
  colorText: string;
  borderColor: string;
  cols: ColumnDef[];
}

function hashSeed(seedStr: string): number {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash << 5) - hash + seedStr.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) / 2147483647;
}

const COLUMN_GROUPS: ColumnGroupDef[] = [
  {
    key: 'basic',
    title: '基本信息',
    colorBg: 'bg-purple-50',
    colorText: 'text-purple-900',
    borderColor: 'border-purple-200',
    cols: [
      { key: 'accountCode', label: '专户代码' },
      { key: 'accountName', label: '专户名称' },
      { key: 'categoryL1', label: '一级分类' },
      { key: 'categoryL2', label: '二级分类' },
      { key: 'categoryL3', label: '三级分类' },
      { key: 'tagCode', label: '标签代码' },
      { key: 'productType', label: '产品类型' },
      { key: 'benchmarkName', label: '业绩比较基准' },
      { key: 'managerName', label: '专户管理人' },
      { key: 'approvalQuota', label: '批复额度(亿)' },
      { key: 'approvalNumber', label: '批复编号' },
    ]
  },
  {
    key: 'assetInfo',
    title: '资产信息',
    colorBg: 'bg-slate-100',
    colorText: 'text-slate-900',
    borderColor: 'border-slate-300',
    cols: [
      { key: 'navAmount', label: '资产净值(亿)' },
      { key: 'unitNav', label: '单位净值' },
      { key: 'startDate', label: '运作开始日' },
      { key: 'endDate', label: '到期日期' },
      { key: 'navDate', label: '最新净值日' },
    ]
  },
  {
    key: 'selectedInterval',
    title: '所选区间绩效',
    colorBg: 'bg-rose-50',
    colorText: 'text-rose-900',
    borderColor: 'border-rose-200',
    cols: [
      { key: 'intervalReturn', label: '收益率', unit: '%', intervalKey: 'custom' },
      { key: 'intervalBmReturn', label: '基准收益', unit: '%', intervalKey: 'custom' },
      { key: 'intervalExcess', label: '超额收益', unit: '%', intervalKey: 'custom' },
      { key: 'annualizedReturn', label: '年化收益', unit: '%', intervalKey: 'custom' },
      { key: 'intervalVol', label: '波动率', unit: '%', intervalKey: 'custom' },
      { key: 'intervalMaxDd', label: '最大回撤', unit: '%', intervalKey: 'custom' },
      { key: 'intervalSharpe', label: '夏普比率', intervalKey: 'custom' },
    ]
  },
  {
    key: 'return',
    title: '收益率(%)',
    colorBg: 'bg-rose-50',
    colorText: 'text-rose-900',
    borderColor: 'border-rose-200',
    cols: [
      { key: 'return1M', label: '近1月', unit: '%', intervalKey: '1M' },
      { key: 'return3M', label: '近3月', unit: '%', intervalKey: '3M' },
      { key: 'return6M', label: '近6月', unit: '%', intervalKey: '6M' },
      { key: 'return1Y', label: '近1年', unit: '%', intervalKey: '1Y' },
      { key: 'returnYTD', label: '今年以来', unit: '%', intervalKey: 'YTD' },
      { key: 'returnInception', label: '成立以来', unit: '%', intervalKey: 'Inception' },
      { key: 'annualizedReturnYTD', label: '年化(今年以来)', unit: '%', intervalKey: 'YTD' },
    ]
  },
  {
    key: 'bmReturn',
    title: '基准收益率(%)',
    colorBg: 'bg-indigo-50',
    colorText: 'text-indigo-900',
    borderColor: 'border-indigo-200',
    cols: [
      { key: 'bmReturn1M', label: '近1月', unit: '%', intervalKey: '1M' },
      { key: 'bmReturn3M', label: '近3月', unit: '%', intervalKey: '3M' },
      { key: 'bmReturn6M', label: '近6月', unit: '%', intervalKey: '6M' },
      { key: 'bmReturn1Y', label: '近1年', unit: '%', intervalKey: '1Y' },
      { key: 'bmReturnYTD', label: '今年以来', unit: '%', intervalKey: 'YTD' },
    ]
  },
  {
    key: 'excess',
    title: '超额收益(%)',
    colorBg: 'bg-blue-50',
    colorText: 'text-blue-900',
    borderColor: 'border-blue-200',
    cols: [
      { key: 'excessReturn1M', label: '近1月', unit: '%', intervalKey: '1M' },
      { key: 'excessReturn3M', label: '近3月', unit: '%', intervalKey: '3M' },
      { key: 'excessReturn6M', label: '近6月', unit: '%', intervalKey: '6M' },
      { key: 'excessReturn1Y', label: '近1年', unit: '%', intervalKey: '1Y' },
      { key: 'excessReturnYTD', label: '今年以来', unit: '%', intervalKey: 'YTD' },
    ]
  },
  {
    key: 'volatility',
    title: '波动率(%)',
    colorBg: 'bg-amber-50',
    colorText: 'text-amber-900',
    borderColor: 'border-amber-200',
    cols: [
      { key: 'volatility1M', label: '近1月', unit: '%', intervalKey: '1M' },
      { key: 'volatility3M', label: '近3月', unit: '%', intervalKey: '3M' },
      { key: 'volatility6M', label: '近6月', unit: '%', intervalKey: '6M' },
      { key: 'volatility1Y', label: '近1年', unit: '%', intervalKey: '1Y' },
      { key: 'volatilityYTD', label: '今年以来', unit: '%', intervalKey: 'YTD' },
      { key: 'volatilityInception', label: '成立以来', unit: '%', intervalKey: 'Inception' },
    ]
  },
  {
    key: 'maxDrawdown',
    title: '最大回撤(%)',
    colorBg: 'bg-rose-50',
    colorText: 'text-rose-900',
    borderColor: 'border-rose-200',
    cols: [
      { key: 'maxDrawdown1M', label: '近1月', unit: '%', intervalKey: '1M' },
      { key: 'maxDrawdown3M', label: '近3月', unit: '%', intervalKey: '3M' },
      { key: 'maxDrawdown6M', label: '近6月', unit: '%', intervalKey: '6M' },
      { key: 'maxDrawdown1Y', label: '近1年', unit: '%', intervalKey: '1Y' },
      { key: 'maxDrawdownYTD', label: '今年以来', unit: '%', intervalKey: 'YTD' },
      { key: 'maxDrawdownInception', label: '成立以来', unit: '%', intervalKey: 'Inception' },
    ]
  },
  {
    key: 'sharpe',
    title: '夏普比率',
    colorBg: 'bg-teal-50',
    colorText: 'text-teal-900',
    borderColor: 'border-teal-200',
    cols: [
      { key: 'sharpe1M', label: '近1月', intervalKey: '1M' },
      { key: 'sharpe3M', label: '近3月', intervalKey: '3M' },
      { key: 'sharpe6M', label: '近6月', intervalKey: '6M' },
      { key: 'sharpe1Y', label: '近1年', intervalKey: '1Y' },
      { key: 'sharpeYTD', label: '今年以来', intervalKey: 'YTD' },
      { key: 'sharpeInception', label: '成立以来', intervalKey: 'Inception' },
    ]
  },
  {
    key: 'calmar',
    title: '卡玛比率',
    colorBg: 'bg-violet-50',
    colorText: 'text-violet-900',
    borderColor: 'border-violet-200',
    cols: [
      { key: 'calmar1M', label: '近1月', intervalKey: '1M' },
      { key: 'calmar3M', label: '近3月', intervalKey: '3M' },
      { key: 'calmar6M', label: '近6月', intervalKey: '6M' },
      { key: 'calmar1Y', label: '近1年', intervalKey: '1Y' },
      { key: 'calmarYTD', label: '今年以来', intervalKey: 'YTD' },
      { key: 'calmarInception', label: '成立以来', intervalKey: 'Inception' },
    ]
  },
];

export const PerformanceAnalysisView: React.FC<PerformanceAnalysisViewProps> = ({ accounts }) => {
  // Generate performance list for all accounts
  const performanceDataList: AccountPerformanceData[] = useMemo(() => {
    return accounts.map(acc => generatePerformanceData(acc));
  }, [accounts]);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState(''); // 专户名称 / 代码
  const [categoryL1Filter, setCategoryL1Filter] = useState(''); // 一级分类
  const [categoryL2Filter, setCategoryL2Filter] = useState(''); // 二级分类
  const [categoryL3Filter, setCategoryL3Filter] = useState(''); // 三级分类
  const [strategyCodeFilter, setStrategyCodeFilter] = useState(''); // 策略代码
  const [productTypeFilter, setProductTypeFilter] = useState(''); // 产品类型
  const [benchmarkFilter, setBenchmarkFilter] = useState(''); // 业绩基准

  // Filter Option Lists
  const categoryL1Options = useMemo(() => {
    const set = new Set<string>();
    performanceDataList.forEach(item => { if (item.categoryL1) set.add(item.categoryL1); });
    return Array.from(set).sort();
  }, [performanceDataList]);

  const categoryL2Options = useMemo(() => {
    const set = new Set<string>();
    performanceDataList.forEach(item => {
      if (categoryL1Filter && item.categoryL1 !== categoryL1Filter) return;
      if (item.categoryL2) set.add(item.categoryL2);
    });
    return Array.from(set).sort();
  }, [performanceDataList, categoryL1Filter]);

  const categoryL3Options = useMemo(() => {
    const set = new Set<string>();
    performanceDataList.forEach(item => {
      if (categoryL1Filter && item.categoryL1 !== categoryL1Filter) return;
      if (categoryL2Filter && item.categoryL2 !== categoryL2Filter) return;
      if (item.categoryL3) set.add(item.categoryL3);
    });
    return Array.from(set).sort();
  }, [performanceDataList, categoryL1Filter, categoryL2Filter]);

  const strategyCodeOptions = useMemo(() => {
    const set = new Set<string>();
    performanceDataList.forEach(item => { if (item.strategyCode) set.add(item.strategyCode); });
    return Array.from(set).sort();
  }, [performanceDataList]);

  const productTypeOptions = useMemo(() => {
    const set = new Set<string>();
    performanceDataList.forEach(item => { if (item.productType) set.add(item.productType); });
    return Array.from(set).sort();
  }, [performanceDataList]);

  const benchmarkOptions = useMemo(() => {
    const set = new Set<string>();
    performanceDataList.forEach(item => { if (item.benchmarkName) set.add(item.benchmarkName); });
    return Array.from(set).sort();
  }, [performanceDataList]);

  const hasActiveFilter = !!(
    searchTerm ||
    categoryL1Filter ||
    categoryL2Filter ||
    categoryL3Filter ||
    strategyCodeFilter ||
    productTypeFilter ||
    benchmarkFilter
  );

  const resetAllFilters = () => {
    setSearchTerm('');
    setCategoryL1Filter('');
    setCategoryL2Filter('');
    setCategoryL3Filter('');
    setStrategyCodeFilter('');
    setProductTypeFilter('');
    setBenchmarkFilter('');
  };

  // Multi-select state for Time Intervals (defaults to ALL standard intervals selected)
  const [selectedIntervals, setSelectedIntervals] = useState<Set<TimeIntervalKey>>(
    new Set(['YTD', '1M', '3M', '6M', '1Y', 'Inception'])
  );

  const toggleInterval = (key: TimeIntervalKey) => {
    setSelectedIntervals(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        if (next.size > 1) {
          next.delete(key);
        }
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const handleSelectAllIntervals = () => {
    setSelectedIntervals(new Set(['YTD', '1M', '3M', '6M', '1Y', 'Inception', 'custom']));
  };

  const handleResetIntervals = () => {
    setSelectedIntervals(new Set(['YTD', '1M', '3M', '6M', '1Y', 'Inception']));
  };

  // Date Range Filter State for Custom Interval
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-07-22');

  // Applied Query State (triggers calculations for custom interval)
  const [appliedStartDate, setAppliedStartDate] = useState('2026-01-01');
  const [appliedEndDate, setAppliedEndDate] = useState('2026-07-22');

  const handleExecuteCustomQuery = () => {
    if (!startDate || !endDate) {
      alert('请选择完整的自定义开始日期与结束日期');
      return;
    }
    setAppliedStartDate(startDate);
    setAppliedEndDate(endDate);
  };

  const calculateDays = (start: string, end: string) => {
    if (!start || !end) return 0;
    try {
      const d1 = new Date(start).getTime();
      const d2 = new Date(end).getTime();
      if (isNaN(d1) || isNaN(d2)) return 0;
      const diff = Math.max(1, Math.floor((d2 - d1) / (1000 * 3600 * 24)));
      return diff;
    } catch (e) {
      return 0;
    }
  };

  // Column Group Visibilities (Default all true)
  const [visibleGroups, setVisibleGroups] = useState<Record<string, boolean>>({
    basic: true,
    selectedInterval: true,
    return: true,
    bmReturn: true,
    excess: true,
    volatility: true,
    maxDrawdown: true,
    sharpe: true,
    calmar: true,
    assetInfo: true
  });

  // Sorting State
  const [sortField, setSortField] = useState<string>('intervalReturn');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Detail Modal State (Full Product Detail Page)
  const [selectedProductDetail, setSelectedProductDetail] = useState<SpecialAccount | null>(null);
  const [activeAccountDetail, setActiveAccountDetail] = useState<AccountPerformanceData | null>(null);

  const handleOpenProductDetail = (accountId: string) => {
    const targetAccount = accounts.find(a => a.id === accountId);
    if (targetAccount) {
      setSelectedProductDetail(targetAccount);
    }
  };

  // Active column groups (hide 'selectedInterval' unless 'custom' range is selected in multi-select)
  const activeColumnGroups = useMemo(() => {
    return COLUMN_GROUPS.filter(grp => {
      if (grp.key === 'selectedInterval') {
        return selectedIntervals.has('custom');
      }
      return true;
    });
  }, [selectedIntervals]);

  // Check if a sub-column should be visible based on selected time intervals
  const isColVisible = (col: ColumnDef) => {
    if (col.key === 'accountCode' || col.key === 'accountName') return false;
    if (col.intervalKey && !selectedIntervals.has(col.intervalKey)) return false;
    return true;
  };

  // Toggle Group Visibility
  const toggleGroup = (groupKey: string) => {
    setVisibleGroups(prev => ({ ...prev, [groupKey]: !prev[groupKey] }));
  };

  const setAllGroups = (status: boolean) => {
    const updated: Record<string, boolean> = {};
    activeColumnGroups.forEach(g => { updated[g.key] = status; });
    setVisibleGroups(updated);
  };

  // Helper to calculate interval metrics based on preset / custom date range
  const calculateIntervalPerf = (item: AccountPerformanceData, preset: string, start: string, end: string) => {
    const days = calculateDays(start, end);
    const factor = days / 365;

    if (preset === '1M') {
      return {
        intervalReturn: item.return1M,
        intervalBmReturn: item.bmReturn1M,
        intervalExcess: item.excessReturn1M,
        intervalVol: item.volatility1M,
        intervalMaxDd: item.maxDrawdown1M,
        intervalSharpe: item.sharpe1M,
        intervalCalmar: item.calmar1M,
        annualizedReturn: Number((item.return1M * 12).toFixed(2))
      };
    }
    if (preset === '3M') {
      return {
        intervalReturn: item.return3M,
        intervalBmReturn: item.bmReturn3M,
        intervalExcess: item.excessReturn3M,
        intervalVol: item.volatility3M,
        intervalMaxDd: item.maxDrawdown3M,
        intervalSharpe: item.sharpe3M,
        intervalCalmar: item.calmar3M,
        annualizedReturn: Number((item.return3M * 4).toFixed(2))
      };
    }
    if (preset === '6M') {
      return {
        intervalReturn: item.return6M,
        intervalBmReturn: item.bmReturn6M,
        intervalExcess: item.excessReturn6M,
        intervalVol: item.volatility6M,
        intervalMaxDd: item.maxDrawdown6M,
        intervalSharpe: item.sharpe6M,
        intervalCalmar: item.calmar6M,
        annualizedReturn: Number((item.return6M * 2).toFixed(2))
      };
    }
    if (preset === '1Y') {
      return {
        intervalReturn: item.return1Y,
        intervalBmReturn: item.bmReturn1Y,
        intervalExcess: item.excessReturn1Y,
        intervalVol: item.volatility1Y,
        intervalMaxDd: item.maxDrawdown1Y,
        intervalSharpe: item.sharpe1Y,
        intervalCalmar: item.calmar1Y,
        annualizedReturn: item.return1Y
      };
    }
    if (preset === 'YTD') {
      return {
        intervalReturn: item.returnYTD,
        intervalBmReturn: item.bmReturnYTD,
        intervalExcess: item.excessReturnYTD,
        intervalVol: item.volatilityYTD,
        intervalMaxDd: item.maxDrawdownYTD,
        intervalSharpe: item.sharpeYTD,
        intervalCalmar: item.calmarYTD,
        annualizedReturn: item.annualizedReturnYTD
      };
    }
    if (preset === 'Inception') {
      return {
        intervalReturn: item.returnInception,
        intervalBmReturn: item.bmReturnYTD,
        intervalExcess: Number((item.returnInception - item.bmReturnYTD).toFixed(2)),
        intervalVol: item.volatilityInception,
        intervalMaxDd: item.maxDrawdownInception,
        intervalSharpe: item.sharpeInception,
        intervalCalmar: item.calmarInception,
        annualizedReturn: Number((item.returnInception / Math.max(0.1, factor)).toFixed(2))
      };
    }

    // Custom interval
    const seed = hashSeed(item.accountCode + start + end);
    const intervalReturn = Number((item.returnInception * factor * (0.85 + seed * 0.3)).toFixed(2));
    const intervalBmReturn = Number((item.bmReturnYTD * factor * (0.9 + seed * 0.2)).toFixed(2));
    const intervalExcess = Number((intervalReturn - intervalBmReturn).toFixed(2));
    const intervalVol = Number((item.volatilityYTD * Math.sqrt(Math.max(0.08, factor))).toFixed(2));
    const intervalMaxDd = Number((item.maxDrawdownYTD * Math.min(1.2, Math.max(0.2, factor * 1.5))).toFixed(2));
    const intervalSharpe = intervalVol > 0 ? Number(((intervalReturn - 1.8 * factor) / intervalVol).toFixed(2)) : 0;
    const intervalCalmar = intervalMaxDd !== 0 ? Number((intervalReturn / Math.abs(intervalMaxDd)).toFixed(2)) : 0;
    const annualizedReturn = Number((intervalReturn / Math.max(0.01, factor)).toFixed(2));

    return {
      intervalReturn,
      intervalBmReturn,
      intervalExcess,
      intervalVol,
      intervalMaxDd,
      intervalSharpe,
      intervalCalmar,
      annualizedReturn
    };
  };

  const primaryInterval = useMemo<TimeIntervalKey>(() => {
    if (selectedIntervals.has('custom')) return 'custom';
    if (selectedIntervals.has('YTD')) return 'YTD';
    const first = Array.from(selectedIntervals)[0];
    return first || 'YTD';
  }, [selectedIntervals]);

  // Filtered & Sorted List
  const filteredList = useMemo(() => {
    return performanceDataList.map(item => {
      const intervalPerf = calculateIntervalPerf(item, primaryInterval, appliedStartDate, appliedEndDate);
      return {
        ...item,
        ...intervalPerf
      };
    }).filter(item => {
      if (searchTerm) {
        const kw = searchTerm.trim().toLowerCase();
        const matchCode = item.accountCode.toLowerCase().includes(kw);
        const matchName = item.accountName.toLowerCase().includes(kw);
        if (!matchCode && !matchName) return false;
      }
      if (categoryL1Filter && item.categoryL1 !== categoryL1Filter) return false;
      if (categoryL2Filter && item.categoryL2 !== categoryL2Filter) return false;
      if (categoryL3Filter && item.categoryL3 !== categoryL3Filter) return false;
      if (strategyCodeFilter && item.strategyCode !== strategyCodeFilter) return false;
      if (productTypeFilter && item.productType !== productTypeFilter) return false;
      if (benchmarkFilter && item.benchmarkName !== benchmarkFilter) return false;
      return true;
    }).sort((a: any, b: any) => {
      const valA = a[sortField];
      const valB = b[sortField];

      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }
      const strA = String(valA || '');
      const strB = String(valB || '');
      return sortDirection === 'asc' ? strA.localeCompare(strB, 'zh-CN') : strB.localeCompare(strA, 'zh-CN');
    });
  }, [performanceDataList, searchTerm, categoryL1Filter, categoryL2Filter, categoryL3Filter, strategyCodeFilter, productTypeFilter, benchmarkFilter, sortField, sortDirection, primaryInterval, appliedStartDate, appliedEndDate]);

  const presetNames: Record<string, string> = {
    YTD: '今年以来',
    '1M': '近1月',
    '3M': '近3月',
    '6M': '近6月',
    '1Y': '近1年',
    Inception: '成立以来',
    custom: '自定义区间'
  };

  const currentPeriodText = primaryInterval === 'custom'
    ? `自定义区间 (${appliedStartDate} ~ ${appliedEndDate})`
    : `${presetNames[primaryInterval] || '所选区间'}`;

  // Summary Metrics linked to active date range
  const summaryStats = useMemo(() => {
    if (filteredList.length === 0) return { avgReturn: 0, avgExcess: 0, avgSharpe: 0, totalNav: 0 };
    const totalReturn = filteredList.reduce((sum, item: any) => sum + item.intervalReturn, 0);
    const totalExcess = filteredList.reduce((sum, item: any) => sum + item.intervalExcess, 0);
    const totalSharpe = filteredList.reduce((sum, item: any) => sum + item.intervalSharpe, 0);
    const totalNav = filteredList.reduce((sum, item) => sum + item.navAmount, 0);

    return {
      avgReturn: totalReturn / filteredList.length,
      avgExcess: totalExcess / filteredList.length,
      avgSharpe: totalSharpe / filteredList.length,
      totalNav
    };
  }, [filteredList]);

  // Handle Sort
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // Export 54 Fields to Excel
  const handleExportExcel = () => {
    const exportData = filteredList.map((item: any) => ({
      // 所选区间
      '分析时间区间': currentPeriodText,
      '区间收益率(%)': item.intervalReturn,
      '基准区间收益(%)': item.intervalBmReturn,
      '区间超额收益(%)': item.intervalExcess,
      '区间年化收益(%)': item.annualizedReturn,
      '区间波动率(%)': item.intervalVol,
      '区间最大回撤(%)': item.intervalMaxDd,
      '区间夏普比率': item.intervalSharpe,

      // 基本信息 (8)
      '专户代码': item.accountCode,
      '专户名称': item.accountName,
      '一级分类': item.categoryL1,
      '二级分类': item.categoryL2,
      '三级分类': item.categoryL3,
      '标签代码': item.tagCode,
      '产品类型': item.productType,
      '业绩比较基准': item.benchmarkName,
      '专户管理人': item.managerName,
      '批复额度(亿)': item.approvalQuota,
      '批复编号': item.approvalNumber,

      // 收益率(%) (7)
      '近1月收益率(%)': item.return1M,
      '近3月收益率(%)': item.return3M,
      '近6月收益率(%)': item.return6M,
      '近1年收益率(%)': item.return1Y,
      '今年以来收益率(%)': item.returnYTD,
      '成立以来收益率(%)': item.returnInception,
      '年化收益率(今年以来)(%)': item.annualizedReturnYTD,

      // 基准收益率(%) (5)
      '基准近1月收益率(%)': item.bmReturn1M,
      '基准近3月收益率(%)': item.bmReturn3M,
      '基准近6月收益率(%)': item.bmReturn6M,
      '基准近1年收益率(%)': item.bmReturn1Y,
      '基准今年以来收益率(%)': item.bmReturnYTD,

      // 超额收益(%) (5)
      '近1月超额收益(%)': item.excessReturn1M,
      '近3月超额收益(%)': item.excessReturn3M,
      '近6月超额收益(%)': item.excessReturn6M,
      '近1年超额收益(%)': item.excessReturn1Y,
      '今年以来超额收益(%)': item.excessReturnYTD,

      // 资产信息 (5)
      '资产净值(亿)': item.navAmount,
      '单位净值': item.unitNav,
      '运作开始日': item.startDate,
      '到期日期': item.endDate,
      '最新净值日': item.navDate
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '专户业绩分析明细');
    XLSX.writeFile(workbook, `专户业绩分析全量数据表_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Helper renderer for numeric cells
  const renderCellContent = (colKey: string, val: any, isReturn = false) => {
    const isReturnKey = isReturn || [
      'intervalReturn', 'intervalBmReturn', 'intervalExcess', 'annualizedReturn'
    ].includes(colKey);

    if (typeof val === 'number') {
      if (isReturnKey) {
        const isPos = val > 0;
        const isNeg = val < 0;
        return (
          <span className={`font-mono font-semibold ${isPos ? 'text-rose-600' : isNeg ? 'text-emerald-600' : 'text-gray-600'}`}>
            {isPos ? `+${val.toFixed(2)}` : val.toFixed(2)}%
          </span>
        );
      }
      return <span className="font-mono text-gray-800">{val.toFixed(2)}</span>;
    }
    return <span className="truncate">{val || '-'}</span>;
  };

  // If a product is selected, render the Full Product Detail View as a page
  if (selectedProductDetail) {
    return (
      <ProductDetailView
        account={selectedProductDetail}
        onBack={() => setSelectedProductDetail(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Control Panel: Filters & Column Group Toggles */}
      <div className="bg-white rounded-2xl p-5 shadow-xs border border-purple-100 space-y-4">
        {/* Search & Select Filters */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-3 border-b border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-x-6 gap-y-3 flex-1 items-center">
            {/* 1. 专户名称 */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-700 shrink-0 font-normal">专户名称:</label>
              <input
                type="text"
                placeholder="请输入专户名称/代码"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-md border border-sky-200/80 bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-amber-500 shadow-2xs"
              />
            </div>

            {/* 2. 一级分类 */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-700 shrink-0 font-normal">一级分类:</label>
              <select
                value={categoryL1Filter}
                onChange={e => {
                  setCategoryL1Filter(e.target.value);
                  setCategoryL2Filter('');
                  setCategoryL3Filter('');
                }}
                className="w-full px-3 py-1.5 text-xs rounded-md border border-sky-200/80 bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-amber-500 shadow-2xs cursor-pointer"
              >
                <option value="">不限</option>
                {categoryL1Options.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* 3. 二级分类 */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-700 shrink-0 font-normal">二级分类:</label>
              <select
                value={categoryL2Filter}
                onChange={e => {
                  setCategoryL2Filter(e.target.value);
                  setCategoryL3Filter('');
                }}
                className="w-full px-3 py-1.5 text-xs rounded-md border border-sky-200/80 bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-amber-500 shadow-2xs cursor-pointer"
              >
                <option value="">不限</option>
                {categoryL2Options.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* 4. 三级分类 */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-700 shrink-0 font-normal">三级分类:</label>
              <select
                value={categoryL3Filter}
                onChange={e => setCategoryL3Filter(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-md border border-sky-200/80 bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-amber-500 shadow-2xs cursor-pointer"
              >
                <option value="">不限</option>
                {categoryL3Options.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* 5. 策略代码 */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-700 shrink-0 font-normal">策略代码:</label>
              <select
                value={strategyCodeFilter}
                onChange={e => setStrategyCodeFilter(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-md border border-sky-200/80 bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-amber-500 shadow-2xs cursor-pointer"
              >
                <option value="">不限</option>
                {strategyCodeOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* 6. 产品类型 */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-700 shrink-0 font-normal">产品类型:</label>
              <select
                value={productTypeFilter}
                onChange={e => setProductTypeFilter(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-md border border-sky-200/80 bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-amber-500 shadow-2xs cursor-pointer"
              >
                <option value="">不限</option>
                {productTypeOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* 7. 业绩基准 */}
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-700 shrink-0 font-normal">业绩基准:</label>
              <select
                value={benchmarkFilter}
                onChange={e => setBenchmarkFilter(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-md border border-sky-200/80 bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-amber-500 shadow-2xs cursor-pointer truncate"
              >
                <option value="">不限</option>
                {benchmarkOptions.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            {/* 8. 查询按钮 & 导出按钮 */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-1.5 rounded-md text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
              >
                查询
              </button>

              {hasActiveFilter && (
                <button
                  onClick={resetAllFilters}
                  className="text-xs text-amber-700 hover:underline px-1 py-1 font-medium cursor-pointer"
                >
                  重置
                </button>
              )}

              <button
                onClick={handleExportExcel}
                className="flex items-center space-x-1.5 bg-purple-700 hover:bg-purple-800 text-white px-3 py-1.5 rounded-md text-xs font-semibold shadow-2xs transition-all cursor-pointer ml-auto"
              >
                <Download className="w-3.5 h-3.5" />
                <span>导出数据</span>
              </button>
            </div>
          </div>
        </div>

        {/* Time Range Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 pb-1 border-b border-gray-100">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center space-x-1.5 text-purple-900 font-bold shrink-0">
              <Calendar className="w-3.5 h-3.5 text-purple-600" />
              <span>分析时间区间:</span>
            </div>
            
            {/* Multi-Select Interval Pills */}
            <div className="flex flex-wrap items-center space-x-1 bg-gray-100/80 p-0.5 rounded-xl border border-gray-200">
              {ALL_TIME_INTERVALS.map(item => {
                const isSelected = selectedIntervals.has(item.key);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleInterval(item.key)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer flex items-center space-x-1 ${
                      isSelected
                        ? 'bg-purple-700 text-white shadow-2xs'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 text-white shrink-0" />}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Quick Action Controls */}
            <div className="flex items-center space-x-1 text-[11px]">
              <button
                type="button"
                onClick={handleSelectAllIntervals}
                className="text-purple-700 hover:underline px-1 py-0.5 font-medium cursor-pointer"
              >
                全选
              </button>
              <span className="text-gray-300">|</span>
              <button
                type="button"
                onClick={handleResetIntervals}
                className="text-gray-500 hover:underline px-1 py-0.5 cursor-pointer"
              >
                重置
              </button>
            </div>

            {/* Custom Date Pickers & Query Button - Only shown when custom range is checked */}
            {selectedIntervals.has('custom') && (
              <div className="flex items-center space-x-1.5 ml-1 animate-in fade-in duration-150">
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleExecuteCustomQuery(); }}
                  className="px-2.5 py-1 text-xs rounded-xl border border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white text-gray-800 font-mono shadow-2xs"
                />
                <span className="text-gray-400 font-bold text-xs">至</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleExecuteCustomQuery(); }}
                  className="px-2.5 py-1 text-xs rounded-xl border border-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white text-gray-800 font-mono shadow-2xs"
                />
                <button
                  type="button"
                  onClick={handleExecuteCustomQuery}
                  className="px-3 py-1 bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white text-xs font-semibold rounded-xl transition-all shadow-xs flex items-center space-x-1 cursor-pointer"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>查询</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Column Group Toggle Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {activeColumnGroups.map(grp => {
            const isVisible = visibleGroups[grp.key];
            return (
              <button
                key={grp.key}
                onClick={() => toggleGroup(grp.key)}
                className={`flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all border ${
                  isVisible
                    ? `${grp.colorBg} ${grp.colorText} ${grp.borderColor} shadow-2xs`
                    : 'bg-gray-50 text-gray-400 border-gray-200 opacity-60 hover:opacity-100'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${isVisible ? 'bg-purple-600' : 'bg-gray-300'}`} />
                <span>{grp.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 54-Field Data Table Container */}
      <div className="bg-white rounded-2xl shadow-xs border border-purple-100 overflow-hidden">
        <div className="overflow-x-auto max-h-[600px]">
          <table className="w-full text-left text-xs border-collapse">
            {/* Multi-Level Header */}
            <thead className="bg-gray-50 sticky top-0 z-10 shadow-xs">
              {/* Top Group Row */}
              <tr className="border-b border-gray-200 text-[11px] font-bold">
                {/* Sticky Left Fixed Header */}
                <th className="p-3 sticky left-0 bg-purple-100 text-purple-950 z-20 shadow-r border-r border-purple-200 min-w-[100px]">
                  专户代码
                </th>
                <th className="p-3 sticky left-[100px] bg-purple-100 text-purple-950 z-20 shadow-r border-r border-purple-200 min-w-[160px]">
                  专户名称
                </th>

                {/* Dynamic Groups */}
                {activeColumnGroups.filter(g => visibleGroups[g.key]).map(grp => {
                  const cols = grp.cols.filter(c => isColVisible(c));
                  if (cols.length === 0) return null;

                  return (
                    <th
                      key={grp.key}
                      colSpan={cols.length}
                      className={`p-2 text-center border-r border-b ${grp.colorBg} ${grp.colorText} ${grp.borderColor}`}
                    >
                      {grp.title}
                    </th>
                  );
                })}
                <th className="p-3 text-center bg-gray-100 text-gray-700 min-w-[120px]">
                  操作
                </th>
              </tr>

              {/* Sub-Column Row */}
              <tr className="border-b border-gray-200 text-[11px] text-gray-600">
                {/* Sticky Columns sub-row spacers */}
                <th
                  className="p-2.5 sticky left-0 bg-purple-50 text-purple-950 z-20 shadow-r border-r border-purple-200"
                >
                  <span>专户代码</span>
                </th>
                <th
                  className="p-2.5 sticky left-[100px] bg-purple-50 text-purple-950 z-20 shadow-r border-r border-purple-200"
                >
                  <span>专户名称</span>
                </th>

                {/* Individual Columns */}
                {activeColumnGroups.filter(g => visibleGroups[g.key]).map(grp => {
                  return grp.cols
                    .filter(col => isColVisible(col))
                    .map(col => {
                      const isSorted = sortField === col.key;
                      return (
                        <th
                          key={col.key}
                          onClick={() => handleSort(col.key)}
                          className="p-2.5 font-semibold text-gray-700 border-r border-gray-200 whitespace-nowrap cursor-pointer hover:bg-purple-50/60 transition-colors"
                        >
                          <div className="flex items-center justify-between space-x-1">
                            <span>{col.label}</span>
                            {isSorted ? (
                              sortDirection === 'asc' ? (
                                <ArrowUp className="w-3 h-3 text-purple-600" />
                              ) : (
                                <ArrowDown className="w-3 h-3 text-purple-600" />
                              )
                            ) : (
                              <ArrowUpDown className="w-3 h-3 text-gray-300 opacity-60 hover:opacity-100" />
                            )}
                          </div>
                        </th>
                      );
                    });
                })}

                <th className="p-2.5 text-center font-semibold text-gray-700">操作</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-gray-100 bg-white">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={60} className="p-12 text-center text-gray-400">
                    未找到匹配的专户业绩数据
                  </td>
                </tr>
              ) : (
                filteredList.map((item, idx) => (
                  <tr
                    key={item.id}
                    className={`hover:bg-purple-50/40 transition-colors ${idx % 2 === 1 ? 'bg-slate-50/40' : ''}`}
                  >
                    {/* Sticky Left Cells */}
                    <td className="p-2.5 font-mono font-bold sticky left-0 bg-white z-10 shadow-r border-r border-purple-100 whitespace-nowrap">
                      <button
                        onClick={() => handleOpenProductDetail(item.id)}
                        className="text-purple-800 hover:text-purple-900 hover:underline flex items-center space-x-1 font-mono group"
                        title="点击进入产品详情页面"
                      >
                        <span>{item.accountCode}</span>
                        <ExternalLink className="w-3 h-3 text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    </td>
                    <td className="p-2.5 font-semibold text-gray-900 sticky left-[100px] bg-white z-10 shadow-r border-r border-purple-100 truncate max-w-[160px]">
                      <button
                        onClick={() => handleOpenProductDetail(item.id)}
                        className="text-left hover:text-purple-700 hover:underline transition-colors block truncate w-full"
                        title={`点击进入【${item.accountName}】产品详情页面`}
                      >
                        {item.accountName}
                      </button>
                    </td>

                    {/* Dynamic Columns */}
                    {activeColumnGroups.filter(g => visibleGroups[g.key]).map(grp => {
                      const isReturnGroup = grp.key === 'return' || grp.key === 'bmReturn' || grp.key === 'excess';

                      return grp.cols
                        .filter(col => isColVisible(col))
                        .map(col => {
                          const val = item[col.key];
                          return (
                            <td key={col.key} className="p-2.5 border-r border-gray-100 whitespace-nowrap text-right font-mono">
                              {renderCellContent(col.key, val, isReturnGroup)}
                            </td>
                          );
                        });
                    })}

                    <td className="p-2.5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => handleOpenProductDetail(item.id)}
                          className="p-1 text-purple-600 hover:text-purple-900 hover:bg-purple-100 rounded-lg transition-all"
                          title="点击进入专户产品详情页面"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          className="p-1 text-amber-600 hover:text-amber-900 hover:bg-amber-100 rounded-lg transition-all"
                          title="查看批复信息"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DETAILED 54-METRIC MODAL CARD */}
      {activeAccountDetail && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-purple-100 p-6 space-y-6 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-gray-100 pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-purple-100 text-purple-800 border border-purple-200">
                    {activeAccountDetail.accountCode}
                  </span>
                  <h3 className="text-lg font-bold text-gray-900">{activeAccountDetail.accountName}</h3>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {activeAccountDetail.categoryL1} / {activeAccountDetail.categoryL2} / {activeAccountDetail.categoryL3} | 基准: {activeAccountDetail.benchmarkName}
                </p>
              </div>

              <button
                onClick={() => setActiveAccountDetail(null)}
                className="p-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal 54 Fields Grid Sections */}
            <div className="space-y-6">
              {activeColumnGroups.map(grp => (
                <div key={grp.key} className="p-4 rounded-xl border border-purple-100 bg-purple-50/20 space-y-3">
                  <h4 className={`text-xs font-bold px-2.5 py-1 rounded-md inline-block ${grp.colorBg} ${grp.colorText} border ${grp.borderColor}`}>
                    {grp.title}
                  </h4>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {grp.cols.map(col => {
                      const val = activeAccountDetail[col.key];
                      const isReturn = grp.key === 'return' || grp.key === 'bmReturn' || grp.key === 'excess';

                      return (
                        <div key={col.key} className="bg-white p-3 rounded-lg border border-gray-100 shadow-2xs">
                          <div className="text-[10px] text-gray-500 font-medium truncate">{col.label}</div>
                          <div className="text-sm font-bold mt-1 font-mono">
                            {renderCellContent(col.key, val, isReturn)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setActiveAccountDetail(null)}
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
              >
                关闭全景面板
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
