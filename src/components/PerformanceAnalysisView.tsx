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
  Clock
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface PerformanceAnalysisViewProps {
  accounts: SpecialAccount[];
}

// 10 Column Groups Definition
interface ColumnGroupDef {
  key: string;
  title: string;
  colorBg: string;
  colorText: string;
  borderColor: string;
  cols: { key: string; label: string; unit?: string }[];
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
    ]
  },
  {
    key: 'selectedInterval',
    title: '所选区间绩效',
    colorBg: 'bg-rose-50',
    colorText: 'text-rose-900',
    borderColor: 'border-rose-200',
    cols: [
      { key: 'intervalReturn', label: '区间收益率', unit: '%' },
      { key: 'intervalBmReturn', label: '基准区间收益', unit: '%' },
      { key: 'intervalExcess', label: '区间超额收益', unit: '%' },
      { key: 'annualizedReturn', label: '区间年化收益', unit: '%' },
      { key: 'intervalVol', label: '区间波动率', unit: '%' },
      { key: 'intervalMaxDd', label: '区间最大回撤', unit: '%' },
      { key: 'intervalSharpe', label: '区间夏普比率' },
    ]
  },
  {
    key: 'return',
    title: '收益率(%)',
    colorBg: 'bg-rose-50',
    colorText: 'text-rose-900',
    borderColor: 'border-rose-200',
    cols: [
      { key: 'return1M', label: '近1月收益率', unit: '%' },
      { key: 'return3M', label: '近3月收益率', unit: '%' },
      { key: 'return6M', label: '近6月收益率', unit: '%' },
      { key: 'return1Y', label: '近1年收益率', unit: '%' },
      { key: 'returnYTD', label: '今年以来收益率', unit: '%' },
      { key: 'returnInception', label: '成立以来收益率', unit: '%' },
      { key: 'annualizedReturnYTD', label: '年化收益率(今年以来)', unit: '%' },
    ]
  },
  {
    key: 'bmReturn',
    title: '基准收益率(%)',
    colorBg: 'bg-indigo-50',
    colorText: 'text-indigo-900',
    borderColor: 'border-indigo-200',
    cols: [
      { key: 'bmReturn1M', label: '基准近1月收益率', unit: '%' },
      { key: 'bmReturn3M', label: '基准近3月收益率', unit: '%' },
      { key: 'bmReturn6M', label: '基准近6月收益率', unit: '%' },
      { key: 'bmReturn1Y', label: '基准近1年收益率', unit: '%' },
      { key: 'bmReturnYTD', label: '基准今年以来收益率', unit: '%' },
    ]
  },
  {
    key: 'excess',
    title: '超额收益(%)',
    colorBg: 'bg-blue-50',
    colorText: 'text-blue-900',
    borderColor: 'border-blue-200',
    cols: [
      { key: 'excessReturn1M', label: '近1月超额收益', unit: '%' },
      { key: 'excessReturn3M', label: '近3月超额收益', unit: '%' },
      { key: 'excessReturn6M', label: '近6月超额收益', unit: '%' },
      { key: 'excessReturn1Y', label: '近1年超额收益', unit: '%' },
      { key: 'excessReturnYTD', label: '今年以来超额收益', unit: '%' },
    ]
  },
  {
    key: 'volatility',
    title: '波动率(%)',
    colorBg: 'bg-amber-50',
    colorText: 'text-amber-900',
    borderColor: 'border-amber-200',
    cols: [
      { key: 'volatility1M', label: '近1月波动率', unit: '%' },
      { key: 'volatility3M', label: '近3月波动率', unit: '%' },
      { key: 'volatility6M', label: '近6月波动率', unit: '%' },
      { key: 'volatility1Y', label: '近1年波动率', unit: '%' },
      { key: 'volatilityYTD', label: '今年以来波动率', unit: '%' },
      { key: 'volatilityInception', label: '成立以来波动率', unit: '%' },
    ]
  },
  {
    key: 'maxDrawdown',
    title: '最大回撤(%)',
    colorBg: 'bg-rose-50',
    colorText: 'text-rose-900',
    borderColor: 'border-rose-200',
    cols: [
      { key: 'maxDrawdown1M', label: '近1月最大回撤', unit: '%' },
      { key: 'maxDrawdown3M', label: '近3月最大回撤', unit: '%' },
      { key: 'maxDrawdown6M', label: '近6月最大回撤', unit: '%' },
      { key: 'maxDrawdown1Y', label: '近1年最大回撤', unit: '%' },
      { key: 'maxDrawdownYTD', label: '今年以来最大回撤', unit: '%' },
      { key: 'maxDrawdownInception', label: '成立以来最大回撤', unit: '%' },
    ]
  },
  {
    key: 'sharpe',
    title: '夏普比率',
    colorBg: 'bg-teal-50',
    colorText: 'text-teal-900',
    borderColor: 'border-teal-200',
    cols: [
      { key: 'sharpe1M', label: '近1月夏普比率' },
      { key: 'sharpe3M', label: '近3月夏普比率' },
      { key: 'sharpe6M', label: '近6月夏普比率' },
      { key: 'sharpe1Y', label: '近1年夏普比率' },
      { key: 'sharpeYTD', label: '今年以来夏普比率' },
      { key: 'sharpeInception', label: '成立以来夏普比率' },
    ]
  },
  {
    key: 'calmar',
    title: '卡玛比率',
    colorBg: 'bg-violet-50',
    colorText: 'text-violet-900',
    borderColor: 'border-violet-200',
    cols: [
      { key: 'calmar1M', label: '近1月卡玛比率' },
      { key: 'calmar3M', label: '近3月卡玛比率' },
      { key: 'calmar6M', label: '近6月卡玛比率' },
      { key: 'calmar1Y', label: '近1年卡玛比率' },
      { key: 'calmarYTD', label: '今年以来卡玛比率' },
      { key: 'calmarInception', label: '成立以来卡玛比率' },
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
  }
];

export const PerformanceAnalysisView: React.FC<PerformanceAnalysisViewProps> = ({ accounts }) => {
  // Generate performance list for all accounts
  const performanceDataList: AccountPerformanceData[] = useMemo(() => {
    return accounts.map(acc => generatePerformanceData(acc));
  }, [accounts]);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryL1Filter, setCategoryL1Filter] = useState('');
  const [productTypeFilter, setProductTypeFilter] = useState('');

  // Date Range Filter State
  const [datePreset, setDatePreset] = useState<'YTD' | '1M' | '3M' | '6M' | '1Y' | 'Inception' | 'custom'>('YTD');
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-07-22');

  // Applied Query State (triggers calculations for table & cards)
  const [appliedPreset, setAppliedPreset] = useState<'YTD' | '1M' | '3M' | '6M' | '1Y' | 'Inception' | 'custom'>('YTD');
  const [appliedStartDate, setAppliedStartDate] = useState('2026-01-01');
  const [appliedEndDate, setAppliedEndDate] = useState('2026-07-22');

  const handleSelectPreset = (preset: 'YTD' | '1M' | '3M' | '6M' | '1Y' | 'Inception') => {
    setDatePreset(preset);
    const end = '2026-07-22';
    let start = '2026-01-01';
    if (preset === '1M') start = '2026-06-22';
    else if (preset === '3M') start = '2026-04-22';
    else if (preset === '6M') start = '2026-01-22';
    else if (preset === '1Y') start = '2025-07-22';
    else if (preset === 'Inception') start = '2024-01-01';

    setStartDate(start);
    setEndDate(end);

    setAppliedPreset(preset);
    setAppliedStartDate(start);
    setAppliedEndDate(end);
  };

  const handleSelectCustomPreset = () => {
    setDatePreset('custom');
    setStartDate('');
    setEndDate('');
  };

  const handleExecuteCustomQuery = () => {
    if (!startDate || !endDate) {
      alert('请选择完整的自定义开始日期与结束日期');
      return;
    }
    setAppliedPreset('custom');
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

  // Active column groups (hide 'selectedInterval' unless 'custom' range is selected & applied)
  const activeColumnGroups = useMemo(() => {
    return COLUMN_GROUPS.filter(grp => {
      if (grp.key === 'selectedInterval') {
        return appliedPreset === 'custom';
      }
      return true;
    });
  }, [appliedPreset]);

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

  // Filtered & Sorted List
  const filteredList = useMemo(() => {
    return performanceDataList.map(item => {
      const intervalPerf = calculateIntervalPerf(item, appliedPreset, appliedStartDate, appliedEndDate);
      return {
        ...item,
        ...intervalPerf
      };
    }).filter(item => {
      if (searchTerm) {
        const kw = searchTerm.trim().toLowerCase();
        const matchCode = item.accountCode.toLowerCase().includes(kw);
        const matchName = item.accountName.toLowerCase().includes(kw);
        const matchL1 = item.categoryL1.toLowerCase().includes(kw);
        const matchBm = item.benchmarkName.toLowerCase().includes(kw);
        if (!matchCode && !matchName && !matchL1 && !matchBm) return false;
      }
      if (categoryL1Filter && item.categoryL1 !== categoryL1Filter) return false;
      if (productTypeFilter && item.productType !== productTypeFilter) return false;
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
  }, [performanceDataList, searchTerm, categoryL1Filter, productTypeFilter, sortField, sortDirection, appliedPreset, appliedStartDate, appliedEndDate]);

  const presetNames: Record<string, string> = {
    YTD: '今年以来',
    '1M': '近1月',
    '3M': '近3月',
    '6M': '近6月',
    '1Y': '近1年',
    Inception: '成立以来',
    custom: '自定义区间'
  };

  const currentPeriodText = appliedPreset === 'custom'
    ? `自定义区间 (${appliedStartDate} ~ ${appliedEndDate})`
    : `${presetNames[appliedPreset] || '所选区间'} (${appliedStartDate} ~ ${appliedEndDate})`;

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
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 pb-3 border-b border-gray-100">
          <div className="flex flex-wrap items-center gap-2.5 flex-1">
            <div className="relative min-w-[220px] flex-1 sm:flex-none">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="搜索专户代码、名称或基准..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50/50"
              />
            </div>

            <select
              value={categoryL1Filter}
              onChange={e => setCategoryL1Filter(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50/50 text-gray-700"
            >
              <option value="">全部一级分类</option>
              <option value="固定收益类">固定收益类</option>
              <option value="固收增强类">固收增强类</option>
              <option value="权益类">权益类</option>
              <option value="混合类">混合类</option>
              <option value="现金管理类">现金管理类</option>
            </select>

            <select
              value={productTypeFilter}
              onChange={e => setProductTypeFilter(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50/50 text-gray-700"
            >
              <option value="">全部产品类型 (委内/委外)</option>
              <option value="委内">委内</option>
              <option value="委外">委外</option>
            </select>

            {(searchTerm || categoryL1Filter || productTypeFilter) && (
              <button
                onClick={() => { setSearchTerm(''); setCategoryL1Filter(''); setProductTypeFilter(''); }}
                className="text-xs text-purple-700 hover:underline px-2 py-1"
              >
                清空筛选
              </button>
            )}
          </div>

          {/* Preset Buttons & Export */}
          <div className="flex flex-wrap items-center space-x-2 shrink-0 text-xs">
            <button
              onClick={handleExportExcel}
              className="flex items-center space-x-1.5 bg-purple-700 hover:bg-purple-800 text-white px-3 py-1.5 rounded-xl text-xs font-semibold shadow-xs transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出数据</span>
            </button>
          </div>
        </div>

        {/* Time Range Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 pb-1 border-b border-gray-100">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center space-x-1.5 text-purple-900 font-bold shrink-0">
              <Calendar className="w-3.5 h-3.5 text-purple-600" />
              <span>分析时间区间:</span>
            </div>
            
            {/* Presets */}
            <div className="flex flex-wrap items-center space-x-1 bg-gray-100/80 p-0.5 rounded-xl border border-gray-200">
              <button
                type="button"
                onClick={() => handleSelectPreset('YTD')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  datePreset === 'YTD' ? 'bg-purple-700 text-white shadow-2xs' : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                }`}
              >
                今年以来
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset('1M')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  datePreset === '1M' ? 'bg-purple-700 text-white shadow-2xs' : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                }`}
              >
                近1月
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset('3M')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  datePreset === '3M' ? 'bg-purple-700 text-white shadow-2xs' : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                }`}
              >
                近3月
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset('6M')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  datePreset === '6M' ? 'bg-purple-700 text-white shadow-2xs' : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                }`}
              >
                近6月
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset('1Y')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  datePreset === '1Y' ? 'bg-purple-700 text-white shadow-2xs' : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                }`}
              >
                近1年
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreset('Inception')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                  datePreset === 'Inception' ? 'bg-purple-700 text-white shadow-2xs' : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                }`}
              >
                成立以来
              </button>
              <button
                type="button"
                onClick={handleSelectCustomPreset}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  datePreset === 'custom' ? 'bg-purple-700 text-white shadow-2xs' : 'text-gray-600 hover:text-gray-900 hover:bg-white'
                }`}
              >
                自定义区间
              </button>
            </div>

            {/* Custom Date Pickers & Query Button - Only shown when custom range is selected */}
            {datePreset === 'custom' && (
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

          {/* Active Date Tag Indicator */}
          <div className="flex items-center space-x-2 text-xs text-purple-900 bg-purple-50 px-3 py-1.5 rounded-xl border border-purple-200 shrink-0 shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-purple-600" />
            <span className="font-mono font-bold">
              {appliedStartDate} ~ {appliedEndDate} ({calculateDays(appliedStartDate, appliedEndDate)}天)
            </span>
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
                  // Skip accountCode and accountName if basic group visible (since they are sticky on left)
                  const cols = grp.cols.filter(c => c.key !== 'accountCode' && c.key !== 'accountName');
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
                <th className="p-3 text-center bg-gray-100 text-gray-700 min-w-[70px]">
                  操作
                </th>
              </tr>

              {/* Sub-Column Row */}
              <tr className="border-b border-gray-200 text-[11px] text-gray-600">
                {/* Sticky Columns sub-row spacers */}
                <th
                  onClick={() => handleSort('accountCode')}
                  className="p-2.5 sticky left-0 bg-purple-50 text-purple-950 z-20 shadow-r border-r border-purple-200 cursor-pointer hover:bg-purple-100"
                >
                  <div className="flex items-center justify-between">
                    <span>专户代码</span>
                    <ArrowUpDown className="w-3 h-3 text-purple-400" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('accountName')}
                  className="p-2.5 sticky left-[100px] bg-purple-50 text-purple-950 z-20 shadow-r border-r border-purple-200 cursor-pointer hover:bg-purple-100"
                >
                  <div className="flex items-center justify-between">
                    <span>专户名称</span>
                    <ArrowUpDown className="w-3 h-3 text-purple-400" />
                  </div>
                </th>

                {/* Individual Columns */}
                {activeColumnGroups.filter(g => visibleGroups[g.key]).map(grp => {
                  return grp.cols
                    .filter(col => col.key !== 'accountCode' && col.key !== 'accountName')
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

                <th className="p-2.5 text-center font-semibold text-gray-700">明细</th>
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
                        .filter(col => col.key !== 'accountCode' && col.key !== 'accountName')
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
                      <button
                        onClick={() => handleOpenProductDetail(item.id)}
                        className="p-1 text-purple-600 hover:text-purple-900 hover:bg-purple-100 rounded-lg transition-all"
                        title="点击进入专户产品详情页面"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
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
