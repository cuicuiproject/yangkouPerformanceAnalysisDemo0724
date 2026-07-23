import React, { useState } from 'react';
import { 
  X, 
  Edit3, 
  Trash2, 
  TrendingUp, 
  Award, 
  Users, 
  Calendar, 
  Layers, 
  Briefcase, 
  Info, 
  ChevronRight, 
  Building2, 
  FileText,
  Activity,
  Maximize2
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { SpecialAccount } from '../types';

interface AccountDrawerProps {
  account: SpecialAccount | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (acc: SpecialAccount) => void;
  onDelete: (acc: SpecialAccount) => void;
}

export const AccountDrawer: React.FC<AccountDrawerProps> = ({
  account,
  isOpen,
  onClose,
  onEdit,
  onDelete
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'strategy' | 'personnel'>('overview');

  if (!isOpen || !account) {
    return null;
  }

  // Calculate days in existence
  const estDate = new Date(account.establishmentDate);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - estDate.getTime()) / (1000 * 3600 * 24));
  const estYears = (diffDays / 365).toFixed(1);

  // Generate mock historical return curve for recharts
  const returnTrendData = [
    { month: '01月', accountNav: 1.000, benchmarkNav: 1.000 },
    { month: '02月', accountNav: 1.021, benchmarkNav: 1.012 },
    { month: '03月', accountNav: 1.038, benchmarkNav: 1.020 },
    { month: '04月', accountNav: 1.065, benchmarkNav: 1.035 },
    { month: '05月', accountNav: 1.092, benchmarkNav: 1.048 },
    { month: '06月', accountNav: account.unitNav, benchmarkNav: 1 + (account.benchmarkReturn / 100) }
  ];

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-white shadow-2xl border-l border-purple-200 flex flex-col transform transition-transform duration-300 ease-in-out">
      {/* Top Drawer Header */}
      <div className="bg-gradient-to-r from-purple-900 via-purple-800 to-indigo-900 text-white p-5 shadow-md flex items-start justify-between relative overflow-hidden">
        <div className="absolute right-0 top-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
        <div>
          <div className="flex items-center space-x-2 mb-1.5">
            <span className="px-2 py-0.5 rounded-md bg-purple-500/30 text-purple-200 border border-purple-400/30 text-xs font-mono font-bold">
              {account.accountCode}
            </span>
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
              account.status === '在存' ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30' :
              account.status === '拟筹备' ? 'bg-amber-500/20 text-amber-200 border border-amber-400/30' :
              'bg-gray-500/20 text-gray-300 border border-gray-400/30'
            }`}>
              {account.status}
            </span>
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
              {account.managementType}
            </span>
          </div>
          <h2 className="text-lg font-bold text-white tracking-tight leading-tight">
            {account.accountName}
          </h2>
          <p className="text-xs text-purple-300/90 mt-1 flex items-center space-x-2">
            <span>{account.investDepartment}</span>
            <span>•</span>
            <span>经理: {account.investManager}</span>
          </p>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 text-purple-200 hover:text-white hover:bg-purple-700/50 rounded-lg transition-all"
          title="关闭右侧分析面板"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Drawer Navigation Tabs */}
      <div className="flex border-b border-purple-100 bg-purple-50/50 px-4 pt-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center space-x-1.5 py-2.5 px-4 text-xs font-semibold border-b-2 transition-all ${
            activeTab === 'overview'
              ? 'border-purple-600 text-purple-900 bg-white rounded-t-lg shadow-xs'
              : 'border-transparent text-gray-500 hover:text-purple-700'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>核心表现与KPI</span>
        </button>
        <button
          onClick={() => setActiveTab('strategy')}
          className={`flex items-center space-x-1.5 py-2.5 px-4 text-xs font-semibold border-b-2 transition-all ${
            activeTab === 'strategy'
              ? 'border-purple-600 text-purple-900 bg-white rounded-t-lg shadow-xs'
              : 'border-transparent text-gray-500 hover:text-purple-700'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>多级分类与基准</span>
        </button>
        <button
          onClick={() => setActiveTab('personnel')}
          className={`flex items-center space-x-1.5 py-2.5 px-4 text-xs font-semibold border-b-2 transition-all ${
            activeTab === 'personnel'
              ? 'border-purple-600 text-purple-900 bg-white rounded-t-lg shadow-xs'
              : 'border-transparent text-gray-500 hover:text-purple-700'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>人员架构与节点</span>
        </button>
      </div>

      {/* Drawer Main Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-purple-50/20">
        {activeTab === 'overview' && (
          <div className="space-y-5">
            {/* 4 Metric Tile Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-3.5 rounded-xl border border-purple-100 shadow-xs">
                <span className="text-[11px] font-medium text-gray-500">最新单位净值</span>
                <div className="text-xl font-bold text-purple-900 font-mono mt-0.5">
                  {account.unitNav.toFixed(4)}
                </div>
                <div className="text-[10px] text-purple-600 mt-1">更新时间: {account.updatedAt}</div>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-purple-100 shadow-xs">
                <span className="text-[11px] font-medium text-gray-500">累计收益率</span>
                <div className={`text-xl font-bold ${account.cumulativeReturn >= 0 ? 'text-rose-600' : 'text-emerald-600'} font-mono mt-0.5`}>
                  {account.cumulativeReturn >= 0 ? '+' : ''}{account.cumulativeReturn}%
                </div>
                <div className="text-[10px] text-gray-500 mt-1">成立以来累计</div>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-purple-100 shadow-xs">
                <span className="text-[11px] font-medium text-gray-500">超额回报</span>
                <div className={`text-xl font-bold ${account.excessReturn >= 0 ? 'text-rose-600' : 'text-emerald-600'} font-mono mt-0.5`}>
                  {account.excessReturn >= 0 ? '+' : ''}{account.excessReturn}%
                </div>
                <div className="text-[10px] text-gray-500 mt-1">超越业绩基准</div>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-purple-100 shadow-xs">
                <span className="text-[11px] font-medium text-gray-500">资产规模 (AUM)</span>
                <div className="text-xl font-bold text-purple-900 font-mono mt-0.5">
                  {account.aum} 亿元
                </div>
                <div className="text-[10px] text-gray-500 mt-1">风险等级: {account.riskLevel}</div>
              </div>
            </div>

            {/* Performance Trend Chart */}
            <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-purple-950 flex items-center space-x-1.5">
                  <Activity className="w-4 h-4 text-purple-600" />
                  <span>专户净值 vs 业绩比较基准走势</span>
                </h3>
                <span className="text-[10px] text-purple-600 bg-purple-50 px-2 py-0.5 rounded border border-purple-100">
                  模拟近半年增长
                </span>
              </div>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={returnTrendData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3e8ff" />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#6b21a8' }} />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10, fill: '#6b21a8' }} />
                    <Tooltip contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', fontSize: '11px', border: '1px solid #d8b4fe' }} />
                    <Line type="monotone" dataKey="accountNav" name="专户净值" stroke="#7e22ce" strokeWidth={2.5} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="benchmarkNav" name="基准指数" stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="4 4" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Lifecycle card */}
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-xl border border-purple-200">
              <h4 className="text-xs font-bold text-purple-900 mb-2 flex items-center space-x-1.5">
                <Calendar className="w-4 h-4 text-purple-700" />
                <span>专户生命周期与节点评估</span>
              </h4>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-gray-500 block text-[11px]">成立日期</span>
                  <span className="font-semibold text-purple-950 font-mono">{account.establishmentDate}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">评价开始日期</span>
                  <span className="font-semibold text-purple-950 font-mono">{account.evaluationStartDate}</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">已运作天数</span>
                  <span className="font-semibold text-purple-800 font-mono">{diffDays} 天</span>
                </div>
                <div>
                  <span className="text-gray-500 block text-[11px]">存续年限</span>
                  <span className="font-semibold text-purple-800 font-mono">{estYears} 年</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'strategy' && (
          <div className="space-y-4">
            {/* Cascading Flow Diagram */}
            <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-xs">
              <h3 className="text-xs font-bold text-purple-950 mb-3 flex items-center space-x-1.5">
                <Layers className="w-4 h-4 text-purple-600" />
                <span>三级业务属性分类链</span>
              </h3>
              <div className="flex items-center justify-between bg-purple-50 p-3 rounded-xl border border-purple-200/60 text-xs">
                <div className="text-center flex-1">
                  <span className="text-[10px] text-purple-500 block font-semibold">一级分类</span>
                  <span className="font-bold text-purple-900 mt-0.5 block">{account.categoryL1}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-purple-400 shrink-0" />
                <div className="text-center flex-1">
                  <span className="text-[10px] text-purple-500 block font-semibold">二级分类</span>
                  <span className="font-bold text-purple-900 mt-0.5 block">{account.categoryL2}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-purple-400 shrink-0" />
                <div className="text-center flex-1">
                  <span className="text-[10px] text-purple-500 block font-semibold">三级分类</span>
                  <span className="font-bold text-purple-900 mt-0.5 block">{account.categoryL3}</span>
                </div>
              </div>
            </div>

            {/* Strategy & Benchmark Detail Box */}
            <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-xs space-y-3 text-xs">
              <div>
                <span className="text-gray-500 block text-[11px]">策略代码与分组</span>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="font-mono font-bold text-purple-900 bg-purple-100 px-2 py-0.5 rounded border border-purple-200">
                    {account.strategyCode}
                  </span>
                  <span className="text-purple-700 bg-purple-50 px-2 py-0.5 rounded font-medium">
                    归属: {account.strategyGroup}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <span className="text-gray-500 block text-[11px]">业绩比较基准名称</span>
                <span className="font-semibold text-purple-950 mt-1 block bg-gray-50 p-2 rounded-lg border border-gray-200">
                  {account.benchmarkName}
                </span>
                <span className="text-[10px] text-gray-400 mt-1 block">
                  基准代码: <code className="text-purple-700">{account.benchmarkCode}</code>
                </span>
              </div>

              {account.managementType === '委外' && (
                <div className="pt-2 border-t border-gray-100 bg-purple-50/50 p-2.5 rounded-lg border border-purple-200">
                  <span className="text-purple-800 font-semibold block text-[11px]">委外管理人信息</span>
                  <span className="font-bold text-purple-950 mt-0.5 block">{account.managerName || '未指定'}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'personnel' && (
          <div className="space-y-4">
            {/* Personnel Breakdown */}
            <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-xs space-y-3.5 text-xs">
              <h3 className="text-xs font-bold text-purple-950 flex items-center space-x-1.5">
                <Users className="w-4 h-4 text-purple-600" />
                <span>组织架构与人员映射</span>
              </h3>

              <div className="flex items-start space-x-3 bg-purple-50/60 p-3 rounded-lg border border-purple-100">
                <Building2 className="w-5 h-5 text-purple-600 mt-0.5" />
                <div>
                  <span className="text-gray-500 text-[11px] block">所属投资部门</span>
                  <span className="font-bold text-purple-950 text-sm">{account.investDepartment}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                  <span className="text-gray-500 text-[11px] block">投资经理 (如多人逗号分隔)</span>
                  <span className="font-bold text-purple-900 mt-1 block">{account.investManager}</span>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                  <span className="text-gray-500 text-[11px] block">研究员</span>
                  <span className="font-bold text-purple-900 mt-1 block">{account.researcher || '暂未绑定'}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100">
                <span className="text-gray-500 text-[11px] block">备注与风险提示说明</span>
                <p className="text-gray-700 bg-amber-50/50 text-xs p-2.5 rounded-lg border border-amber-200/60 mt-1 leading-relaxed">
                  {account.remarks || '暂无特别备注事项。数据经系统自动化合规校验通过。'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Drawer Bottom Actions */}
      <div className="p-4 bg-white border-t border-purple-100 flex items-center justify-between">
        <button
          onClick={() => onDelete(account)}
          className="flex items-center space-x-1 px-3 py-2 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg text-xs font-semibold border border-rose-200 transition-all"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>删除此专户</span>
        </button>

        <div className="flex items-center space-x-2">
          <button
            onClick={onClose}
            className="px-3.5 py-2 text-gray-600 hover:bg-gray-100 rounded-lg text-xs font-medium transition-all"
          >
            关闭
          </button>
          <button
            onClick={() => {
              onClose();
              onEdit(account);
            }}
            className="flex items-center space-x-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>编辑基础信息</span>
          </button>
        </div>
      </div>
    </div>
  );
};
