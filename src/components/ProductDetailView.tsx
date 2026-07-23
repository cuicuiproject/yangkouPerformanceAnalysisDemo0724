import React, { useState, useMemo } from 'react';
import { SpecialAccount, AccountPerformanceData } from '../types';
import { generatePerformanceData } from '../utils/performanceData';
import { 
  ArrowLeft,
  TrendingUp, 
  BarChart2, 
  Calendar, 
  Building2, 
  Download, 
  ShieldAlert, 
  Award, 
  Activity, 
  Search, 
  ChevronLeft,
  ChevronRight, 
  SlidersHorizontal,
  Table
} from 'lucide-react';
import { ResponsiveContainer, ComposedChart, Line, Area, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import * as XLSX from 'xlsx';

interface ProductDetailViewProps {
  account: SpecialAccount;
  onBack: () => void;
}

type TabType = 'overview' | 'historyNav' | 'allMetrics';

// 9 Column Groups Definition for 54-Field Grid
interface ColumnGroupDef {
  key: string;
  title: string;
  colorBg: string;
  colorText: string;
  borderColor: string;
  cols: { key: keyof AccountPerformanceData; label: string; unit?: string }[];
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
    title: '超额回报(%)',
    colorBg: 'bg-blue-50',
    colorText: 'text-blue-900',
    borderColor: 'border-blue-200',
    cols: [
      { key: 'excessReturn1M', label: '近1月超额回报', unit: '%' },
      { key: 'excessReturn3M', label: '近3月超额回报', unit: '%' },
      { key: 'excessReturn6M', label: '近6月超额回报', unit: '%' },
      { key: 'excessReturn1Y', label: '近1年超额回报', unit: '%' },
      { key: 'excessReturnYTD', label: '今年以来超额回报', unit: '%' },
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

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  account,
  onBack
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [historySearch, setHistorySearch] = useState('');
  const [navPage, setNavPage] = useState(1);
  const [navPageSize, setNavPageSize] = useState(10);

  const handleSearchChange = (val: string) => {
    setHistorySearch(val);
    setNavPage(1);
  };

  // Performance metrics calculation
  const perfData = useMemo(() => {
    return generatePerformanceData(account);
  }, [account]);

  // Asset allocation mock chart data
  const assetAllocationData = useMemo(() => {
    const isEquity = account.categoryL1.includes('权益');
    const isBond = account.categoryL1.includes('固定收益') || account.categoryL1.includes('固收');

    if (isBond) {
      return [
        { name: '利率债/国债', value: 48.5, color: '#7e22ce' },
        { name: '信用债/企业债', value: 34.2, color: '#a855f7' },
        { name: '银行存款/买入返售', value: 11.3, color: '#3b82f6' },
        { name: '权益/股票(含可转债)', value: 6.0, color: '#10b981' }
      ];
    } else if (isEquity) {
      return [
        { name: '主板股票', value: 62.4, color: '#7e22ce' },
        { name: '创业板/科创板', value: 24.1, color: '#a855f7' },
        { name: '公募基金/ETF', value: 8.5, color: '#3b82f6' },
        { name: '现金与流动性工具', value: 5.0, color: '#10b981' }
      ];
    } else {
      return [
        { name: '固定收益类资产', value: 55.0, color: '#7e22ce' },
        { name: '权益类资产', value: 30.0, color: '#a855f7' },
        { name: '商品及衍生品', value: 10.0, color: '#3b82f6' },
        { name: '货币与存款', value: 5.0, color: '#10b981' }
      ];
    }
  }, [account]);

  // Top Holdings mock data
  const topHoldings = useMemo(() => {
    const isBond = account.categoryL1.includes('固收') || account.categoryL1.includes('固定收益');

    if (isBond) {
      return [
        { code: '220001.IB', name: '22国债01', type: '国债', weight: 14.8, navVal: (account.aum * 0.148).toFixed(2), returnContrib: '+0.42%' },
        { code: '210210.IB', name: '21国开10', type: '金融债', weight: 11.5, navVal: (account.aum * 0.115).toFixed(2), returnContrib: '+0.35%' },
        { code: '188022.SH', name: '22央企02', type: '企业债', weight: 8.4, navVal: (account.aum * 0.084).toFixed(2), returnContrib: '+0.28%' },
        { code: '10228001.IB', name: '22招商MTN001', type: '中期票据', weight: 6.2, navVal: (account.aum * 0.062).toFixed(2), returnContrib: '+0.19%' },
        { code: '113052.SH', name: '浙22转债', type: '可转债', weight: 4.1, navVal: (account.aum * 0.041).toFixed(2), returnContrib: '+0.15%' }
      ];
    }
    return [
      { code: '600519.SH', name: '贵州茅台', type: '食品饮料', weight: 8.9, navVal: (account.aum * 0.089).toFixed(2), returnContrib: '+1.12%' },
      { code: '300750.SZ', name: '宁德时代', type: '电力设备', weight: 7.4, navVal: (account.aum * 0.074).toFixed(2), returnContrib: '+0.85%' },
      { code: '600036.SH', name: '招商银行', type: '银行', weight: 5.6, navVal: (account.aum * 0.056).toFixed(2), returnContrib: '+0.48%' },
      { code: '000858.SZ', name: '五粮液', type: '食品饮料', weight: 4.8, navVal: (account.aum * 0.048).toFixed(2), returnContrib: '+0.36%' },
      { code: '601888.SH', name: '中国中免', type: '商贸零售', weight: 3.9, navVal: (account.aum * 0.039).toFixed(2), returnContrib: '+0.22%' }
    ];
  }, [account]);

  // Historical Daily NAV Sequence
  const historicalNavLogs = useMemo(() => {
    const logs = [];
    const baseNav = account.unitNav || 1.0520;

    for (let i = 0; i < 60; i++) {
      const d = new Date(2026, 6, 22 - i);
      const dateStr = d.toISOString().split('T')[0];
      const nav = Number((baseNav - i * 0.0012 + Math.sin(i * 0.8) * 0.003).toFixed(4));
      const cumNav = Number((nav * 1.05).toFixed(4));
      const dailyRet = Number((Math.sin(i * 1.5) * 0.22 + 0.05).toFixed(2));
      const bmDailyRet = Number((Math.sin(i * 1.5) * 0.15 + 0.02).toFixed(2));
      const excess = Number((dailyRet - bmDailyRet).toFixed(2));

      logs.push({
        date: dateStr,
        nav,
        cumNav,
        dailyRet,
        bmDailyRet,
        excess
      });
    }

    if (!historySearch) return logs;
    return logs.filter(l => l.date.includes(historySearch));
  }, [account, historySearch]);

  const paginatedNavLogs = useMemo(() => {
    const start = (navPage - 1) * navPageSize;
    return historicalNavLogs.slice(start, start + navPageSize);
  }, [historicalNavLogs, navPage, navPageSize]);

  const totalNavPages = Math.ceil(historicalNavLogs.length / navPageSize) || 1;

  // Line chart Net Value trend curve data with Excess Return (超额收益)
  const navChartTrend = useMemo(() => {
    const base = account.unitNav || 1.052;
    const points = [];
    const startDate = new Date(2025, 7, 27); // 2025-08-27
    const endDate = new Date(2026, 6, 22);   // 2026-07-22
    const totalDays = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24));
    const stepDays = 14;

    for (let d = 0; d <= totalDays; d += stepDays) {
      const pointDate = new Date(startDate.getTime() + d * 24 * 3600 * 1000);
      const dateStr = pointDate.toISOString().split('T')[0];
      const progress = d / totalDays;
      const sinWave = Math.sin(progress * Math.PI * 3) * 0.022;
      const prodNav = Number((1.0000 + progress * (base - 1.0000) + sinWave).toFixed(4));
      const bmNav = Number((1.0000 + progress * (base * 0.95 - 1.0000) + Math.sin(progress * Math.PI * 2) * 0.012).toFixed(4));
      const excessVal = Number((prodNav - bmNav).toFixed(4));
      const excessReturnPct = Number((excessVal * 100).toFixed(2));
      const excessReturnNav = Number((1 + excessVal).toFixed(4));

      points.push({
        date: dateStr,
        productNav: prodNav,
        benchmarkNav: bmNav,
        excessReturn: excessReturnPct,
        excessReturnNav: excessReturnNav
      });
    }

    const lastDateStr = endDate.toISOString().split('T')[0];
    if (points[points.length - 1].date !== lastDateStr) {
      const bmFinal = Number((base * 0.962).toFixed(4));
      const excessValFinal = Number((base - bmFinal).toFixed(4));
      points.push({
        date: lastDateStr,
        productNav: base,
        benchmarkNav: bmFinal,
        excessReturn: Number((excessValFinal * 100).toFixed(2)),
        excessReturnNav: Number((1 + excessValFinal).toFixed(4))
      });
    }

    return points;
  }, [account]);

  // Export Product Detail to Excel
  const handleExportProductExcel = () => {
    const infoRow = [
      { '字段名称': '专户代码', '数值/内容': account.accountCode },
      { '字段名称': '专户名称', '数值/内容': account.accountName },
      { '字段名称': '管理类型', '数值/内容': account.managementType },
      { '字段名称': '投资部门', '数值/内容': account.investDepartment },
      { '字段名称': '投资经理', '数值/内容': account.investManager },
      { '字段名称': '一级分类', '数值/内容': account.categoryL1 },
      { '字段名称': '二级分类', '数值/内容': account.categoryL2 },
      { '字段名称': '三级分类', '数值/内容': account.categoryL3 },
      { '字段名称': '资产规模(亿元)', '数值/内容': account.aum },
      { '字段名称': '最新单位净值', '数值/内容': account.unitNav },
      { '字段名称': '今年以来收益率(%)', '数值/内容': perfData.returnYTD },
      { '字段名称': '今年以来超额回报(%)', '数值/内容': perfData.excessReturnYTD },
      { '字段名称': '成立以来收益率(%)', '数值/内容': perfData.returnInception },
      { '字段名称': '夏普比率', '数值/内容': perfData.sharpeYTD },
      { '字段名称': '业绩比较基准', '数值/内容': account.benchmarkName }
    ];

    const workbook = XLSX.utils.book_new();
    const ws1 = XLSX.utils.json_to_sheet(infoRow);
    XLSX.utils.book_append_sheet(workbook, ws1, '专户基础档案');

    const ws2 = XLSX.utils.json_to_sheet(historicalNavLogs);
    XLSX.utils.book_append_sheet(workbook, ws2, '历史净值序列');

    XLSX.writeFile(workbook, `专户产品全景单页_${account.accountCode}_${account.accountName}.xlsx`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Top Navigation & Back Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 px-4 py-2 bg-white hover:bg-purple-50 text-purple-900 rounded-xl text-xs font-bold border border-purple-200 shadow-xs transition-all group"
        >
          <ArrowLeft className="w-4 h-4 text-purple-700 group-hover:-translate-x-0.5 transition-transform" />
          <span>返回专户业绩列表</span>
        </button>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportProductExcel}
            className="flex items-center space-x-1.5 px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>导出该产品完整单页报告</span>
          </button>
        </div>
      </div>

      {/* Main Banner Card */}
      <div className="bg-gradient-to-r from-purple-950 via-purple-900 to-indigo-950 text-white rounded-2xl p-6 shadow-xl border border-purple-800 relative">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <span className="px-2.5 py-0.5 rounded-lg bg-purple-800 text-purple-200 border border-purple-600 font-mono text-xs font-bold">
                {account.accountCode}
              </span>
              <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${
                account.status === '在存' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' :
                'bg-amber-500/20 text-amber-300 border border-amber-400/30'
              }`}>
                {account.status}
              </span>
              <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-purple-700/60 text-purple-200 border border-purple-500/40">
                {account.managementType}
              </span>
            </div>

            <h1 className="text-2xl font-bold text-white mt-2 tracking-tight">
              {account.accountName}
            </h1>

            <p className="text-xs text-purple-200/80 mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{account.investDepartment}</span>
              <span>·</span>
              <span>投资经理: <strong className="text-white">{account.investManager}</strong></span>
              <span>·</span>
              <span>分类: {account.categoryL1} / {account.categoryL2}</span>
              <span>·</span>
              <span>基准: {account.benchmarkName}</span>
            </p>
          </div>
        </div>

        {/* Quick Metrics KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-2.5 mt-5 pt-4 border-t border-purple-800/80 text-xs font-mono">
          <div className="bg-purple-900/60 p-2.5 rounded-xl border border-purple-700/40">
            <span className="text-[10px] text-purple-300 font-sans block">最新单位净值</span>
            <strong className="text-base text-white">{account.unitNav.toFixed(4)}</strong>
          </div>

          <div className="bg-purple-900/60 p-2.5 rounded-xl border border-purple-700/40">
            <span className="text-[10px] text-purple-300 font-sans block">资产规模(AUM)</span>
            <strong className="text-base text-purple-100">{account.aum} 亿元</strong>
          </div>

          <div className="bg-purple-900/60 p-2.5 rounded-xl border border-purple-700/40">
            <span className="text-[10px] text-purple-300 font-sans block">今年以来收益</span>
            <strong className={`text-base ${perfData.returnYTD >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {perfData.returnYTD >= 0 ? '+' : ''}{perfData.returnYTD}%
            </strong>
          </div>

          <div className="bg-purple-900/60 p-2.5 rounded-xl border border-purple-700/40">
            <span className="text-[10px] text-purple-300 font-sans block">今年以来超额回报</span>
            <strong className={`text-base ${perfData.excessReturnYTD >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {perfData.excessReturnYTD >= 0 ? '+' : ''}{perfData.excessReturnYTD}%
            </strong>
          </div>

          <div className="bg-purple-900/60 p-2.5 rounded-xl border border-purple-700/40">
            <span className="text-[10px] text-purple-300 font-sans block">成立以来收益</span>
            <strong className={`text-base ${perfData.returnInception >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {perfData.returnInception >= 0 ? '+' : ''}{perfData.returnInception}%
            </strong>
          </div>

          <div className="bg-purple-900/60 p-2.5 rounded-xl border border-purple-700/40">
            <span className="text-[10px] text-purple-300 font-sans block">夏普比率(YTD)</span>
            <strong className="text-base text-teal-300">{perfData.sharpeYTD}</strong>
          </div>

          <div className="bg-purple-900/60 p-2.5 rounded-xl border border-purple-700/40">
            <span className="text-[10px] text-purple-300 font-sans block">卡玛比率(YTD)</span>
            <strong className="text-base text-violet-300">{perfData.calmarYTD}</strong>
          </div>

          <div className="bg-purple-900/60 p-2.5 rounded-xl border border-purple-700/40">
            <span className="text-[10px] text-purple-300 font-sans block">年化波动率(YTD)</span>
            <strong className="text-base text-amber-300">{perfData.volatilityYTD}%</strong>
          </div>

          <div className="bg-purple-900/60 p-2.5 rounded-xl border border-purple-700/40">
            <span className="text-[10px] text-purple-300 font-sans block">最大回撤(YTD)</span>
            <strong className="text-base text-rose-300">{perfData.maxDrawdownYTD}%</strong>
          </div>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="flex border-b border-purple-200 bg-white rounded-xl shadow-xs p-1.5 overflow-x-auto space-x-1">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center space-x-1.5 py-2.5 px-4 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
            activeTab === 'overview'
              ? 'bg-purple-700 text-white shadow-xs'
              : 'text-gray-600 hover:text-purple-900 hover:bg-purple-50'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>业绩走势</span>
        </button>

        <button
          onClick={() => setActiveTab('historyNav')}
          className={`flex items-center space-x-1.5 py-2.5 px-4 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
            activeTab === 'historyNav'
              ? 'bg-purple-700 text-white shadow-xs'
              : 'text-gray-600 hover:text-purple-900 hover:bg-purple-50'
          }`}
        >
          <Table className="w-3.5 h-3.5" />
          <span>历史净值</span>
        </button>

        <button
          onClick={() => setActiveTab('allMetrics')}
          className={`flex items-center space-x-1.5 py-2.5 px-4 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
            activeTab === 'allMetrics'
              ? 'bg-purple-700 text-white shadow-xs'
              : 'text-gray-600 hover:text-purple-900 hover:bg-purple-50'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>绩效与风险</span>
        </button>
      </div>

      {/* TAB CONTENTS */}
      
      {/* TAB 1: 核心走势与KPI */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Trend Line Chart */}
          <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900 flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-purple-700" />
                  <span>专户净值与基准走势对比</span>
                </h3>
              </div>
              <span className="text-xs font-mono font-bold text-purple-900 bg-purple-50 px-3 py-1.5 rounded-xl border border-purple-200">
                最新净值: {account.unitNav.toFixed(4)}
              </span>
            </div>

            <div className="h-80 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={navChartTrend} margin={{ top: 10, right: 30, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="excessGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.03}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3e8ff" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#6b21a8' }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#6b21a8' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', fontSize: '11px', border: '1px solid #d8b4fe', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }} 
                    formatter={(value: any, name: string) => {
                      if (name.includes('超额')) {
                        const pct = ((Number(value) - 1) * 100).toFixed(2);
                        return [`${Number(pct) >= 0 ? '+' : ''}${pct}%`, name];
                      }
                      return [Number(value).toFixed(4), name];
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Area 
                    type="monotone" 
                    dataKey="excessReturnNav" 
                    name="超额回报 (%)" 
                    fill="url(#excessGradient)" 
                    stroke="#3b82f6" 
                    strokeWidth={1.5} 
                    dot={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="productNav" 
                    name={`${account.accountName} 专户净值`} 
                    stroke="#ef4444" 
                    strokeWidth={2.5} 
                    dot={false}
                    activeDot={{ r: 5 }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="benchmarkNav" 
                    name={`${account.benchmarkName || '业绩基准'}`} 
                    stroke="#2563eb" 
                    strokeWidth={2} 
                    strokeDasharray="4 4" 
                    dot={false}
                    activeDot={{ r: 5 }} 
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 历史净值序列 (Historical Daily NAV Sequence) */}
      {activeTab === 'historyNav' && (
        <div className="bg-white p-6 rounded-2xl border border-purple-100 shadow-xs space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-gray-900 flex items-center space-x-2">
                <Table className="w-4 h-4 text-purple-700" />
                <span>专户每日净值序列明细表</span>
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="按日期搜索 (YYYY-MM-DD)..."
                  value={historySearch}
                  onChange={e => handleSearchChange(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50/50"
                />
              </div>

              {/* Page Size Selector */}
              <div className="flex items-center space-x-1.5 text-xs text-gray-600">
                <span className="shrink-0 font-medium">每页:</span>
                <select
                  value={navPageSize}
                  onChange={e => {
                    setNavPageSize(Number(e.target.value));
                    setNavPage(1);
                  }}
                  className="px-2 py-1 text-xs rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                >
                  <option value={10}>10条/页</option>
                  <option value={15}>15条/页</option>
                  <option value={20}>20条/页</option>
                  <option value={50}>50条/页</option>
                </select>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto border border-gray-200 rounded-2xl">
            <table className="w-full text-left text-xs border-collapse font-mono">
              <thead className="bg-purple-50 text-purple-950 font-bold border-b border-purple-200">
                <tr>
                  <th className="p-3 font-sans">估值日期</th>
                  <th className="p-3 text-right">单位净值</th>
                  <th className="p-3 text-right font-sans">单日涨跌幅(%)</th>
                  <th className="p-3 text-right font-sans">基准单日涨跌(%)</th>
                  <th className="p-3 text-right font-sans">单日超额回报(%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {paginatedNavLogs.length > 0 ? (
                  paginatedNavLogs.map((log, idx) => (
                    <tr key={log.date} className={`hover:bg-purple-50/40 transition-colors ${idx % 2 === 1 ? 'bg-slate-50/40' : ''}`}>
                      <td className="p-3 font-bold text-purple-950">{log.date}</td>
                      <td className="p-3 text-right font-bold text-gray-900">{log.nav.toFixed(4)}</td>
                      <td className={`p-3 text-right font-bold ${log.dailyRet >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {log.dailyRet >= 0 ? '+' : ''}{log.dailyRet}%
                      </td>
                      <td className="p-3 text-right text-gray-600">{log.bmDailyRet}%</td>
                      <td className={`p-3 text-right font-bold ${log.excess >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {log.excess >= 0 ? '+' : ''}{log.excess}%
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400 font-sans">
                      未查询到匹配的历史净值记录
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Toolbar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-gray-600">
            <div>
              显示第 <span className="font-bold font-mono text-purple-900">{historicalNavLogs.length > 0 ? (navPage - 1) * navPageSize + 1 : 0}</span> - <span className="font-bold font-mono text-purple-900">{Math.min(navPage * navPageSize, historicalNavLogs.length)}</span> 条，共 <span className="font-bold font-mono text-purple-900">{historicalNavLogs.length}</span> 条记录
            </div>

            <div className="flex items-center space-x-1">
              <button
                type="button"
                disabled={navPage === 1}
                onClick={() => setNavPage(p => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-gray-200 bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-purple-50 hover:text-purple-900 transition-colors"
                title="上一页"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center space-x-1 px-2">
                {Array.from({ length: totalNavPages }, (_, i) => i + 1)
                  .filter(p => p === 1 || p === totalNavPages || Math.abs(p - navPage) <= 1)
                  .map((p, idx, arr) => {
                    const prev = arr[idx - 1];
                    const showEllipsis = prev && p - prev > 1;
                    return (
                      <React.Fragment key={p}>
                        {showEllipsis && <span className="text-gray-400 px-1">...</span>}
                        <button
                          type="button"
                          onClick={() => setNavPage(p)}
                          className={`w-7 h-7 rounded-lg font-mono text-xs font-semibold transition-colors ${
                            navPage === p
                              ? 'bg-purple-700 text-white shadow-2xs'
                              : 'bg-white border border-gray-200 text-gray-700 hover:bg-purple-50'
                          }`}
                        >
                          {p}
                        </button>
                      </React.Fragment>
                    );
                  })}
              </div>

              <button
                type="button"
                disabled={navPage >= totalNavPages}
                onClick={() => setNavPage(p => Math.min(totalNavPages, p + 1))}
                className="p-1.5 rounded-lg border border-gray-200 bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-purple-50 hover:text-purple-900 transition-colors"
                title="下一页"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: 绩效与风险 */}
      {activeTab === 'allMetrics' && (
        <div className="space-y-4">
          {COLUMN_GROUPS.map(grp => (
            <div key={grp.key} className="bg-white p-5 rounded-2xl border border-purple-100 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold px-3 py-1 rounded-lg ${grp.colorBg} ${grp.colorText} border ${grp.borderColor}`}>
                  {grp.title}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {grp.cols.map(col => {
                  const val = perfData[col.key];
                  const isReturn = grp.key === 'return' || grp.key === 'bmReturn' || grp.key === 'excess';

                  return (
                    <div key={col.key} className="bg-purple-50/30 p-3 rounded-xl border border-purple-100">
                      <div className="text-[11px] text-gray-500 truncate font-medium">{col.label}</div>
                      <div className="text-sm font-bold mt-1 font-mono text-gray-900">
                        {typeof val === 'number' ? (
                          isReturn ? (
                            <span className={val >= 0 ? 'text-rose-600' : 'text-emerald-600'}>
                              {val >= 0 ? '+' : ''}{val.toFixed(2)}%
                            </span>
                          ) : (
                            val.toFixed(2)
                          )
                        ) : (
                          val || '-'
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
