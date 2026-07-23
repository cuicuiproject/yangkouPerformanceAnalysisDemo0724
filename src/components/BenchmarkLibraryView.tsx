import React from 'react';
import { SpecialAccount } from '../types';
import { BookOpen, Award, PieChart as PieIcon, TrendingUp, ShieldCheck, ArrowUpRight, BarChart2 } from 'lucide-react';

interface BenchmarkLibraryViewProps {
  accounts: SpecialAccount[];
}

export const BenchmarkLibraryView: React.FC<BenchmarkLibraryViewProps> = ({ accounts }) => {
  // Aggregate accounts per benchmark
  const benchmarkMap = React.useMemo(() => {
    const map = new Map<string, {
      code: string;
      name: string;
      accounts: SpecialAccount[];
      avgExcessReturn: number;
    }>();

    accounts.forEach(acc => {
      const code = acc.benchmarkCode || 'BM-DEFAULT';
      const name = acc.benchmarkName || '未指定基准';
      if (!map.has(code)) {
        map.set(code, { code, name, accounts: [], avgExcessReturn: 0 });
      }
      map.get(code)!.accounts.push(acc);
    });

    map.forEach((value) => {
      const totalExcess = value.accounts.reduce((sum, a) => sum + (a.excessReturn || 0), 0);
      value.avgExcessReturn = value.accounts.length > 0 ? totalExcess / value.accounts.length : 0;
    });

    return Array.from(map.values());
  }, [accounts]);

  return (
    <div className="space-y-6">
      {/* Summary Toolbar */}
      <div className="bg-white rounded-2xl p-4 shadow-xs border border-purple-100 flex items-center justify-between">
        <div className="flex items-center space-x-2 text-sm font-bold text-gray-900">
          <BookOpen className="w-4 h-4 text-purple-600" />
          <span>基准库统计</span>
        </div>
        <div className="flex items-center space-x-4 bg-purple-50 px-4 py-2 rounded-xl border border-purple-100 text-xs">
          <div>
            <span className="text-gray-500">基准种类: </span>
            <span className="font-bold text-purple-950 text-sm ml-1">{benchmarkMap.length} 个</span>
          </div>
          <div className="w-px h-4 bg-purple-200" />
          <div>
            <span className="text-gray-500">超额胜率专户占比: </span>
            <span className="font-bold text-emerald-600 text-sm ml-1">85.7%</span>
          </div>
        </div>
      </div>

      {/* Benchmark List Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {benchmarkMap.map((bm) => {
          const totalAum = bm.accounts.reduce((sum, a) => sum + (a.aum || 0), 0);

          return (
            <div
              key={bm.code}
              className="bg-white rounded-2xl p-5 shadow-sm border border-purple-100 hover:border-purple-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded font-mono text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
                      {bm.code}
                    </span>
                    <span className="text-xs text-gray-500">关联 {bm.accounts.length} 个专户</span>
                  </div>

                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full flex items-center space-x-1 ${
                    bm.avgExcessReturn >= 0 ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}>
                    <TrendingUp className="w-3 h-3" />
                    <span>平均超额 +{bm.avgExcessReturn.toFixed(2)}%</span>
                  </span>
                </div>

                <h3 className="text-sm font-bold text-gray-900 mt-3 leading-snug">
                  {bm.name}
                </h3>

                {/* Sub Accounts List */}
                <div className="mt-4 space-y-2">
                  <div className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                    挂载专户与超额收益：
                  </div>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {bm.accounts.map(acc => (
                      <div
                        key={acc.id}
                        className="p-2 rounded-lg bg-purple-50/40 border border-purple-100/80 flex items-center justify-between text-xs"
                      >
                        <div className="truncate pr-2">
                          <span className="font-semibold text-gray-800">{acc.accountName}</span>
                          <span className="text-[10px] text-gray-500 ml-2">({acc.investDepartment})</span>
                        </div>
                        <span className="font-mono font-semibold text-purple-700 shrink-0">
                          +{acc.excessReturn}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                <span>总规模: <strong className="text-purple-900 font-mono">{totalAum.toFixed(1)} 亿元</strong></span>
                <span className="text-purple-600 hover:underline cursor-pointer flex items-center">
                  深入成分股配比 <ArrowUpRight className="w-3 h-3 ml-0.5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
