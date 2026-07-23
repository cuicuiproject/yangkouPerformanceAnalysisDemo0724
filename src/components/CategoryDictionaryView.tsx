import React, { useState } from 'react';
import { CASCADING_CATEGORIES, STRATEGY_GROUPS, DEPARTMENTS } from '../data/initialData';
import { SpecialAccount } from '../types';
import { FolderTree, Tag, Layers, Search, Plus, CheckCircle2, ChevronRight, Building } from 'lucide-react';

interface CategoryDictionaryViewProps {
  accounts: SpecialAccount[];
}

export const CategoryDictionaryView: React.FC<CategoryDictionaryViewProps> = ({ accounts }) => {
  const [selectedL1, setSelectedL1] = useState<string>(Object.keys(CASCADING_CATEGORIES)[0]);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const l1Categories = Object.keys(CASCADING_CATEGORIES);

  // Compute stats per L1
  const getL1Stats = (cat1: string) => {
    const matched = accounts.filter(a => a.categoryL1 === cat1);
    const totalAum = matched.reduce((sum, a) => sum + (a.aum || 0), 0);
    return { count: matched.length, aum: totalAum };
  };

  // Compute stats per L3
  const getL3Count = (cat1: string, cat2: string, cat3: string) => {
    return accounts.filter(a => a.categoryL1 === cat1 && a.categoryL2 === cat2 && a.categoryL3 === cat3).length;
  };

  return (
    <div className="space-y-6">
      {/* Search Toolbar */}
      <div className="bg-white rounded-2xl p-4 shadow-xs border border-purple-100 flex items-center justify-between">
        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="搜索分类或策略关键字..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl bg-gray-50 border border-gray-200 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: L1 Tab Selection */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-purple-100 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-sm font-bold text-purple-950 flex items-center space-x-2">
                <Layers className="w-4 h-4 text-purple-600" />
                <span>一级分类体系 ({l1Categories.length})</span>
              </h3>
            </div>

            <div className="space-y-2.5">
              {l1Categories.map((cat1) => {
                const stats = getL1Stats(cat1);
                const isSelected = selectedL1 === cat1;

                return (
                  <button
                    key={cat1}
                    onClick={() => setSelectedL1(cat1)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-purple-50 border-purple-400 text-purple-950 shadow-sm font-semibold'
                        : 'border-gray-100 hover:border-purple-200 text-gray-700 hover:bg-purple-50/30'
                    }`}
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <Tag className={`w-3.5 h-3.5 ${isSelected ? 'text-purple-600' : 'text-gray-400'}`} />
                        <span className="text-xs">{cat1}</span>
                      </div>
                      <p className="text-[11px] text-gray-500 font-normal mt-1">
                        覆盖专户: {stats.count} 个 | 规模: {stats.aum.toFixed(1)} 亿
                      </p>
                    </div>
                    <ChevronRight className={`w-4 h-4 ${isSelected ? 'text-purple-600' : 'text-gray-300'}`} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-purple-50 text-xs text-purple-800 bg-purple-50/50 rounded-xl p-3">
            <span className="font-semibold">标准化级联规范：</span>
            一、二级分类决定大类资产归属，三级细分策略精准对齐投资绩效评估。
          </div>
        </div>

        {/* Center Column: Cascading Sub-Categories (L2 & L3) */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-purple-100">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
            <div>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-purple-100 text-purple-800 border border-purple-200">
                {selectedL1}
              </span>
              <h3 className="text-sm font-bold text-gray-900 inline-ml ml-2">
                二、三级分类细分树结构
              </h3>
            </div>
          </div>

          <div className="space-y-4">
            {Object.entries(CASCADING_CATEGORIES[selectedL1] || {}).map(([cat2, l3List]) => (
              <div key={cat2} className="p-4 rounded-xl border border-purple-100 bg-purple-50/20 hover:border-purple-200 transition-all">
                <div className="flex items-center space-x-2 mb-3">
                  <div className="w-2 h-2 rounded-full bg-purple-600" />
                  <h4 className="text-xs font-bold text-purple-900">{cat2}</h4>
                  <span className="text-[10px] text-purple-600 bg-purple-100 px-2 py-0.5 rounded-full font-mono">
                    {l3List.length} 个三级子项
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {l3List.map((cat3) => {
                    const count = getL3Count(selectedL1, cat2, cat3);

                    return (
                      <div
                        key={cat3}
                        className="bg-white p-2.5 rounded-lg border border-gray-100 flex items-center justify-between text-xs hover:border-purple-300 transition-all shadow-2xs"
                      >
                        <span className="text-gray-800 font-medium">{cat3}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 font-mono font-bold border border-purple-100">
                          {count} 专户
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Departments & Strategy Groups Mapping */}
          <div className="mt-6 pt-5 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200/80">
              <h5 className="text-xs font-bold text-gray-800 mb-2 flex items-center space-x-1.5">
                <Building className="w-3.5 h-3.5 text-purple-600" />
                <span>关联投资部门 ({DEPARTMENTS.length})</span>
              </h5>
              <div className="flex flex-wrap gap-1.5">
                {DEPARTMENTS.map(dept => (
                  <span key={dept} className="text-[11px] px-2 py-0.5 bg-white border border-gray-200 rounded-md text-gray-700">
                    {dept}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200/80">
              <h5 className="text-xs font-bold text-gray-800 mb-2 flex items-center space-x-1.5">
                <Tag className="w-3.5 h-3.5 text-indigo-600" />
                <span>策略小组分类 ({STRATEGY_GROUPS.length})</span>
              </h5>
              <div className="flex flex-wrap gap-1.5">
                {STRATEGY_GROUPS.map(grp => (
                  <span key={grp} className="text-[11px] px-2 py-0.5 bg-white border border-gray-200 rounded-md text-indigo-700 font-medium">
                    {grp}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
