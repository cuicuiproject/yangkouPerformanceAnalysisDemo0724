import React, { useState } from 'react';
import { 
  ArrowUpDown, 
  Eye, 
  Edit, 
  Trash2, 
  Calendar, 
  Building, 
  Layers, 
  UserCheck, 
  CheckCircle2, 
  AlertCircle,
  MoreHorizontal
} from 'lucide-react';
import { SpecialAccount } from '../types';

interface AccountTableProps {
  accounts: SpecialAccount[];
  selectedIds: string[];
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  onViewDrawer: (acc: SpecialAccount) => void;
  onEdit: (acc: SpecialAccount) => void;
  onDelete: (acc: SpecialAccount) => void;
  activeDrawerAccountId?: string;
}

type SortField = 'accountCode' | 'accountName' | 'aum' | 'unitNav' | 'establishmentDate' | 'cumulativeReturn';
type SortOrder = 'asc' | 'desc';

export const AccountTable: React.FC<AccountTableProps> = ({
  accounts,
  selectedIds,
  setSelectedIds,
  onViewDrawer,
  onEdit,
  onDelete,
  activeDrawerAccountId
}) => {
  const [sortField, setSortField] = useState<SortField>('accountCode');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Sorting
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedAccounts = [...accounts].sort((a, b) => {
    let valA: any = a[sortField];
    let valB: any = b[sortField];

    if (typeof valA === 'string') {
      valA = valA.toLowerCase();
      valB = valB.toLowerCase();
    }

    if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sortedAccounts.length / pageSize) || 1;
  const paginatedAccounts = sortedAccounts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Checkbox Selection
  const allSelected = paginatedAccounts.length > 0 && paginatedAccounts.every(a => selectedIds.includes(a.id));
  const toggleSelectAll = () => {
    if (allSelected) {
      const pageIds = paginatedAccounts.map(a => a.id);
      setSelectedIds(prev => prev.filter(id => !pageIds.includes(id)));
    } else {
      const pageIds = paginatedAccounts.map(a => a.id);
      setSelectedIds(prev => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-purple-100 shadow-lg overflow-hidden flex flex-col">
      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[1100px]">
          <thead>
            <tr className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white text-xs font-semibold">
              <th className="py-3.5 px-4 w-12 text-center">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleSelectAll}
                  className="rounded border-purple-300 text-purple-600 focus:ring-purple-500 cursor-pointer"
                />
              </th>
              <th 
                onClick={() => handleSort('accountCode')}
                className="py-3.5 px-3 cursor-pointer hover:bg-purple-800/60 transition-all"
              >
                <div className="flex items-center space-x-1">
                  <span>专户代码</span>
                  <ArrowUpDown className="w-3 h-3 text-purple-300" />
                </div>
              </th>
              <th 
                onClick={() => handleSort('accountName')}
                className="py-3.5 px-4 cursor-pointer hover:bg-purple-800/60 transition-all min-w-[180px]"
              >
                <div className="flex items-center space-x-1">
                  <span>专户名称</span>
                  <ArrowUpDown className="w-3 h-3 text-purple-300" />
                </div>
              </th>
              <th className="py-3.5 px-3">投资部门</th>
              <th className="py-3.5 px-3">投资经理</th>
              <th className="py-3.5 px-3">委内外</th>
              <th className="py-3.5 px-3">一级 / 二级 / 三级分类</th>
              <th className="py-3.5 px-3">业绩比较基准名称</th>
              <th 
                onClick={() => handleSort('establishmentDate')}
                className="py-3.5 px-3 cursor-pointer hover:bg-purple-800/60 transition-all"
              >
                <div className="flex items-center space-x-1">
                  <span>成立日</span>
                  <ArrowUpDown className="w-3 h-3 text-purple-300" />
                </div>
              </th>
              <th 
                onClick={() => handleSort('aum')}
                className="py-3.5 px-3 text-right cursor-pointer hover:bg-purple-800/60 transition-all"
              >
                <div className="flex items-center justify-end space-x-1">
                  <span>规模(亿)</span>
                  <ArrowUpDown className="w-3 h-3 text-purple-300" />
                </div>
              </th>
              <th 
                onClick={() => handleSort('unitNav')}
                className="py-3.5 px-3 text-right cursor-pointer hover:bg-purple-800/60 transition-all"
              >
                <div className="flex items-center justify-end space-x-1">
                  <span>净值</span>
                  <ArrowUpDown className="w-3 h-3 text-purple-300" />
                </div>
              </th>
              <th className="py-3.5 px-3 text-center">状态</th>
              <th className="py-3.5 px-4 text-center w-28">操作 / 分析</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-100 text-xs text-gray-700">
            {paginatedAccounts.length === 0 ? (
              <tr>
                <td colSpan={13} className="py-12 text-center text-gray-400">
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <AlertCircle className="w-8 h-8 text-purple-300" />
                    <p className="text-sm font-medium text-gray-500">未检索到符合条件的专户记录</p>
                    <p className="text-xs text-gray-400">请尝试清除部分多条件筛选，或点击顶部“新增专户”</p>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedAccounts.map((acc, idx) => {
                const isSelected = selectedIds.includes(acc.id);
                const isActive = activeDrawerAccountId === acc.id;

                return (
                  <tr
                    key={acc.id}
                    className={`transition-colors hover:bg-purple-50/70 ${
                      isActive ? 'bg-purple-100/80 font-medium' : isSelected ? 'bg-purple-50/40' : idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                    }`}
                  >
                    <td className="py-3 px-4 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectOne(acc.id)}
                        className="rounded border-purple-300 text-purple-600 focus:ring-purple-500 cursor-pointer"
                      />
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-purple-900">
                      {acc.accountCode}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-gray-900 leading-snug">
                        {acc.accountName}
                      </div>
                      <div className="text-[10px] text-gray-400 mt-0.5">
                        策略代码: <span className="text-purple-700 font-mono">{acc.strategyCode || 'ST-DEFAULT'}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-gray-700 font-medium">
                      {acc.investDepartment}
                    </td>
                    <td className="py-3 px-3 text-gray-800">
                      {acc.investManager}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                        acc.managementType === '委外' 
                          ? 'bg-amber-100 text-amber-800 border border-amber-200' 
                          : 'bg-purple-100 text-purple-800 border border-purple-200'
                      }`}>
                        {acc.managementType}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex flex-wrap items-center gap-1 text-[11px]">
                        <span className="bg-purple-50 text-purple-800 px-1.5 py-0.5 rounded border border-purple-100">
                          {acc.categoryL1}
                        </span>
                        <span className="text-gray-300">/</span>
                        <span className="bg-indigo-50 text-indigo-800 px-1.5 py-0.5 rounded border border-indigo-100">
                          {acc.categoryL2}
                        </span>
                        <span className="text-gray-300">/</span>
                        <span className="bg-gray-100 text-gray-800 px-1.5 py-0.5 rounded border border-gray-200 font-medium">
                          {acc.categoryL3}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 max-w-[180px] truncate text-gray-600" title={acc.benchmarkName}>
                      {acc.benchmarkName}
                    </td>
                    <td className="py-3 px-3 text-gray-600 font-mono text-[11px]">
                      {acc.establishmentDate}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-gray-800">
                      {acc.aum}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-purple-900">
                      {acc.unitNav.toFixed(4)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        acc.status === '在存' ? 'bg-emerald-100 text-emerald-800' :
                        acc.status === '拟筹备' ? 'bg-amber-100 text-amber-800' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {acc.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center space-x-1">
                        {/* Right Drawer Trigger */}
                        <button
                          onClick={() => onViewDrawer(acc)}
                          className="p-1.5 text-purple-600 hover:text-purple-900 hover:bg-purple-100 rounded-lg transition-all"
                          title="展开右侧分析面板"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => onEdit(acc)}
                          className="p-1.5 text-blue-600 hover:text-blue-900 hover:bg-blue-100 rounded-lg transition-all"
                          title="编辑专户信息"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => onDelete(acc)}
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-100 rounded-lg transition-all"
                          title="删除专户记录"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="px-4 py-3 bg-purple-50/50 border-t border-purple-100 flex items-center justify-between text-xs text-gray-600">
        <div className="flex items-center space-x-3">
          <span>共 <strong className="text-purple-900">{accounts.length}</strong> 条记录</span>
          <span>每页显示:</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="bg-white border border-purple-200 rounded px-2 py-1 text-xs focus:outline-none"
          >
            <option value={10}>10 条/页</option>
            <option value={20}>20 条/页</option>
            <option value={50}>50 条/页</option>
          </select>
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-2.5 py-1 bg-white border border-purple-200 rounded text-xs hover:bg-purple-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            上一页
          </button>
          <span className="px-3 font-semibold text-purple-950">
            {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-2.5 py-1 bg-white border border-purple-200 rounded text-xs hover:bg-purple-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            下一页
          </button>
        </div>
      </div>
    </div>
  );
};
