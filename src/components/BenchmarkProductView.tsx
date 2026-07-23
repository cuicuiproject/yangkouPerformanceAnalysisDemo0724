import React, { useState, useMemo } from 'react';
import { SpecialAccount } from '../types';
import { generatePerformanceData } from '../utils/performanceData';
import { 
  BookOpen, 
  Search, 
  Download, 
  ChevronRight, 
  TrendingUp, 
  Building2, 
  BarChart2, 
  Filter, 
  PieChart, 
  Layers, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  ArrowUpDown,
  ListFilter,
  Users,
  Target
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface BenchmarkProductViewProps {
  accounts: SpecialAccount[];
}

interface BenchmarkGroupItem {
  code: string;
  name: string;
  accounts: (SpecialAccount & {
    perf: ReturnType<typeof generatePerformanceData>;
  })[];
  totalAum: number;
}

export const BenchmarkProductView: React.FC<BenchmarkProductViewProps> = ({ accounts }) => {
  // Search & Filters
  const [searchKw, setSearchKw] = useState('');
  const [selectedBenchmarkCode, setSelectedBenchmarkCode] = useState<string>('');

  // Group accounts by Benchmark
  const benchmarkGroupMap = useMemo(() => {
    const map = new Map<string, BenchmarkGroupItem>();

    accounts.forEach(acc => {
      const code = acc.benchmarkCode || 'BM-UNASSIGNED';
      const name = acc.benchmarkName || '未指定业绩基准';
      const perf = generatePerformanceData(acc);

      if (!map.has(code)) {
        map.set(code, {
          code,
          name,
          accounts: [],
          totalAum: 0
        });
      }

      const item = map.get(code)!;
      item.accounts.push({ ...acc, perf });
      item.totalAum += (acc.aum || 0);
    });

    return map;
  }, [accounts]);

  // Benchmark Summary List for Left Panel
  const benchmarkSummaryList = useMemo(() => {
    const list = Array.from(benchmarkGroupMap.values()).map((item: BenchmarkGroupItem) => {
      const accountCount = item.accounts.length;
      const totalAum = Number(item.totalAum.toFixed(2));
      const aumShare = Number(((totalAum / (accounts.reduce((s, a) => s + (a.aum || 0), 0) || 1)) * 100).toFixed(1));

      // Calculate average return and dispersion (consistency)
      const returns = item.accounts.map(a => a.perf.returnYTD);
      const avgReturn = returns.length > 0 
        ? Number((returns.reduce((sum, r) => sum + r, 0) / returns.length).toFixed(2))
        : 0;
      
      const maxRet = returns.length > 0 ? Math.max(...returns) : 0;
      const minRet = returns.length > 0 ? Math.min(...returns) : 0;
      const dispersion = Number((maxRet - minRet).toFixed(2));

      const sharpes = item.accounts.map(a => a.perf.sharpeYTD);
      const avgSharpe = sharpes.length > 0
        ? Number((sharpes.reduce((sum, s) => sum + s, 0) / sharpes.length).toFixed(2))
        : 0;

      return {
        code: item.code,
        name: item.name,
        accountCount,
        totalAum,
        aumShare,
        avgReturn,
        avgSharpe,
        dispersion,
        accountsList: item.accounts
      };
    });

    // Filter by search
    const filtered = list.filter(bm => {
      if (!searchKw) return true;
      const kw = searchKw.trim().toLowerCase();
      return bm.name.toLowerCase().includes(kw) || bm.code.toLowerCase().includes(kw);
    });

    // Sort by product count descending
    return filtered.sort((a, b) => b.accountCount - a.accountCount);
  }, [benchmarkGroupMap, searchKw, accounts]);

  // Set initial selected benchmark if none selected
  React.useEffect(() => {
    if (!selectedBenchmarkCode && benchmarkSummaryList.length > 0) {
      setSelectedBenchmarkCode(benchmarkSummaryList[0].code);
    }
  }, [benchmarkSummaryList, selectedBenchmarkCode]);

  // Currently Active Selected Benchmark Item
  const activeBenchmarkItem = useMemo(() => {
    return benchmarkSummaryList.find(b => b.code === selectedBenchmarkCode) || benchmarkSummaryList[0] || null;
  }, [benchmarkSummaryList, selectedBenchmarkCode]);

  // High Concentration / Top Coverage Stats for Chart Overview
  const topCoverageBenchmarks = useMemo(() => {
    const totalAccs = accounts.length || 1;
    return benchmarkSummaryList.slice(0, 5).map(bm => ({
      ...bm,
      pctOfProducts: Number(((bm.accountCount / totalAccs) * 100).toFixed(1))
    }));
  }, [benchmarkSummaryList, accounts]);

  // Export to Excel
  const handleExportExcel = () => {
    const exportRows: any[] = [];

    benchmarkSummaryList.forEach(bm => {
      bm.accountsList.forEach(acc => {
        exportRows.push({
          '基准代码': bm.code,
          '基准名称': bm.name,
          '专户代码': acc.accountCode,
          '专户名称': acc.accountName,
          '管理类型': acc.managementType,
          '投资部门': acc.investDepartment,
          '投资经理': acc.investManager,
          '一级分类': acc.categoryL1,
          '二级分类': acc.categoryL2,
          '规模(亿元)': acc.aum,
          '今年以来收益(%)': acc.perf.returnYTD,
          '基准收益(%)': acc.perf.bmReturnYTD,
          '超额回报(%)': acc.perf.excessYTD,
          '波动率(%)': acc.perf.volatilityYTD,
          '最大回撤(%)': acc.perf.maxDrawdownYTD,
          '夏普比率': acc.perf.sharpeYTD
        });
      });
    });

    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, '基准产品穿透汇总');
    XLSX.writeFile(workbook, `基准产品分析报表_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="space-y-6">
      {/* Module 1: Benchmark Coverage Overview (基准覆盖概览图表) */}
      <div className="bg-white rounded-2xl p-5 shadow-xs border border-purple-100 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-gray-900 flex items-center space-x-2">
            <PieChart className="w-4 h-4 text-purple-700" />
            <span>核心业绩比较基准覆盖产品分布概览 (Top 5 高频基准)</span>
          </h3>
          <div className="flex items-center space-x-3 shrink-0">
            <span className="text-xs text-gray-500 font-mono">全部专户总数: {accounts.length} 个</span>
            <button
              onClick={handleExportExcel}
              className="flex items-center space-x-1.5 bg-purple-700 hover:bg-purple-800 text-white px-3 py-1.5 rounded-xl text-xs font-semibold shadow-xs transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>导出基准产品关联报表</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {topCoverageBenchmarks.map((bm, idx) => (
            <div 
              key={bm.code}
              onClick={() => setSelectedBenchmarkCode(bm.code)}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                selectedBenchmarkCode === bm.code 
                  ? 'bg-purple-50 border-purple-400 shadow-xs ring-2 ring-purple-500/20' 
                  : 'bg-gray-50/70 hover:bg-purple-50/40 border-gray-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 text-[10px] font-mono font-bold">
                  #{idx + 1}
                </span>
                <span className="text-xs font-mono font-bold text-purple-900">
                  {bm.accountCount} 个专户 ({bm.pctOfProducts}%)
                </span>
              </div>

              <div className="text-xs font-bold text-gray-900 truncate mt-2" title={bm.name}>
                {bm.name}
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden mt-2">
                <div 
                  className="bg-purple-600 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, bm.pctOfProducts * 2.5)}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-gray-500 mt-2 pt-1 border-t border-gray-200/60 font-mono">
                <span>规模: {bm.totalAum} 亿</span>
                <span className={bm.avgReturn >= 0 ? 'text-rose-600 font-semibold' : 'text-emerald-600 font-semibold'}>
                  {bm.avgReturn >= 0 ? '+' : ''}{bm.avgReturn}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Module 2: Master-Detail Split View (基准-产品关联视图 & 产品级指标) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Master List: Benchmark Selector */}
        <div className="lg:col-span-4 bg-white rounded-2xl shadow-xs border border-purple-100 overflow-hidden flex flex-col max-h-[750px]">
          <div className="p-4 bg-purple-50/80 border-b border-purple-200 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-purple-950 flex items-center space-x-1.5">
                <ListFilter className="w-4 h-4 text-purple-700" />
                <span>业绩比较基准列表</span>
              </h3>
              <span className="text-[11px] font-mono text-purple-800 font-bold">
                {benchmarkSummaryList.length} 个基准
              </span>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="搜索基准代码或名称..."
                value={searchKw}
                onChange={e => setSearchKw(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
              />
            </div>
          </div>

          {/* List Scroll Area */}
          <div className="divide-y divide-gray-100 overflow-y-auto flex-1 p-2 space-y-1">
            {benchmarkSummaryList.map(bm => {
              const isSelected = selectedBenchmarkCode === bm.code;

              return (
                <div
                  key={bm.code}
                  onClick={() => setSelectedBenchmarkCode(bm.code)}
                  className={`p-3 rounded-xl cursor-pointer transition-all ${
                    isSelected 
                      ? 'bg-purple-600 text-white shadow-xs font-medium' 
                      : 'hover:bg-purple-50/60 text-gray-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      isSelected ? 'bg-purple-800 text-purple-100' : 'bg-purple-100 text-purple-900 border border-purple-200'
                    }`}>
                      {bm.code}
                    </span>
                    <span className={`text-xs font-mono font-bold ${isSelected ? 'text-purple-100' : 'text-purple-900'}`}>
                      {bm.accountCount} 个专户 ({bm.aumShare}%)
                    </span>
                  </div>

                  <div className={`text-xs font-bold truncate mt-1.5 ${isSelected ? 'text-white' : 'text-gray-900'}`}>
                    {bm.name}
                  </div>

                  <div className={`flex items-center justify-between text-[11px] mt-2 pt-1 border-t font-mono ${
                    isSelected ? 'border-purple-500/60 text-purple-100' : 'border-gray-100 text-gray-500'
                  }`}>
                    <span>规模: {bm.totalAum} 亿元</span>
                    <span>均收益: {bm.avgReturn}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Detail Panel: Accounts under Selected Benchmark */}
        <div className="lg:col-span-8 bg-white rounded-2xl shadow-xs border border-purple-100 overflow-hidden space-y-4 p-5">
          {activeBenchmarkItem ? (
            <>
              {/* Selected Benchmark Summary Banner */}
              <div className="bg-gradient-to-br from-purple-50 via-indigo-50/50 to-white p-4 rounded-xl border border-purple-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded bg-purple-600 text-white font-mono text-xs font-bold">
                      {activeBenchmarkItem.code}
                    </span>
                    <h3 className="text-base font-bold text-gray-900">{activeBenchmarkItem.name}</h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600 mt-2 font-mono">
                    <span>挂靠专户数: <strong className="text-purple-900">{activeBenchmarkItem.accountCount} 个</strong></span>
                    <span>·</span>
                    <span>总规模: <strong className="text-purple-900">{activeBenchmarkItem.totalAum} 亿元</strong></span>
                    <span>·</span>
                    <span>全盘规模占比: <strong className="text-purple-900">{activeBenchmarkItem.aumShare}%</strong></span>
                  </div>
                </div>

                {/* Consistency Metrics Badge */}
                <div className="bg-white p-3 rounded-xl border border-purple-200 shadow-2xs shrink-0 font-mono text-xs space-y-1">
                  <div className="text-[11px] text-gray-500 font-sans font-medium flex items-center space-x-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                    <span>挂靠专户收益离散度</span>
                  </div>
                  <div className="text-sm font-bold text-purple-950">
                    {activeBenchmarkItem.dispersion} % <span className="text-[10px] text-gray-400 font-normal">(Max-Min差值)</span>
                  </div>
                </div>
              </div>

              {/* Product Level Metrics Table */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-bold text-gray-900 flex items-center space-x-1.5">
                    <Users className="w-4 h-4 text-purple-700" />
                    <span>挂靠该基准的专户产品列表与多维度指标</span>
                  </h4>
                  <span className="text-xs text-gray-500 font-mono">共 {activeBenchmarkItem.accountsList.length} 条专户记录</span>
                </div>

                <div className="overflow-x-auto border border-gray-200 rounded-xl">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-purple-50/90 text-purple-950 font-bold border-b border-purple-200">
                      <tr className="text-[11px]">
                        <th className="p-3">专户代码</th>
                        <th className="p-3">专户名称</th>
                        <th className="p-3">类型</th>
                        <th className="p-3">投资经理</th>
                        <th className="p-3">一级分类</th>
                        <th className="p-3 text-right">规模(亿)</th>

                        {/* Product Metrics */}
                        <th className="p-3 text-right bg-emerald-50/80 text-emerald-950 border-l border-emerald-200">
                          今年收益(%)
                        </th>
                        <th className="p-3 text-right bg-blue-50/80 text-blue-950 border-l border-blue-200">
                          超额回报(%)
                        </th>
                        <th className="p-3 text-right bg-amber-50/80 text-amber-950 border-l border-amber-200">
                          波动率(%)
                        </th>
                        <th className="p-3 text-right bg-rose-50/80 text-rose-950 border-l border-rose-200">
                          最大回撤(%)
                        </th>
                        <th className="p-3 text-right bg-teal-50/80 text-teal-950 border-l border-teal-200">
                          夏普比率
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100 bg-white">
                      {activeBenchmarkItem.accountsList.map(acc => (
                        <tr key={acc.id} className="hover:bg-purple-50/30 transition-colors">
                          <td className="p-3 font-mono font-bold text-purple-900">{acc.accountCode}</td>
                          <td className="p-3 font-bold text-gray-900 truncate max-w-[180px]">{acc.accountName}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              acc.managementType === '委内' ? 'bg-purple-100 text-purple-900' : 'bg-indigo-100 text-indigo-900'
                            }`}>
                              {acc.managementType}
                            </span>
                          </td>
                          <td className="p-3 text-gray-700">{acc.investManager}</td>
                          <td className="p-3 text-gray-600">{acc.categoryL1}</td>
                          <td className="p-3 text-right font-mono font-bold text-gray-900">{acc.aum}</td>

                          {/* Metrics */}
                          <td className={`p-3 text-right font-mono font-bold border-l border-rose-100 bg-rose-50/20 ${acc.perf.returnYTD >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                            {acc.perf.returnYTD >= 0 ? '+' : ''}{acc.perf.returnYTD}%
                          </td>
                          <td className={`p-3 text-right font-mono font-bold border-l border-blue-100 bg-blue-50/20 ${acc.perf.excessYTD >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                            {acc.perf.excessYTD >= 0 ? '+' : ''}{acc.perf.excessYTD}%
                          </td>
                          <td className="p-3 text-right font-mono text-amber-900 border-l border-amber-100 bg-amber-50/20 font-semibold">
                            {acc.perf.volatilityYTD}%
                          </td>
                          <td className="p-3 text-right font-mono text-rose-600 border-l border-rose-100 bg-rose-50/20 font-semibold">
                            {acc.perf.maxDrawdownYTD}%
                          </td>
                          <td className="p-3 text-right font-mono text-teal-800 border-l border-teal-100 bg-teal-50/20 font-bold">
                            {acc.perf.sharpeYTD}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div className="p-12 text-center text-gray-400">请在左侧选择要分析的业绩比较基准</div>
          )}
        </div>
      </div>
    </div>
  );
};
