import React, { useState, useMemo } from 'react';
import { SpecialAccount } from '../types';
import { generatePerformanceData } from '../utils/performanceData';
import { 
  Layers, 
  Search, 
  Calendar, 
  Download, 
  ChevronRight, 
  ChevronDown, 
  TrendingUp, 
  Building2, 
  PieChart, 
  BarChart3, 
  Filter, 
  SlidersHorizontal,
  RefreshCw,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Check,
  Building,
  Briefcase
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface CategoryPerformanceViewProps {
  accounts: SpecialAccount[];
}

type DrillLevel = 'L1' | 'L2' | 'L3' | 'Tree';
type ProductPerspective = 'all' | 'inhouse' | 'outsourced' | 'compare';
type DatePeriodPreset = '1M' | '3M' | '6M' | '1Y' | 'YTD' | 'Inception' | 'Custom';

interface AggregatedCategoryMetrics {
  categoryKey: string;
  categoryName: string;
  level: 'L1' | 'L2' | 'L3';
  parentCategory?: string;
  accountCount: number;
  totalAum: number;
  aumShare: number;
  
  // Recalculated metrics for selected period/range
  returnRate: number;
  benchmarkReturn: number;
  excessReturn: number;
  annualizedReturn: number;
  volatility: number;
  maxDrawdown: number;
  sharpe: number;
  calmar: number;
  positiveRatio: number; // % of accounts with positive return

  // Inhouse vs Outsourced Breakdown
  inhouseCount: number;
  inhouseAum: number;
  inhouseReturn: number;
  inhouseVol: number;
  
  outsourcedCount: number;
  outsourcedAum: number;
  outsourcedReturn: number;
  outsourcedVol: number;

  accountsList: SpecialAccount[];
}

export const CategoryPerformanceView: React.FC<CategoryPerformanceViewProps> = ({ accounts }) => {
  // View States
  const [drillLevel, setDrillLevel] = useState<DrillLevel>('L1');
  const [productPerspective, setProductPerspective] = useState<ProductPerspective>('all');
  const [periodPreset, setPeriodPreset] = useState<DatePeriodPreset>('YTD');
  
  // Custom Date Range
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-07-22');
  const [isRecalculating, setIsRecalculating] = useState(false);

  // Search & Filters
  const [searchKw, setSearchKw] = useState('');
  const [expandedKeys, setExpandedKeys] = useState<Record<string, boolean>>({});

  // Sorting
  const [sortField, setSortField] = useState<keyof AggregatedCategoryMetrics>('totalAum');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Toggle tree expansion
  const toggleExpand = (key: string) => {
    setExpandedKeys(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const expandAll = () => {
    const all: Record<string, boolean> = {};
    accounts.forEach(a => {
      all[a.categoryL1] = true;
      all[`${a.categoryL1}-${a.categoryL2}`] = true;
    });
    setExpandedKeys(all);
  };

  const collapseAll = () => {
    setExpandedKeys({});
  };

  // Helper date-based multiplier for simulated custom range recalculation
  const dateRangeMultiplier = useMemo(() => {
    if (periodPreset !== 'Custom') return 1.0;
    try {
      const s = new Date(startDate).getTime();
      const e = new Date(endDate).getTime();
      const days = Math.max(1, Math.round((e - s) / (1000 * 3600 * 24)));
      return days / 200; // normalize around ~200 days year-to-date baseline
    } catch {
      return 1.0;
    }
  }, [startDate, endDate, periodPreset]);

  // Recalculate Category Metrics Engine
  const categoryAggregates = useMemo(() => {
    // First map all accounts to their performance dataset
    const perfList = accounts.map(acc => {
      const perf = generatePerformanceData(acc);
      // Select metrics according to period preset
      let r = perf.returnYTD;
      let bm = perf.bmReturnYTD;
      let vol = perf.volatilityYTD;
      let dd = perf.maxDrawdownYTD;
      let sh = perf.sharpeYTD;
      let cal = perf.calmarYTD;

      if (periodPreset === '1M') {
        r = perf.return1M; bm = perf.bmReturn1M; vol = perf.volatility1M; dd = perf.maxDrawdown1M; sh = perf.sharpe1M; cal = perf.calmar1M;
      } else if (periodPreset === '3M') {
        r = perf.return3M; bm = perf.bmReturn3M; vol = perf.volatility3M; dd = perf.maxDrawdown3M; sh = perf.sharpe3M; cal = perf.calmar3M;
      } else if (periodPreset === '6M') {
        r = perf.return6M; bm = perf.bmReturn6M; vol = perf.volatility6M; dd = perf.maxDrawdown6M; sh = perf.sharpe6M; cal = perf.calmar6M;
      } else if (periodPreset === '1Y') {
        r = perf.return1Y; bm = perf.bmReturn1Y; vol = perf.volatility1Y; dd = perf.maxDrawdown1Y; sh = perf.sharpe1Y; cal = perf.calmar1Y;
      } else if (periodPreset === 'Inception') {
        r = perf.returnInception; bm = perf.bmReturn1Y * 1.5; vol = perf.volatilityInception; dd = perf.maxDrawdownInception; sh = perf.sharpeInception; cal = perf.calmarInception;
      } else if (periodPreset === 'Custom') {
        r = Number((perf.returnYTD * dateRangeMultiplier).toFixed(2));
        bm = Number((perf.bmReturnYTD * dateRangeMultiplier).toFixed(2));
        vol = Number((perf.volatilityYTD * Math.sqrt(Math.max(0.2, dateRangeMultiplier))).toFixed(2));
        dd = Number((perf.maxDrawdownYTD * Math.min(1.5, dateRangeMultiplier)).toFixed(2));
        sh = vol > 0 ? Number(((r - 0.8) / vol).toFixed(2)) : 0;
        cal = dd < 0 ? Number((r / Math.abs(dd)).toFixed(2)) : 0;
      }

      return {
        ...acc,
        selectedReturn: r,
        selectedBmReturn: bm,
        selectedVol: vol,
        selectedDd: dd,
        selectedSharpe: sh,
        selectedCalmar: cal
      };
    });

    // Filter by perspective (inhouse / outsourced) if set
    const filteredPerfList = perfList.filter(acc => {
      if (productPerspective === 'inhouse') return acc.managementType === '委内';
      if (productPerspective === 'outsourced') return acc.managementType === '委外';
      return true;
    });

    const grandTotalAum = accounts.reduce((sum, a) => sum + (a.aum || 0), 0) || 1;

    // Grouping map
    const map = new Map<string, typeof filteredPerfList>();

    filteredPerfList.forEach(acc => {
      let key = acc.categoryL1 || '未分类';
      if (drillLevel === 'L2') {
        key = `${acc.categoryL1} / ${acc.categoryL2}`;
      } else if (drillLevel === 'L3') {
        key = `${acc.categoryL1} / ${acc.categoryL2} / ${acc.categoryL3}`;
      }

      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key)!.push(acc);
    });

    const result: AggregatedCategoryMetrics[] = [];

    map.forEach((accs, key) => {
      if (searchKw) {
        const kw = searchKw.trim().toLowerCase();
        if (!key.toLowerCase().includes(kw)) return;
      }

      const totalAum = accs.reduce((sum, a) => sum + (a.aum || 0), 0);
      const aumShare = Number(((totalAum / grandTotalAum) * 100).toFixed(1));

      // AUM-weighted return & metrics
      let weightedRet = 0;
      let weightedBm = 0;
      let weightedVol = 0;
      let weightedDd = 0;
      let weightedSh = 0;
      let weightedCal = 0;
      let posCount = 0;

      accs.forEach(a => {
        const weight = totalAum > 0 ? (a.aum || 0) / totalAum : 1 / accs.length;
        weightedRet += a.selectedReturn * weight;
        weightedBm += a.selectedBmReturn * weight;
        weightedVol += a.selectedVol * weight;
        weightedDd += a.selectedDd * weight;
        weightedSh += a.selectedSharpe * weight;
        weightedCal += a.selectedCalmar * weight;
        if (a.selectedReturn > 0) posCount++;
      });

      const returnRate = Number(weightedRet.toFixed(2));
      const benchmarkReturn = Number(weightedBm.toFixed(2));
      const excessReturn = Number((returnRate - benchmarkReturn).toFixed(2));
      const annualizedReturn = Number((returnRate * (periodPreset === '1M' ? 12 : periodPreset === '3M' ? 4 : periodPreset === '6M' ? 2 : 1)).toFixed(2));
      const volatility = Number(weightedVol.toFixed(2));
      const maxDrawdown = Number(weightedDd.toFixed(2));
      const sharpe = Number(weightedSh.toFixed(2));
      const calmar = Number(weightedCal.toFixed(2));
      const positiveRatio = Number(((posCount / accs.length) * 100).toFixed(0));

      // Inhouse vs Outsourced Breakdown
      const inhouseList = accs.filter(a => a.managementType === '委内');
      const outsourcedList = accs.filter(a => a.managementType === '委外');

      const inhouseAum = inhouseList.reduce((sum, a) => sum + (a.aum || 0), 0);
      const outsourcedAum = outsourcedList.reduce((sum, a) => sum + (a.aum || 0), 0);

      const inhouseReturn = inhouseList.length > 0 
        ? Number((inhouseList.reduce((sum, a) => sum + a.selectedReturn * (a.aum || 1), 0) / (inhouseAum || 1)).toFixed(2))
        : 0;
      const outsourcedReturn = outsourcedList.length > 0 
        ? Number((outsourcedList.reduce((sum, a) => sum + a.selectedReturn * (a.aum || 1), 0) / (outsourcedAum || 1)).toFixed(2))
        : 0;

      const inhouseVol = inhouseList.length > 0 
        ? Number((inhouseList.reduce((sum, a) => sum + a.selectedVol, 0) / inhouseList.length).toFixed(2))
        : 0;
      const outsourcedVol = outsourcedList.length > 0 
        ? Number((outsourcedList.reduce((sum, a) => sum + a.selectedVol, 0) / outsourcedList.length).toFixed(2))
        : 0;

      let categoryName = key;
      let level: 'L1' | 'L2' | 'L3' = 'L1';
      if (drillLevel === 'L2') level = 'L2';
      if (drillLevel === 'L3') level = 'L3';

      result.push({
        categoryKey: key,
        categoryName,
        level,
        accountCount: accs.length,
        totalAum: Number(totalAum.toFixed(2)),
        aumShare,
        returnRate,
        benchmarkReturn,
        excessReturn,
        annualizedReturn,
        volatility,
        maxDrawdown,
        sharpe,
        calmar,
        positiveRatio,

        inhouseCount: inhouseList.length,
        inhouseAum: Number(inhouseAum.toFixed(2)),
        inhouseReturn,
        inhouseVol,

        outsourcedCount: outsourcedList.length,
        outsourcedAum: Number(outsourcedAum.toFixed(2)),
        outsourcedReturn,
        outsourcedVol,

        accountsList: accs
      });
    });

    // Sort result
    return result.sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];
      if (typeof valA === 'number' && typeof valB === 'number') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }
      return sortDirection === 'asc' 
        ? String(valA).localeCompare(String(valB), 'zh-CN')
        : String(valB).localeCompare(String(valA), 'zh-CN');
    });
  }, [accounts, drillLevel, productPerspective, periodPreset, dateRangeMultiplier, searchKw, sortField, sortDirection]);

  // Overall Summary Metrics across categories
  const globalSummary = useMemo(() => {
    const totalAum = categoryAggregates.reduce((sum, c) => sum + c.totalAum, 0);
    const totalAccs = categoryAggregates.reduce((sum, c) => sum + c.accountCount, 0);
    const avgReturn = categoryAggregates.length > 0 
      ? categoryAggregates.reduce((sum, c) => sum + c.returnRate * c.totalAum, 0) / (totalAum || 1)
      : 0;
    const avgExcess = categoryAggregates.length > 0 
      ? categoryAggregates.reduce((sum, c) => sum + c.excessReturn * c.totalAum, 0) / (totalAum || 1)
      : 0;

    return {
      totalAum: Number(totalAum.toFixed(1)),
      totalAccs,
      avgReturn: Number(avgReturn.toFixed(2)),
      avgExcess: Number(avgExcess.toFixed(2)),
      categoryCount: categoryAggregates.length
    };
  }, [categoryAggregates]);

  // Sorting Handler
  const handleSort = (field: keyof AggregatedCategoryMetrics) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // Recalculate button trigger
  const handleRecalculate = () => {
    setIsRecalculating(true);
    setTimeout(() => {
      setIsRecalculating(false);
    }, 300);
  };

  // Export Category Performance Report to Excel
  const handleExportExcel = () => {
    const exportData = categoryAggregates.map(cat => ({
      '分类名称': cat.categoryName,
      '分类层级': cat.level,
      '专户数量(个)': cat.accountCount,
      '管理规模(亿元)': cat.totalAum,
      '规模占比(%)': cat.aumShare,
      '区间收益率(%)': cat.returnRate,
      '基准收益率(%)': cat.benchmarkReturn,
      '超额回报(%)': cat.excessReturn,
      '年化收益率(%)': cat.annualizedReturn,
      '年化波动率(%)': cat.volatility,
      '最大回撤(%)': cat.maxDrawdown,
      '夏普比率': cat.sharpe,
      '卡玛比率': cat.calmar,
      '正收益专户占比(%)': cat.positiveRatio,
      '委内专户数': cat.inhouseCount,
      '委内规模(亿)': cat.inhouseAum,
      '委内平均收益(%)': cat.inhouseReturn,
      '委外专户数': cat.outsourcedCount,
      '委外规模(亿)': cat.outsourcedAum,
      '委外平均收益(%)': cat.outsourcedReturn
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '分类业绩汇总分析');
    XLSX.writeFile(workbook, `分类业绩分析报表_${periodPreset}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="space-y-6">
      {/* Control Panel: Drilldown Level, Perspective, & Custom Date Range */}
      <div className="bg-white rounded-2xl p-5 shadow-xs border border-purple-100 space-y-4">
        {/* Row 1: Drilldown Level & Perspective Bar */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b border-gray-100">
          {/* Level Switcher */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-gray-700 shrink-0">分类层级下钻:</span>
              <div className="flex items-center bg-purple-50 p-1 rounded-xl border border-purple-200">
                <button
                  onClick={() => setDrillLevel('L1')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                    drillLevel === 'L1' ? 'bg-purple-600 text-white shadow-xs font-bold' : 'text-gray-700 hover:text-purple-900'
                  }`}
                >
                  一级分类汇总
                </button>
                <button
                  onClick={() => setDrillLevel('L2')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                    drillLevel === 'L2' ? 'bg-purple-600 text-white shadow-xs font-bold' : 'text-gray-700 hover:text-purple-900'
                  }`}
                >
                  二级分类明细
                </button>
                <button
                  onClick={() => setDrillLevel('L3')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                    drillLevel === 'L3' ? 'bg-purple-600 text-white shadow-xs font-bold' : 'text-gray-700 hover:text-purple-900'
                  }`}
                >
                  三级分类细分
                </button>
                <button
                  onClick={() => setDrillLevel('Tree')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                    drillLevel === 'Tree' ? 'bg-purple-600 text-white shadow-xs font-bold' : 'text-gray-700 hover:text-purple-900'
                  }`}
                >
                  树形多级穿透
                </button>
              </div>
            </div>

            <button
              onClick={handleExportExcel}
              className="flex items-center space-x-1.5 bg-purple-700 hover:bg-purple-800 text-white px-3 py-1.5 rounded-xl text-xs font-semibold shadow-xs transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出分类业绩报表</span>
            </button>
          </div>

          {/* Perspective Switcher */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-gray-700 shrink-0">委内外视角:</span>
            <div className="flex items-center bg-gray-100 p-1 rounded-xl border border-gray-200">
              <button
                onClick={() => setProductPerspective('all')}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  productPerspective === 'all' ? 'bg-white text-gray-900 shadow-2xs font-bold' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                全部专户
              </button>
              <button
                onClick={() => setProductPerspective('inhouse')}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  productPerspective === 'inhouse' ? 'bg-white text-purple-900 shadow-2xs font-bold' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                委内专户
              </button>
              <button
                onClick={() => setProductPerspective('outsourced')}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  productPerspective === 'outsourced' ? 'bg-white text-indigo-900 shadow-2xs font-bold' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                委外专户
              </button>
              <button
                onClick={() => setProductPerspective('compare')}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  productPerspective === 'compare' ? 'bg-purple-600 text-white shadow-2xs font-bold' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                委内外横向对比
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Custom Date Range & Period Preset Recalculator */}
        <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
          {/* Period Presets */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-gray-500 font-semibold mr-1">统计计算周期:</span>
            {(['1M', '3M', '6M', '1Y', 'YTD', 'Inception', 'Custom'] as DatePeriodPreset[]).map(p => {
              const labelMap: Record<DatePeriodPreset, string> = {
                '1M': '近1月',
                '3M': '近3月',
                '6M': '近6月',
                '1Y': '近1年',
                'YTD': '今年以来',
                'Inception': '成立以来',
                'Custom': '自定义区间'
              };
              const isSel = periodPreset === p;
              return (
                <button
                  key={p}
                  onClick={() => setPeriodPreset(p)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all border ${
                    isSel
                      ? 'bg-purple-100 text-purple-900 border-purple-300 font-bold shadow-2xs'
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {labelMap[p]}
                </button>
              );
            })}
          </div>

          {/* Custom Date Picker & Recalculate Button */}
          <div className="flex items-center space-x-2 shrink-0 bg-purple-50/50 p-1.5 rounded-xl border border-purple-100">
            <Calendar className="w-3.5 h-3.5 text-purple-700 ml-1" />
            <input
              type="date"
              value={startDate}
              onChange={e => { setStartDate(e.target.value); setPeriodPreset('Custom'); }}
              className="text-xs px-2 py-1 rounded-lg border border-purple-200 bg-white focus:outline-none focus:ring-1 focus:ring-purple-500"
            />
            <span className="text-xs text-gray-400">至</span>
            <input
              type="date"
              value={endDate}
              onChange={e => { setEndDate(e.target.value); setPeriodPreset('Custom'); }}
              className="text-xs px-2 py-1 rounded-lg border border-purple-200 bg-white focus:outline-none focus:ring-1 focus:ring-purple-500"
            />

            <button
              onClick={handleRecalculate}
              disabled={isRecalculating}
              className="flex items-center space-x-1 bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded-lg text-xs font-semibold transition-all border border-purple-500 shadow-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRecalculating ? 'animate-spin' : ''}`} />
              <span>重新计算</span>
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="pt-2 flex items-center justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="搜索分类名称..."
              value={searchKw}
              onChange={e => setSearchKw(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50/50"
            />
          </div>

          {drillLevel === 'Tree' && (
            <div className="flex items-center space-x-2 text-xs">
              <button
                onClick={expandAll}
                className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-800 rounded-lg border border-purple-200"
              >
                全部展开
              </button>
              <button
                onClick={collapseAll}
                className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg border border-gray-200"
              >
                全部折叠
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Table Content */}
      {productPerspective === 'compare' ? (
        /* Compare View: Side by Side Inhouse vs Outsourced for Categories */
        <div className="bg-white rounded-2xl shadow-xs border border-purple-100 overflow-hidden">
          <div className="p-4 bg-purple-950 text-white font-bold text-xs flex items-center justify-between border-b border-purple-800">
            <span>分类维度 委内 vs 委外 业绩与规模对比视图</span>
            <span className="text-[10px] text-purple-200 font-normal">统计周期: {periodPreset}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-purple-50 text-purple-950 text-[11px] font-bold border-b border-purple-200">
                <tr>
                  <th className="p-3">分类名称</th>
                  <th className="p-3 text-center bg-purple-100/60 border-l border-purple-200" colSpan={3}>委内专户</th>
                  <th className="p-3 text-center bg-indigo-100/60 border-l border-indigo-200" colSpan={3}>委外专户</th>
                  <th className="p-3 text-center bg-emerald-100/60 border-l border-emerald-200" colSpan={2}>委内 vs 委外 差异</th>
                </tr>
                <tr className="border-t border-purple-200 text-gray-600 font-medium">
                  <th className="p-2.5">名称</th>
                  <th className="p-2.5 text-right bg-purple-50/50">专户数</th>
                  <th className="p-2.5 text-right bg-purple-50/50">规模(亿)</th>
                  <th className="p-2.5 text-right bg-purple-50/50">平均收益(%)</th>

                  <th className="p-2.5 text-right bg-indigo-50/50 border-l border-indigo-200">专户数</th>
                  <th className="p-2.5 text-right bg-indigo-50/50">规模(亿)</th>
                  <th className="p-2.5 text-right bg-indigo-50/50">平均收益(%)</th>

                  <th className="p-2.5 text-right bg-emerald-50/50 border-l border-emerald-200">规模差(亿)</th>
                  <th className="p-2.5 text-right bg-emerald-50/50">收益差(%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {categoryAggregates.map(cat => {
                  const diffAum = Number((cat.inhouseAum - cat.outsourcedAum).toFixed(2));
                  const diffRet = Number((cat.inhouseReturn - cat.outsourcedReturn).toFixed(2));

                  return (
                    <tr key={cat.categoryKey} className="hover:bg-purple-50/30 transition-colors">
                      <td className="p-3 font-bold text-gray-900 truncate max-w-[200px]">
                        {cat.categoryName}
                      </td>

                      {/* Inhouse */}
                      <td className="p-3 text-right font-mono">{cat.inhouseCount}</td>
                      <td className="p-3 text-right font-mono text-purple-900 font-semibold">{cat.inhouseAum}</td>
                      <td className={`p-3 text-right font-mono font-bold ${cat.inhouseReturn >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {cat.inhouseReturn >= 0 ? '+' : ''}{cat.inhouseReturn}%
                      </td>

                      {/* Outsourced */}
                      <td className="p-3 text-right font-mono border-l border-indigo-100">{cat.outsourcedCount}</td>
                      <td className="p-3 text-right font-mono text-indigo-900 font-semibold">{cat.outsourcedAum}</td>
                      <td className={`p-3 text-right font-mono font-bold ${cat.outsourcedReturn >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {cat.outsourcedReturn >= 0 ? '+' : ''}{cat.outsourcedReturn}%
                      </td>

                      {/* Diff */}
                      <td className="p-3 text-right font-mono border-l border-emerald-100 text-gray-700">
                        {diffAum >= 0 ? `+${diffAum}` : diffAum}
                      </td>
                      <td className={`p-3 text-right font-mono font-bold ${diffRet >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {diffRet >= 0 ? `+${diffRet}` : diffRet}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Standard Aggregated Table View */
        <div className="bg-white rounded-2xl shadow-xs border border-purple-100 overflow-hidden">
          <div className="overflow-x-auto max-h-[600px]">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-purple-50/80 text-purple-950 sticky top-0 z-10 shadow-xs border-b border-purple-200">
                <tr className="text-[11px] font-bold">
                  <th 
                    onClick={() => handleSort('categoryName')}
                    className="p-3 cursor-pointer hover:bg-purple-100 min-w-[180px]"
                  >
                    <div className="flex items-center justify-between">
                      <span>分类名称 ({drillLevel})</span>
                      <ArrowUpDown className="w-3 h-3 text-purple-400" />
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort('accountCount')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100"
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>专户数</span>
                      <ArrowUpDown className="w-3 h-3 text-purple-400" />
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort('totalAum')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100"
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>规模(亿)</span>
                      <ArrowUpDown className="w-3 h-3 text-purple-400" />
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort('aumShare')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100"
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>规模占比</span>
                      <ArrowUpDown className="w-3 h-3 text-purple-400" />
                    </div>
                  </th>

                  <th 
                    onClick={() => handleSort('returnRate')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100 bg-emerald-50/70 text-emerald-900 border-l border-emerald-200"
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>区间收益率</span>
                      <ArrowUpDown className="w-3 h-3 text-emerald-600" />
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort('benchmarkReturn')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100 bg-emerald-50/70 text-emerald-900"
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>基准收益率</span>
                      <ArrowUpDown className="w-3 h-3 text-emerald-600" />
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort('excessReturn')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100 bg-blue-50/70 text-blue-900 border-l border-blue-200"
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>超额回报</span>
                      <ArrowUpDown className="w-3 h-3 text-blue-600" />
                    </div>
                  </th>

                  <th 
                    onClick={() => handleSort('volatility')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100 bg-amber-50/70 text-amber-900 border-l border-amber-200"
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>波动率</span>
                      <ArrowUpDown className="w-3 h-3 text-amber-600" />
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort('maxDrawdown')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100 bg-rose-50/70 text-rose-900 border-l border-rose-200"
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>最大回撤</span>
                      <ArrowUpDown className="w-3 h-3 text-rose-600" />
                    </div>
                  </th>

                  <th 
                    onClick={() => handleSort('sharpe')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100 bg-teal-50/70 text-teal-900 border-l border-teal-200"
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>夏普比率</span>
                      <ArrowUpDown className="w-3 h-3 text-teal-600" />
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort('calmar')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100 bg-violet-50/70 text-violet-900 border-l border-violet-200"
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>卡玛比率</span>
                      <ArrowUpDown className="w-3 h-3 text-violet-600" />
                    </div>
                  </th>

                  <th 
                    onClick={() => handleSort('positiveRatio')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100 border-l border-purple-200"
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>正收益专户占比</span>
                      <ArrowUpDown className="w-3 h-3 text-purple-400" />
                    </div>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 bg-white">
                {categoryAggregates.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="p-12 text-center text-gray-400">
                      未找到符合条件的分类业绩数据
                    </td>
                  </tr>
                ) : (
                  categoryAggregates.map(cat => (
                    <tr key={cat.categoryKey} className="hover:bg-purple-50/30 transition-colors">
                      <td className="p-3 font-bold text-gray-900 flex items-center space-x-2">
                        <span className="w-2 h-2 rounded-full bg-purple-600 shrink-0" />
                        <span className="truncate max-w-[220px]">{cat.categoryName}</span>
                      </td>

                      <td className="p-3 text-right font-mono">{cat.accountCount}</td>
                      <td className="p-3 text-right font-mono font-bold text-purple-950">{cat.totalAum}</td>
                      <td className="p-3 text-right font-mono text-gray-600">{cat.aumShare}%</td>

                      {/* Returns */}
                      <td className={`p-3 text-right font-mono font-bold border-l border-rose-100 bg-rose-50/20 ${cat.returnRate >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {cat.returnRate >= 0 ? '+' : ''}{cat.returnRate}%
                      </td>
                      <td className="p-3 text-right font-mono text-gray-700 bg-rose-50/20">
                        {cat.benchmarkReturn >= 0 ? '+' : ''}{cat.benchmarkReturn}%
                      </td>
                      <td className={`p-3 text-right font-mono font-bold border-l border-blue-100 bg-blue-50/20 ${cat.excessReturn >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {cat.excessReturn >= 0 ? '+' : ''}{cat.excessReturn}%
                      </td>

                      {/* Risks */}
                      <td className="p-3 text-right font-mono text-amber-900 border-l border-amber-100 bg-amber-50/20 font-semibold">
                        {cat.volatility}%
                      </td>
                      <td className="p-3 text-right font-mono text-rose-600 border-l border-rose-100 bg-rose-50/20 font-semibold">
                        {cat.maxDrawdown}%
                      </td>

                      {/* Ratios */}
                      <td className="p-3 text-right font-mono text-teal-800 border-l border-teal-100 bg-teal-50/20 font-bold">
                        {cat.sharpe}
                      </td>
                      <td className="p-3 text-right font-mono text-violet-800 border-l border-violet-100 bg-violet-50/20 font-bold">
                        {cat.calmar}
                      </td>

                      {/* Positive Ratio */}
                      <td className="p-3 text-right font-mono border-l border-purple-100">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          cat.positiveRatio >= 70 ? 'bg-emerald-100 text-emerald-800' : cat.positiveRatio >= 40 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {cat.positiveRatio}%
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
