import React, { useState } from 'react';
import { 
  Search, 
  RotateCcw, 
  ChevronDown, 
  ChevronUp, 
  Filter, 
  Layers, 
  Calendar, 
  UserCheck, 
  Building,
  Sparkles
} from 'lucide-react';
import { FilterState } from '../types';
import { CASCADING_CATEGORIES, DEPARTMENTS } from '../data/initialData';

interface SearchFilterProps {
  filterState: FilterState;
  setFilterState: React.Dispatch<React.SetStateAction<FilterState>>;
  onReset: () => void;
  resultCount: number;
}

export const SearchFilter: React.FC<SearchFilterProps> = ({
  filterState,
  setFilterState,
  onReset,
  resultCount
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  // Derived options for cascading categories
  const level1Options = Object.keys(CASCADING_CATEGORIES);
  const level2Options = filterState.categoryL1 && CASCADING_CATEGORIES[filterState.categoryL1]
    ? Object.keys(CASCADING_CATEGORIES[filterState.categoryL1])
    : [];
  const level3Options = filterState.categoryL1 && filterState.categoryL2 && CASCADING_CATEGORIES[filterState.categoryL1]?.[filterState.categoryL2]
    ? CASCADING_CATEGORIES[filterState.categoryL1][filterState.categoryL2]
    : [];

  const handleL1Change = (val: string) => {
    setFilterState(prev => ({
      ...prev,
      categoryL1: val,
      categoryL2: '',
      categoryL3: ''
    }));
  };

  const handleL2Change = (val: string) => {
    setFilterState(prev => ({
      ...prev,
      categoryL2: val,
      categoryL3: ''
    }));
  };

  const handleL3Change = (val: string) => {
    setFilterState(prev => ({
      ...prev,
      categoryL3: val
    }));
  };

  // Check how many filters are active
  const activeFiltersCount = [
    filterState.keyword,
    filterState.accountCode,
    filterState.accountName,
    filterState.investDepartment,
    filterState.investManager,
    filterState.managementType,
    filterState.categoryL1,
    filterState.categoryL2,
    filterState.categoryL3,
    filterState.strategyCode,
    filterState.benchmarkKeyword,
    filterState.status,
    filterState.startDate,
    filterState.endDate
  ].filter(Boolean).length;

  return (
    <div className="bg-white rounded-2xl border border-purple-100 shadow-md p-4 transition-all mb-5">
      {/* Primary Search Bar Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Keyword Search */}
        <div className="relative flex-1 min-w-[280px]">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-purple-400" />
          <input
            type="text"
            value={filterState.keyword}
            onChange={(e) => setFilterState(prev => ({ ...prev, keyword: e.target.value }))}
            placeholder="快捷搜索专户代码、名称、经理、基准名称..."
            className="w-full pl-10 pr-4 py-2 bg-purple-50/50 border border-purple-200 rounded-xl text-xs sm:text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition-all placeholder:text-gray-400"
          />
          {filterState.keyword && (
            <button
              onClick={() => setFilterState(prev => ({ ...prev, keyword: '' }))}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-purple-400 hover:text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded-md"
            >
              清除
            </button>
          )}
        </div>

        {/* Cascading Category Quick Selectors (Always visible top 3) */}
        <div className="flex items-center space-x-2">
          {/* L1 Category */}
          <div className="relative">
            <select
              value={filterState.categoryL1}
              onChange={(e) => handleL1Change(e.target.value)}
              className="appearance-none bg-purple-50 border border-purple-200 text-purple-900 text-xs rounded-xl px-3 py-2 pr-7 font-medium focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
            >
              <option value="">一级分类 (全部)</option>
              {level1Options.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-purple-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* L2 Category */}
          <div className="relative">
            <select
              value={filterState.categoryL2}
              onChange={(e) => handleL2Change(e.target.value)}
              disabled={!filterState.categoryL1}
              className="appearance-none bg-purple-50 border border-purple-200 text-purple-900 text-xs rounded-xl px-3 py-2 pr-7 font-medium focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">二级分类 (全部)</option>
              {level2Options.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-purple-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* L3 Category */}
          <div className="relative">
            <select
              value={filterState.categoryL3}
              onChange={(e) => handleL3Change(e.target.value)}
              disabled={!filterState.categoryL2}
              className="appearance-none bg-purple-50 border border-purple-200 text-purple-900 text-xs rounded-xl px-3 py-2 pr-7 font-medium focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <option value="">三级分类 (全部)</option>
              {level3Options.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-purple-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Action Toggle & Reset Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
              isExpanded
                ? 'bg-purple-100 text-purple-800 border-purple-300'
                : 'bg-white text-purple-700 border-purple-200 hover:bg-purple-50'
            }`}
          >
            <Filter className="w-3.5 h-3.5 text-purple-600" />
            <span>多条件高级筛选</span>
            {activeFiltersCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-purple-600 text-white text-[10px] flex items-center justify-center font-bold">
                {activeFiltersCount}
              </span>
            )}
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={onReset}
            className="flex items-center space-x-1 px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-medium border border-gray-200 transition-all"
            title="重置所有筛选条件"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>重置</span>
          </button>
        </div>
      </div>

      {/* Expanded Multi-Condition Grid */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-purple-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-purple-50/30 p-3.5 rounded-xl">
          {/* 专户代码精确/模糊 */}
          <div>
            <label className="block text-[11px] font-semibold text-purple-900 mb-1">
              专户代码
            </label>
            <input
              type="text"
              value={filterState.accountCode}
              onChange={(e) => setFilterState(prev => ({ ...prev, accountCode: e.target.value }))}
              placeholder="例如: YK8001"
              className="w-full px-2.5 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>

          {/* 专户名称 */}
          <div>
            <label className="block text-[11px] font-semibold text-purple-900 mb-1">
              专户名称
            </label>
            <input
              type="text"
              value={filterState.accountName}
              onChange={(e) => setFilterState(prev => ({ ...prev, accountName: e.target.value }))}
              placeholder="关键字，如: 固收增强"
              className="w-full px-2.5 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>

          {/* 投资部门 */}
          <div>
            <label className="block text-[11px] font-semibold text-purple-900 mb-1">
              投资部门
            </label>
            <select
              value={filterState.investDepartment}
              onChange={(e) => setFilterState(prev => ({ ...prev, investDepartment: e.target.value }))}
              className="w-full px-2.5 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
            >
              <option value="">全部部门</option>
              {DEPARTMENTS.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* 投资经理 */}
          <div>
            <label className="block text-[11px] font-semibold text-purple-900 mb-1">
              投资经理
            </label>
            <input
              type="text"
              value={filterState.investManager}
              onChange={(e) => setFilterState(prev => ({ ...prev, investManager: e.target.value }))}
              placeholder="如: 张永建 / 李瑞"
              className="w-full px-2.5 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>

          {/* 策略代码 */}
          <div>
            <label className="block text-[11px] font-semibold text-purple-900 mb-1">
              策略代码
            </label>
            <input
              type="text"
              value={filterState.strategyCode}
              onChange={(e) => setFilterState(prev => ({ ...prev, strategyCode: e.target.value }))}
              placeholder="例如: ST-FI-01"
              className="w-full px-2.5 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>

          {/* 业绩比较基准名称/代码 */}
          <div>
            <label className="block text-[11px] font-semibold text-purple-900 mb-1">
              业绩比较基准 / 代码
            </label>
            <input
              type="text"
              value={filterState.benchmarkKeyword}
              onChange={(e) => setFilterState(prev => ({ ...prev, benchmarkKeyword: e.target.value }))}
              placeholder="如: 中债 / 沪深300"
              className="w-full px-2.5 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
            />
          </div>

          {/* 委内委外 */}
          <div>
            <label className="block text-[11px] font-semibold text-purple-900 mb-1">
              委外委内属性
            </label>
            <select
              value={filterState.managementType}
              onChange={(e) => setFilterState(prev => ({ ...prev, managementType: e.target.value }))}
              className="w-full px-2.5 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
            >
              <option value="">全部属性</option>
              <option value="委内">委内管理</option>
              <option value="委外">委外管理</option>
            </select>
          </div>

          {/* 运行状态 */}
          <div>
            <label className="block text-[11px] font-semibold text-purple-900 mb-1">
              专户状态
            </label>
            <select
              value={filterState.status}
              onChange={(e) => setFilterState(prev => ({ ...prev, status: e.target.value }))}
              className="w-full px-2.5 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
            >
              <option value="">全部状态</option>
              <option value="在存">在存</option>
              <option value="拟筹备">拟筹备</option>
              <option value="清算中">清算中</option>
              <option value="已终止">已终止</option>
            </select>
          </div>

          {/* 日期类型与时间范围 */}
          <div className="sm:col-span-2 lg:col-span-4 border-t border-purple-200/60 pt-2.5 mt-1 flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-2">
              <Calendar className="w-3.5 h-3.5 text-purple-600" />
              <span className="text-xs font-semibold text-purple-900">日期范围筛选:</span>
              <select
                value={filterState.dateType}
                onChange={(e) => setFilterState(prev => ({ ...prev, dateType: e.target.value as any }))}
                className="bg-white border border-purple-200 rounded-lg text-xs px-2 py-1 font-medium text-purple-900"
              >
                <option value="establishmentDate">成立日 (Establishment Date)</option>
                <option value="evaluationStartDate">评价开始日 (Evaluation Date)</option>
              </select>
            </div>

            <div className="flex items-center space-x-2 text-xs text-gray-600">
              <input
                type="date"
                value={filterState.startDate}
                onChange={(e) => setFilterState(prev => ({ ...prev, startDate: e.target.value }))}
                className="bg-white border border-purple-200 rounded-lg px-2 py-1 focus:ring-2 focus:ring-purple-500 focus:outline-none text-xs"
              />
              <span>至</span>
              <input
                type="date"
                value={filterState.endDate}
                onChange={(e) => setFilterState(prev => ({ ...prev, endDate: e.target.value }))}
                className="bg-white border border-purple-200 rounded-lg px-2 py-1 focus:ring-2 focus:ring-purple-500 focus:outline-none text-xs"
              />
            </div>

            {/* Quick Active Tags */}
            <div className="ml-auto text-xs text-purple-700 flex items-center space-x-1 font-medium">
              <span>符合筛选的专户:</span>
              <span className="bg-purple-600 text-white font-bold px-2 py-0.5 rounded-md">
                {resultCount} 个
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
