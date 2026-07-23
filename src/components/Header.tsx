import React from 'react';
import { 
  Plus, 
  FileSpreadsheet, 
  Download, 
  PanelRightOpen, 
  PanelRightClose, 
  ShieldAlert
} from 'lucide-react';
import { NavTab } from './Sidebar';

interface HeaderProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  totalAccounts: number;
  filteredAccounts: number;
  totalAum: number;
  selectedCount: number;
  isRightDrawerOpen: boolean;
  setIsRightDrawerOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onOpenCreate: () => void;
  onOpenImport: () => void;
  onExport: () => void;
  onBatchDelete: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  totalAccounts,
  filteredAccounts,
  totalAum,
  selectedCount,
  isRightDrawerOpen,
  setIsRightDrawerOpen,
  onOpenCreate,
  onOpenImport,
  onExport,
  onBatchDelete
}) => {
  const getTabTitle = () => {
    switch (activeTab) {
      case 'accounts':
        return '专户基础信息维护';
      case 'analytics':
        return '全盘组合深度分析';
      case 'performance':
        return '专户业绩分析';
      case 'categoryPerformance':
        return '分类业绩分析';
      case 'benchmarkPerformance':
        return '业绩基准分析';
      case 'benchmarkProduct':
        return '基准产品分析';
      case 'dictionary':
        return '分类与策略字典';
      case 'benchmarks':
        return '业绩比较基准库';
      case 'settings':
        return '系统与权限配置';
      default:
        return '专户管理';
    }
  };

  if (activeTab === 'performance') {
    return null;
  }

  return (
    <header className="bg-white text-gray-900 border-b border-purple-100 shadow-xs sticky top-0 z-20 shrink-0">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Left Tab Title */}
          <div className="flex items-center space-x-3">
            <h1 className="text-lg font-bold tracking-tight text-gray-900 font-sans">
              {getTabTitle()}
            </h1>
          </div>

          {/* Center Quick Stats Bar */}
          <div className="hidden xl:flex items-center space-x-5 text-xs bg-purple-50/70 px-4 py-1.5 rounded-xl border border-purple-100 shadow-2xs">
            <div>
              <span className="text-gray-600">总专户: </span>
              <span className="font-bold text-gray-900 text-xs ml-1">{totalAccounts} 条</span>
            </div>
            <div className="w-px h-3.5 bg-purple-200" />
            <div>
              <span className="text-gray-600">筛选结果: </span>
              <span className="font-bold text-purple-800 text-xs ml-1">{filteredAccounts} 条</span>
            </div>
            <div className="w-px h-3.5 bg-purple-200" />
            <div>
              <span className="text-gray-600">管理总规模: </span>
              <span className="font-bold text-emerald-700 text-xs ml-1">{totalAum.toFixed(1)} 亿元</span>
            </div>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center space-x-2 shrink-0 flex-wrap gap-y-2">
            {/* Batch Delete Option */}
            {selectedCount > 0 && (
              <button
                onClick={onBatchDelete}
                className="flex items-center space-x-1 bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1 rounded-lg text-xs font-medium transition-all border border-rose-500 shadow-xs"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>删除({selectedCount})</span>
              </button>
            )}

            {/* Import / Export dropdowns */}
            <button
              onClick={onOpenImport}
              className="flex items-center space-x-1 bg-purple-50 hover:bg-purple-100 text-purple-900 px-2.5 py-1 rounded-lg text-xs font-medium border border-purple-200 transition-all shadow-xs"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-purple-700" />
              <span className="hidden sm:inline">导入</span>
            </button>

            <button
              onClick={onExport}
              className="flex items-center space-x-1 bg-purple-50 hover:bg-purple-100 text-purple-900 px-2.5 py-1 rounded-lg text-xs font-medium border border-purple-200 transition-all shadow-xs"
            >
              <Download className="w-3.5 h-3.5 text-purple-700" />
              <span className="hidden sm:inline">导出</span>
            </button>

            {/* Create record */}
            <button
              onClick={onOpenCreate}
              className="flex items-center space-x-1 bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded-lg text-xs font-semibold shadow-xs transition-all transform active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新增专户</span>
            </button>

            {/* Right Drawer Toggle */}
            <button
              onClick={() => setIsRightDrawerOpen(!isRightDrawerOpen)}
              className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all border shadow-xs ${
                isRightDrawerOpen
                  ? 'bg-purple-600 text-white font-bold border-purple-700'
                  : 'bg-purple-50 text-purple-900 hover:bg-purple-100 border-purple-200'
              }`}
              title={isRightDrawerOpen ? '关闭右侧分析面板' : '展开右侧分析面板'}
            >
              {isRightDrawerOpen ? (
                <>
                  <PanelRightClose className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">收起侧栏</span>
                </>
              ) : (
                <>
                  <PanelRightOpen className="w-3.5 h-3.5 text-purple-700" />
                  <span className="hidden sm:inline">右侧分析</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
