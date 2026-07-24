import React from 'react';
import {
  Building2,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export type NavTab = 'performance';

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  isCollapsed: boolean;
  setIsCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isCollapsed,
  setIsCollapsed,
}) => {
  const navItems = [
    {
      id: 'performance' as NavTab,
      label: '专户业绩分析',
      icon: TrendingUp,
      description: '54项全维度收益、基准、超额与风控指标'
    },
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
