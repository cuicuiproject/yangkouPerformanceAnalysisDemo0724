import React, { useState, useMemo } from 'react';
import { SpecialAccount } from '../types';
import { generatePerformanceData } from '../utils/performanceData';
import { 
  BookOpen, 
  Search, 
  Calendar, 
  Download, 
  ChevronRight, 
  ChevronDown, 
  TrendingUp, 
  Building2, 
  PieChart, 
  BarChart2, 
  Filter, 
  RefreshCw,
  ArrowUpDown,
  Grid,
  Layers,
  X,
  ExternalLink,
  Award,
  Check,
  Building
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface BenchmarkPerformanceViewProps {
  accounts: SpecialAccount[];
}

type DatePeriodPreset = '1M' | '3M' | '6M' | '1Y' | 'YTD' | 'Inception' | 'Custom';
type ActiveSubTab = 'horizontal' | 'correlation' | 'categoryDrill';

interface BenchmarkMetrics {
  code: string;
  name: string;
  categoryL1Primary: string;
  accountCount: number;
  totalAum: number;
  
  // Performance & Risk Metrics
  returnRate: number;
  bmReturn: number;
  annualizedReturn: number;
  volatility: number;
  maxDrawdown: number;
  sharpe: number;
  calmar: number;

  accountsList: SpecialAccount[];
}

export const BenchmarkPerformanceView: React.FC<BenchmarkPerformanceViewProps> = ({ accounts }) => {
  // View States
  const [activeSubTab, setActiveSubTab] = useState<ActiveSubTab>('horizontal');
  const [periodPreset, setPeriodPreset] = useState<DatePeriodPreset>('YTD');
  
  // Custom Date Range
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2026-07-22');
  const [isRecalculating, setIsRecalculating] = useState(false);

  // Search & Sorting
  const [searchKw, setSearchKw] = useState('');
  const [sortField, setSortField] = useState<keyof BenchmarkMetrics>('totalAum');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Modal for Accounts Drilldown
  const [selectedBenchmark, setSelectedBenchmark] = useState<BenchmarkMetrics | null>(null);

  // Category Drilldown Expanded States
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({ '权益类': true, '固定收益类': true });

  const toggleCategoryExpand = (catName: string) => {
    setExpandedCategories(prev => ({ ...prev, [catName]: !prev[catName] }));
  };

  // Date multiplier for simulated custom recalculations
  const dateRangeMultiplier = useMemo(() => {
    if (periodPreset !== 'Custom') return 1.0;
    try {
      const s = new Date(startDate).getTime();
      const e = new Date(endDate).getTime();
      const days = Math.max(1, Math.round((e - s) / (1000 * 3600 * 24)));
      return days / 200;
    } catch {
      return 1.0;
    }
  }, [startDate, endDate, periodPreset]);

  // Aggregate Benchmarks Data
  const benchmarkList = useMemo(() => {
    const map = new Map<string, {
      code: string;
      name: string;
      accounts: SpecialAccount[];
      l1Categories: Set<string>;
    }>();

    accounts.forEach(acc => {
      const code = acc.benchmarkCode || 'BM-DEFAULT';
      const name = acc.benchmarkName || '未指定基准';
      
      if (!map.has(code)) {
        map.set(code, {
          code,
          name,
          accounts: [],
          l1Categories: new Set()
        });
      }
      const entry = map.get(code)!;
      entry.accounts.push(acc);
      if (acc.categoryL1) entry.l1Categories.add(acc.categoryL1);
    });

    const result: BenchmarkMetrics[] = [];

    map.forEach((item) => {
      if (searchKw) {
        const kw = searchKw.trim().toLowerCase();
        if (!item.name.toLowerCase().includes(kw) && !item.code.toLowerCase().includes(kw)) {
          return;
        }
      }

      const totalAum = item.accounts.reduce((sum, a) => sum + (a.aum || 0), 0);

      // Compute weighted benchmark returns & risks
      let bmRet = 0;
      let vol = 0;
      let dd = 0;
      let sh = 0;
      let cal = 0;

      item.accounts.forEach(a => {
        const perf = generatePerformanceData(a);
        let r = perf.bmReturnYTD;
        let v = perf.volatilityYTD * 0.85; // Benchmark usually has lower vol than active stock
        let d = perf.maxDrawdownYTD * 0.8;
        let s = perf.sharpeYTD;
        let c = perf.calmarYTD;

        if (periodPreset === '1M') {
          r = perf.bmReturn1M; v = perf.volatility1M * 0.85; d = perf.maxDrawdown1M * 0.8; s = perf.sharpe1M; c = perf.calmar1M;
        } else if (periodPreset === '3M') {
          r = perf.bmReturn3M; v = perf.volatility3M * 0.85; d = perf.maxDrawdown3M * 0.8; s = perf.sharpe3M; c = perf.calmar3M;
        } else if (periodPreset === '6M') {
          r = perf.bmReturn6M; v = perf.volatility6M * 0.85; d = perf.maxDrawdown6M * 0.8; s = perf.sharpe6M; c = perf.calmar6M;
        } else if (periodPreset === '1Y') {
          r = perf.bmReturn1Y; v = perf.volatility1Y * 0.85; d = perf.maxDrawdown1Y * 0.8; s = perf.sharpe1Y; c = perf.calmar1Y;
        } else if (periodPreset === 'Inception') {
          r = perf.bmReturn1Y * 1.3; v = perf.volatilityInception * 0.85; d = perf.maxDrawdownInception * 0.8; s = perf.sharpeInception; c = perf.calmarInception;
        } else if (periodPreset === 'Custom') {
          r = Number((perf.bmReturnYTD * dateRangeMultiplier).toFixed(2));
          v = Number((perf.volatilityYTD * 0.85 * Math.sqrt(Math.max(0.2, dateRangeMultiplier))).toFixed(2));
          d = Number((perf.maxDrawdownYTD * 0.8 * Math.min(1.5, dateRangeMultiplier)).toFixed(2));
          s = v > 0 ? Number(((r - 0.8) / v).toFixed(2)) : 0;
          c = d < 0 ? Number((r / Math.abs(d)).toFixed(2)) : 0;
        }

        const w = totalAum > 0 ? (a.aum || 0) / totalAum : 1 / item.accounts.length;
        bmRet += r * w;
        vol += v * w;
        dd += d * w;
        sh += s * w;
        cal += c * w;
      });

      const returnRate = Number(bmRet.toFixed(2));
      const annualizedReturn = Number((returnRate * (periodPreset === '1M' ? 12 : periodPreset === '3M' ? 4 : periodPreset === '6M' ? 2 : 1)).toFixed(2));
      const volatility = Number(Math.max(0.1, vol).toFixed(2));
      const maxDrawdown = Number(dd.toFixed(2));
      const sharpe = Number(sh.toFixed(2));
      const calmar = Number(cal.toFixed(2));

      const primaryCat = Array.from(item.l1Categories)[0] || '通用类';

      result.push({
        code: item.code,
        name: item.name,
        categoryL1Primary: primaryCat,
        accountCount: item.accounts.length,
        totalAum: Number(totalAum.toFixed(2)),
        returnRate,
        bmReturn: returnRate,
        annualizedReturn,
        volatility,
        maxDrawdown,
        sharpe,
        calmar,
        accountsList: item.accounts
      });
    });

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
  }, [accounts, searchKw, periodPreset, dateRangeMultiplier, sortField, sortDirection]);

  // Correlation Matrix Calculations
  const correlationMatrix = useMemo(() => {
    // Select top benchmarks for matrix comparison
    const topBMs = benchmarkList.slice(0, 7);
    
    // Seeded pseudo-correlation generator for demonstration
    const getCorr = (bmA: string, bmB: string) => {
      if (bmA === bmB) return 1.0;
      let hash = 0;
      const combined = bmA < bmB ? `${bmA}-${bmB}` : `${bmB}-${bmA}`;
      for (let i = 0; i < combined.length; i++) {
        hash = (hash << 5) - hash + combined.charCodeAt(i);
        hash |= 0;
      }
      const raw = Math.abs(hash % 100) / 100;
      // High correlation for similar equity/bond types, moderate otherwise
      if ((bmA.includes('300') && bmB.includes('500')) || (bmA.includes('债') && bmB.includes('债'))) {
        return Number((0.75 + raw * 0.22).toFixed(2));
      }
      return Number((0.15 + raw * 0.65).toFixed(2));
    };

    const matrix: { nameA: string; nameB: string; value: number }[] = [];
    topBMs.forEach(a => {
      topBMs.forEach(b => {
        matrix.push({
          nameA: a.name,
          nameB: b.name,
          value: getCorr(a.name, b.name)
        });
      });
    });

    return {
      benchmarks: topBMs,
      matrix
    };
  }, [benchmarkList]);

  // Group Benchmarks by Category
  const categoryGroupedBenchmarks = useMemo(() => {
    const groups = new Map<string, {
      categoryName: string;
      benchmarks: BenchmarkMetrics[];
      totalAum: number;
      totalAccounts: number;
    }>();

    benchmarkList.forEach(bm => {
      const cat = bm.categoryL1Primary || '其他类';
      if (!groups.has(cat)) {
        groups.set(cat, {
          categoryName: cat,
          benchmarks: [],
          totalAum: 0,
          totalAccounts: 0
        });
      }
      const g = groups.get(cat)!;
      g.benchmarks.push(bm);
      g.totalAum += bm.totalAum;
      g.totalAccounts += bm.accountCount;
    });

    return Array.from(groups.values());
  }, [benchmarkList]);

  // Sort Handler
  const handleSort = (field: keyof BenchmarkMetrics) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // Recalculate trigger
  const handleRecalculate = () => {
    setIsRecalculating(true);
    setTimeout(() => {
      setIsRecalculating(false);
    }, 300);
  };

  // Export to Excel
  const handleExportExcel = () => {
    const bmRows = benchmarkList.map(bm => ({
      '基准代码': bm.code,
      '基准名称': bm.name,
      '主要关联分类': bm.categoryL1Primary,
      '覆盖专户数': bm.accountCount,
      '关联资产规模(亿元)': bm.totalAum,
      '区间收益率(%)': bm.returnRate,
      '年化收益率(%)': bm.annualizedReturn,
      '年化波动率(%)': bm.volatility,
      '最大回撤(%)': bm.maxDrawdown,
      '夏普比率': bm.sharpe,
      '卡玛比率': bm.calmar
    }));

    const workbook = XLSX.utils.book_new();
    const ws1 = XLSX.utils.json_to_sheet(bmRows);
    XLSX.utils.book_append_sheet(workbook, ws1, '基准业绩横向对比');

    // Correlation sheet
    const corrRows = correlationMatrix.benchmarks.map(a => {
      const rowObj: Record<string, string | number> = { '基准名称': a.name };
      correlationMatrix.benchmarks.forEach(b => {
        const item = correlationMatrix.matrix.find(m => m.nameA === a.name && m.nameB === b.name);
        rowObj[b.name] = item ? item.value : 1.0;
      });
      return rowObj;
    });

    const ws2 = XLSX.utils.json_to_sheet(corrRows);
    XLSX.utils.book_append_sheet(workbook, ws2, '基准相关性矩阵');

    XLSX.writeFile(workbook, `业绩基准分析报表_${periodPreset}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="space-y-6">
      {/* View Switcher Sub-Tabs */}
      <div className="bg-white rounded-2xl p-4 shadow-xs border border-purple-100 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-3 border-b border-gray-100">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setActiveSubTab('horizontal')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeSubTab === 'horizontal'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-gray-50 text-gray-700 hover:bg-purple-50 hover:text-purple-900 border border-gray-200'
              }`}
            >
              <BarChart2 className="w-4 h-4" />
              <span>基准业绩横向对比</span>
            </button>

            <button
              onClick={() => setActiveSubTab('correlation')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeSubTab === 'correlation'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-gray-50 text-gray-700 hover:bg-purple-50 hover:text-purple-900 border border-gray-200'
              }`}
            >
              <Grid className="w-4 h-4" />
              <span>基准相关性矩阵</span>
            </button>

            <button
              onClick={() => setActiveSubTab('categoryDrill')}
              className={`flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeSubTab === 'categoryDrill'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-gray-50 text-gray-700 hover:bg-purple-50 hover:text-purple-900 border border-gray-200'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>分类关联钻取</span>
            </button>
          </div>

          <button
            onClick={handleExportExcel}
            className="flex items-center space-x-1.5 bg-purple-700 hover:bg-purple-800 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-xs transition-all shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>导出基准分析报表</span>
          </button>
        </div>

        {/* Date Presets & Recalculate Bar */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center space-x-1 bg-purple-50/70 p-1 rounded-xl border border-purple-200">
            {(['1M', '3M', '6M', '1Y', 'YTD', 'Inception', 'Custom'] as DatePeriodPreset[]).map(p => {
              const labelMap: Record<DatePeriodPreset, string> = {
                '1M': '近1月',
                '3M': '近3月',
                '6M': '近6月',
                '1Y': '近1年',
                'YTD': '今年以来',
                'Inception': '成立以来',
                'Custom': '自定义'
              };
              const isSel = periodPreset === p;
              return (
                <button
                  key={p}
                  onClick={() => setPeriodPreset(p)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                    isSel
                      ? 'bg-purple-600 text-white font-bold shadow-2xs'
                      : 'text-gray-600 hover:text-purple-900'
                  }`}
                >
                  {labelMap[p]}
                </button>
              );
            })}
          </div>

          <div className="flex items-center space-x-1 text-xs">
            <input
              type="date"
              value={startDate}
              onChange={e => { setStartDate(e.target.value); setPeriodPreset('Custom'); }}
              className="text-xs px-2 py-1 rounded-lg border border-gray-200 bg-white"
            />
            <span className="text-gray-400">-</span>
            <input
              type="date"
              value={endDate}
              onChange={e => { setEndDate(e.target.value); setPeriodPreset('Custom'); }}
              className="text-xs px-2 py-1 rounded-lg border border-gray-200 bg-white"
            />
            <button
              onClick={handleRecalculate}
              disabled={isRecalculating}
              className="p-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all"
              title="重新计算"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRecalculating ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Sub-Tab 1: Benchmark Horizontal Comparison Table */}
      {activeSubTab === 'horizontal' && (
        <div className="bg-white rounded-2xl shadow-xs border border-purple-100 overflow-hidden space-y-4 p-4">
          <div className="flex items-center justify-between">
            <div className="relative w-full max-w-sm">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="搜索基准名称或代码..."
                value={searchKw}
                onChange={e => setSearchKw(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50/50"
              />
            </div>

            <div className="text-xs text-gray-500">
              共找到 <strong className="text-purple-900 font-mono">{benchmarkList.length}</strong> 个业绩比较基准
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-purple-50/80 text-purple-950 font-bold border-b border-purple-200">
                <tr className="text-[11px]">
                  <th 
                    onClick={() => handleSort('code')}
                    className="p-3 cursor-pointer hover:bg-purple-100 min-w-[120px]"
                  >
                    基准代码
                  </th>
                  <th 
                    onClick={() => handleSort('name')}
                    className="p-3 cursor-pointer hover:bg-purple-100 min-w-[220px]"
                  >
                    基准名称
                  </th>
                  <th 
                    onClick={() => handleSort('accountCount')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100"
                  >
                    覆盖专户数
                  </th>
                  <th 
                    onClick={() => handleSort('totalAum')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100"
                  >
                    关联规模(亿)
                  </th>

                  {/* 5 Major Metric Categories */}
                  <th 
                    onClick={() => handleSort('returnRate')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100 bg-emerald-50/80 text-emerald-950 border-l border-emerald-200"
                  >
                    区间收益率(%)
                  </th>
                  <th 
                    onClick={() => handleSort('annualizedReturn')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100 bg-emerald-50/80 text-emerald-950"
                  >
                    年化收益率(%)
                  </th>

                  <th 
                    onClick={() => handleSort('volatility')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100 bg-amber-50/80 text-amber-950 border-l border-amber-200"
                  >
                    年化波动率(%)
                  </th>

                  <th 
                    onClick={() => handleSort('maxDrawdown')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100 bg-rose-50/80 text-rose-950 border-l border-rose-200"
                  >
                    最大回撤(%)
                  </th>

                  <th 
                    onClick={() => handleSort('sharpe')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100 bg-teal-50/80 text-teal-950 border-l border-teal-200"
                  >
                    夏普比率
                  </th>

                  <th 
                    onClick={() => handleSort('calmar')}
                    className="p-3 text-right cursor-pointer hover:bg-purple-100 bg-violet-50/80 text-violet-950 border-l border-violet-200"
                  >
                    卡玛比率
                  </th>

                  <th className="p-3 text-center border-l border-purple-200">
                    操作
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 bg-white">
                {benchmarkList.map(bm => (
                  <tr key={bm.code} className="hover:bg-purple-50/30 transition-colors">
                    <td className="p-3 font-mono font-bold text-purple-900">
                      <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200">
                        {bm.code}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-gray-900 truncate max-w-[240px]">
                      {bm.name}
                    </td>

                    <td className="p-3 text-right font-mono font-semibold text-gray-800">
                      {bm.accountCount} 个
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-purple-950">
                      {bm.totalAum}
                    </td>

                    {/* 1. Return */}
                    <td className={`p-3 text-right font-mono font-bold border-l border-rose-100 bg-rose-50/20 ${bm.returnRate >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {bm.returnRate >= 0 ? '+' : ''}{bm.returnRate}%
                    </td>
                    <td className={`p-3 text-right font-mono ${bm.annualizedReturn >= 0 ? 'text-rose-700' : 'text-emerald-700'} bg-rose-50/20`}>
                      {bm.annualizedReturn >= 0 ? '+' : ''}{bm.annualizedReturn}%
                    </td>

                    {/* 2. Volatility */}
                    <td className="p-3 text-right font-mono text-amber-900 border-l border-amber-100 bg-amber-50/20 font-semibold">
                      {bm.volatility}%
                    </td>

                    {/* 3. Drawdown */}
                    <td className="p-3 text-right font-mono text-rose-600 border-l border-rose-100 bg-rose-50/20 font-semibold">
                      {bm.maxDrawdown}%
                    </td>

                    {/* 4. Sharpe */}
                    <td className="p-3 text-right font-mono text-teal-800 border-l border-teal-100 bg-teal-50/20 font-bold">
                      {bm.sharpe}
                    </td>

                    {/* 5. Calmar */}
                    <td className="p-3 text-right font-mono text-violet-800 border-l border-violet-100 bg-violet-50/20 font-bold">
                      {bm.calmar}
                    </td>

                    {/* Action */}
                    <td className="p-3 text-center border-l border-purple-100">
                      <button
                        onClick={() => setSelectedBenchmark(bm)}
                        className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-800 rounded-lg text-xs font-semibold border border-purple-200 transition-all flex items-center space-x-1 mx-auto"
                      >
                        <span>关联专户</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sub-Tab 2: Benchmark Correlation Matrix */}
      {activeSubTab === 'correlation' && (
        <div className="bg-white rounded-2xl p-6 shadow-xs border border-purple-100 space-y-5">
          <div>
            <h3 className="text-sm font-bold text-gray-900 flex items-center space-x-2">
              <Grid className="w-4 h-4 text-purple-700" />
              <span>基准指数相关性系数热力矩阵</span>
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              基于近1年日频收益序列计算各业绩比较基准间的皮尔逊相关系数（Pearson Correlation Coefficient）。数值越接近1.0表示同向变动越强；低于0.3表示强独立性或替代分散效果。
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs border-collapse">
              <thead>
                <tr>
                  <th className="p-3 bg-gray-50 border border-gray-200 text-left font-bold text-gray-700 min-w-[180px]">
                    基准指数
                  </th>
                  {correlationMatrix.benchmarks.map(b => (
                    <th key={b.code} className="p-3 bg-purple-50/80 border border-purple-200 font-bold text-purple-950 min-w-[140px]">
                      {b.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {correlationMatrix.benchmarks.map(a => (
                  <tr key={a.code}>
                    <td className="p-3 bg-purple-50/50 border border-purple-200 text-left font-bold text-gray-900">
                      {a.name}
                    </td>
                    {correlationMatrix.benchmarks.map(b => {
                      const item = correlationMatrix.matrix.find(m => m.nameA === a.name && m.nameB === b.name);
                      const val = item ? item.value : 1.0;

                      // Color coding
                      let bgClass = 'bg-purple-600 text-white font-bold';
                      if (val < 0.3) bgClass = 'bg-emerald-100 text-emerald-900 font-medium';
                      else if (val < 0.6) bgClass = 'bg-purple-100 text-purple-900 font-semibold';
                      else if (val < 0.85) bgClass = 'bg-purple-300 text-purple-950 font-bold';

                      return (
                        <td key={b.code} className={`p-3 border border-gray-200 font-mono text-xs ${bgClass}`}>
                          {val.toFixed(2)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Legend */}
          <div className="flex items-center space-x-6 text-xs text-gray-600 pt-2 border-t border-gray-100">
            <span className="font-semibold text-gray-700">相关性图例:</span>
            <div className="flex items-center space-x-1.5">
              <span className="w-3.5 h-3.5 rounded bg-emerald-100 border border-emerald-300 inline-block" />
              <span>低相关性 (&lt; 0.3)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3.5 h-3.5 rounded bg-purple-100 border border-purple-300 inline-block" />
              <span>中等相关 (0.3 - 0.6)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3.5 h-3.5 rounded bg-purple-300 border border-purple-400 inline-block" />
              <span>较高相关 (0.6 - 0.85)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3.5 h-3.5 rounded bg-purple-600 inline-block" />
              <span>强相关/完全重合 (&gt; 0.85)</span>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 3: Category to Benchmark Accordion Drilldown */}
      {activeSubTab === 'categoryDrill' && (
        <div className="space-y-4">
          {categoryGroupedBenchmarks.map(cat => {
            const isExpanded = !!expandedCategories[cat.categoryName];

            return (
              <div key={cat.categoryName} className="bg-white rounded-2xl shadow-xs border border-purple-100 overflow-hidden">
                {/* Category Header Bar */}
                <div 
                  onClick={() => toggleCategoryExpand(cat.categoryName)}
                  className="p-4 bg-purple-50/80 hover:bg-purple-100/80 transition-colors cursor-pointer flex items-center justify-between border-b border-purple-200"
                >
                  <div className="flex items-center space-x-3">
                    <span className="p-1.5 bg-purple-600 text-white rounded-lg">
                      {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-gray-900">{cat.categoryName} 对应比较基准</h3>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        覆盖 <strong className="text-purple-900 font-mono">{cat.benchmarks.length}</strong> 个比较基准, 关联 <strong className="text-purple-900 font-mono">{cat.totalAccounts}</strong> 个专户, 管理规模 <strong className="text-purple-900 font-mono">{cat.totalAum.toFixed(1)} 亿元</strong>
                      </p>
                    </div>
                  </div>

                  <span className="text-xs text-purple-700 font-semibold">
                    {isExpanded ? '收起分类明细' : '展开分类明细'}
                  </span>
                </div>

                {/* Benchmarks List inside Category */}
                {isExpanded && (
                  <div className="p-4 space-y-3">
                    {cat.benchmarks.map(bm => (
                      <div key={bm.code} className="p-3 bg-gray-50/70 rounded-xl border border-gray-200 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <span className="px-2 py-0.5 rounded font-mono text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
                            {bm.code}
                          </span>
                          <div>
                            <div className="text-xs font-bold text-gray-900">{bm.name}</div>
                            <div className="text-[11px] text-gray-500 mt-0.5">
                              包含 {bm.accountCount} 个专户 · 规模 {bm.totalAum} 亿 · 区间收益率 {bm.returnRate}% · 夏普 {bm.sharpe}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => setSelectedBenchmark(bm)}
                          className="px-3 py-1 bg-white hover:bg-purple-50 text-purple-800 rounded-lg text-xs font-semibold border border-purple-200 shadow-2xs transition-all flex items-center space-x-1"
                        >
                          <span>穿透专户明细</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Dialog: Benchmark Covered Accounts Drilldown */}
      {selectedBenchmark && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[80vh] flex flex-col shadow-2xl border border-purple-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-5 bg-purple-950 text-white flex items-center justify-between border-b border-purple-800">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded bg-purple-800 text-purple-200 font-mono text-xs font-bold">
                    {selectedBenchmark.code}
                  </span>
                  <h3 className="text-base font-bold">{selectedBenchmark.name}</h3>
                </div>
                <p className="text-xs text-purple-200/80 mt-1">
                  关联专户共 <strong className="text-white font-mono">{selectedBenchmark.accountCount}</strong> 个，合计管理规模 <strong className="text-white font-mono">{selectedBenchmark.totalAum} 亿元</strong>
                </p>
              </div>

              <button
                onClick={() => setSelectedBenchmark(null)}
                className="p-1.5 rounded-lg bg-purple-900 hover:bg-purple-800 text-purple-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content Table */}
            <div className="p-5 overflow-y-auto flex-1">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-purple-50 text-purple-950 font-bold border-b border-purple-200">
                  <tr>
                    <th className="p-2.5">专户代码</th>
                    <th className="p-2.5">专户名称</th>
                    <th className="p-2.5">投资部门</th>
                    <th className="p-2.5">投资经理</th>
                    <th className="p-2.5">一级分类</th>
                    <th className="p-2.5 text-right">规模(亿)</th>
                    <th className="p-2.5 text-right">累计收益(%)</th>
                    <th className="p-2.5 text-right">超额回报(%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {selectedBenchmark.accountsList.map(acc => (
                    <tr key={acc.id} className="hover:bg-purple-50/30">
                      <td className="p-2.5 font-mono font-bold text-purple-900">{acc.accountCode}</td>
                      <td className="p-2.5 font-semibold text-gray-900">{acc.accountName}</td>
                      <td className="p-2.5 text-gray-600">{acc.investDepartment}</td>
                      <td className="p-2.5 text-gray-600">{acc.investManager}</td>
                      <td className="p-2.5">
                        <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-[10px]">
                          {acc.categoryL1}
                        </span>
                      </td>
                      <td className="p-2.5 text-right font-mono font-bold text-gray-900">{acc.aum}</td>
                      <td className={`p-2.5 text-right font-mono font-bold ${acc.cumulativeReturn >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {acc.cumulativeReturn >= 0 ? '+' : ''}{acc.cumulativeReturn}%
                      </td>
                      <td className={`p-2.5 text-right font-mono font-bold ${acc.excessReturn >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {acc.excessReturn >= 0 ? '+' : ''}{acc.excessReturn}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setSelectedBenchmark(null)}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
              >
                关闭窗口
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
