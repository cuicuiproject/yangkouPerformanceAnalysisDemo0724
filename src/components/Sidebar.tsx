import React from 'react';
import { 
  Building2, 
  Table, 
  PieChart, 
  TrendingUp,
  Layers,
  BarChart2,
  Target,
  BookOpen, 
  Settings, 
  ChevronLeft, 
  ChevronRight, 
  FolderTree
} from 'lucide-react';

export type NavTab = 'accounts' | 'analytics' | 'performance' | 'categoryPerformance' | 'benchmarkPerformance' | 'benchmarkProduct' | 'dictionary' | 'benchmarks' | 'settings';

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  isCollapsed: boolean;
  setIsCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  totalAccountsCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isCollapsed,
  setIsCollapsed,
  totalAccountsCount
}) => {
  const navItems = [
    {
      id: 'accounts' as NavTab,
      label: '专户基础信息维护',
      icon: Table,
      description: '多条件检索、三级分类级联、录入与维护'
    },
    {
      id: 'analytics' as NavTab,
      label: '组合与全盘分析',
      icon: PieChart,
      description: '规模分布、部门对比与分类占比'
    },
    {
      id: 'performance' as NavTab,
      label: '专户业绩分析',
      icon: TrendingUp,
      description: '54项全维度收益、基准、超额与风控指标'
    },
    {
      id: 'categoryPerformance' as NavTab,
      label: '分类业绩分析',
      icon: Layers,
      description: '一二三级分类下钻、委内外视角与自定义区间重算'
    },
    {
      id: 'benchmarkPerformance' as NavTab,
      label: '业绩基准分析',
      icon: BarChart2,
      description: '基准业绩横向对比、相关性热力图与分类覆盖穿透'
    },
    {
      id: 'benchmarkProduct' as NavTab,
      label: '基准产品分析',
      icon: Target,
      description: '基准与产品挂靠穿透、分布集中度与业绩一致性'
    },
    {
      id: 'dictionary' as NavTab,
      label: '分类与策略字典',
      icon: FolderTree,
      description: '一二三级标准化字典及策略小组归属'
    },
    {
      id: 'benchmarks' as NavTab,
      label: '业绩比较基准库',
      icon: BookOpen,
      description: '基准代码、名称及成分配比管理'
    },
    {
      id: 'settings' as NavTab,
      label: '系统与权限配置',
      icon: Settings,
      description: '数据导入导出参数及权限设置'
    }
  ];

  return (
    <aside
      className={`bg-white text-gray-800 flex flex-col border-r border-purple-100 shadow-sm transition-all duration-300 relative z-30 shrink-0 ${
        isCollapsed ? 'w-16' : 'w-52'
      }`}
    >
      {/* Sidebar Header Branding */}
      <div className="h-16 flex items-center justify-between px-3 border-b border-purple-100 bg-white">
        {!isCollapsed && (
          <div className="flex items-center space-x-2 overflow-hidden">
            <div className="w-8 h-8 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center shrink-0 shadow-xs">
              <Building2 className="w-4 h-4 text-purple-700" />
            </div>
            <div className="truncate">
              <h1 className="text-xs font-bold text-gray-900 tracking-tight leading-none truncate">
                专户管理系统
              </h1>
            </div>
          </div>
        )}

        {isCollapsed && (
          <div className="w-full flex justify-center">
            <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center shadow-xs">
              <Building2 className="w-5 h-5 text-purple-700" />
            </div>
          </div>
        )}

        {/* Toggle Collapse Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={`p-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 transition-all ${
            isCollapsed ? 'mx-auto' : ''
          }`}
          title={isCollapsed ? '展开左侧导航菜单' : '收起左侧导航菜单'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Main Navigation Items */}
      <div className="flex-1 overflow-y-auto py-4 px-2 space-y-1.5">
        {!isCollapsed && (
          <div className="px-3 pb-2 text-[10px] font-bold text-purple-900 uppercase tracking-wider">
            核心功能导航
          </div>
        )}

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group relative ${
                isActive
                  ? 'bg-purple-600 text-white shadow-xs border border-purple-700'
                  : 'text-gray-700 hover:bg-purple-50 hover:text-purple-950'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-purple-700 group-hover:text-purple-900'}`} />
              
              {!isCollapsed && (
                <div className="ml-3 flex-1 text-left truncate">
                  <span className="truncate block font-semibold">{item.label}</span>
                </div>
              )}

              {/* Tooltip when collapsed */}
              {isCollapsed && (
                <div className="absolute left-16 bg-gray-900 text-white text-xs px-2.5 py-1.5 rounded-lg border border-gray-700 shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </aside>
  );
};
