import React from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid 
} from 'recharts';
import { Building2, PieChart as PieChartIcon, TrendingUp, ShieldAlert, Award, Layers } from 'lucide-react';
import { SpecialAccount } from '../types';

interface AnalysisDashboardProps {
  accounts: SpecialAccount[];
}

const PURPLE_COLORS = ['#6b1785', '#8d28ad', '#a842ca', '#c56be4', '#e6a8f5', '#4f1068'];

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ accounts }) => {
  // 1. Category L1 Distribution
  const l1Map: Record<string, number> = {};
  accounts.forEach(a => {
    l1Map[a.categoryL1] = (l1Map[a.categoryL1] || 0) + a.aum;
  });
  const categoryChartData = Object.entries(l1Map).map(([name, value]) => ({
    name,
    value: Number(value.toFixed(1))
  }));

  // 2. Internal vs External AUM
  const mgmtMap: Record<string, { count: number; aum: number }> = {
    '委内': { count: 0, aum: 0 },
    '委外': { count: 0, aum: 0 }
  };
  accounts.forEach(a => {
    const key = a.managementType || '委内';
    mgmtMap[key].count += 1;
    mgmtMap[key].aum += a.aum;
  });
  const mgmtChartData = [
    { name: '委内管理', 数量: mgmtMap['委内'].count, 规模亿: Number(mgmtMap['委内'].aum.toFixed(1)) },
    { name: '委外管理', 数量: mgmtMap['委外'].count, 规模亿: Number(mgmtMap['委外'].aum.toFixed(1)) }
  ];

  // 3. Department AUM & Count
  const deptMap: Record<string, number> = {};
  accounts.forEach(a => {
    deptMap[a.investDepartment] = (deptMap[a.investDepartment] || 0) + a.aum;
  });
  const deptChartData = Object.entries(deptMap).map(([dept, aum]) => ({
    department: dept,
    管理规模: Number(aum.toFixed(1))
  }));

  // Summary Metrics
  const totalAum = accounts.reduce((acc, cur) => acc + cur.aum, 0);
  const avgReturn = accounts.length > 0 
    ? (accounts.reduce((acc, cur) => acc + cur.cumulativeReturn, 0) / accounts.length).toFixed(2)
    : '0';
  const activeCount = accounts.filter(a => a.status === '在存').length;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-purple-100 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">在存专户占比</span>
            <div className="p-2 bg-purple-100 text-purple-700 rounded-xl">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-purple-950 font-mono mt-2">
            {activeCount} <span className="text-xs text-gray-500 font-sans">/ {accounts.length} 个</span>
          </div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1">
            在存运营率: {((activeCount / (accounts.length || 1)) * 100).toFixed(0)}%
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-purple-100 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">组合总资产规模 (AUM)</span>
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 font-mono mt-2">
            {totalAum.toFixed(1)} <span className="text-xs text-emerald-800 font-sans">亿元</span>
          </div>
          <div className="text-[11px] text-gray-500 mt-1">含委内及委外专户规模</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-purple-100 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">专户平均成立以来收益</span>
            <div className="p-2 bg-rose-100 text-rose-700 rounded-xl">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-2xl font-extrabold ${Number(avgReturn) >= 0 ? 'text-rose-600' : 'text-emerald-600'} font-mono mt-2`}>
            {Number(avgReturn) >= 0 ? '+' : ''}{avgReturn}%
          </div>
          <div className="text-[11px] text-purple-600 mt-1">全样本专户简单平均</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-purple-100 shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500">委外专户规模占比</span>
            <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-purple-950 font-mono mt-2">
            {mgmtMap['委外'].aum.toFixed(1)} <span className="text-xs text-gray-500 font-sans">亿元</span>
          </div>
          <div className="text-[11px] text-amber-600 font-medium mt-1">
            占比: {((mgmtMap['委外'].aum / (totalAum || 1)) * 100).toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category L1 Pie Chart */}
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-md space-y-3">
          <h3 className="text-sm font-bold text-purple-950 flex items-center space-x-2">
            <PieChartIcon className="w-4 h-4 text-purple-600" />
            <span>一级分类资产规模分布 (AUM 占比)</span>
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}亿`}
                >
                  {categoryChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PURPLE_COLORS[index % PURPLE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value} 亿元`} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department AUM Bar Chart */}
        <div className="bg-white p-5 rounded-2xl border border-purple-100 shadow-md space-y-3">
          <h3 className="text-sm font-bold text-purple-950 flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-purple-600" />
            <span>各投资部门专户管理规模对比 (亿元)</span>
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData} margin={{ top: 10, right: 10, left: -10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3e8ff" />
                <XAxis dataKey="department" tick={{ fontSize: 10, fill: '#6b1785' }} interval={0} angle={-15} textAnchor="end" />
                <YAxis tick={{ fontSize: 10, fill: '#6b1785' }} />
                <Tooltip formatter={(value) => `${value} 亿元`} />
                <Bar dataKey="管理规模" fill="#6b1785" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
