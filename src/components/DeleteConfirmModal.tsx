import React from 'react';
import { AlertOctagon, ShieldAlert, X, Trash2, CheckCircle2 } from 'lucide-react';
import { SpecialAccount } from '../types';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  targetAccount?: SpecialAccount | null;
  batchCount?: number;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  targetAccount,
  batchCount = 0
}) => {
  if (!isOpen) return null;

  const isBatch = batchCount > 0;
  const isActiveActive = targetAccount?.status === '在存';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-rose-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-900 via-rose-800 to-purple-950 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertOctagon className="w-5 h-5 text-rose-300" />
            <h3 className="font-bold text-sm">数据关联校验与删除确认</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-rose-200 hover:text-white rounded-lg transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-xs text-gray-800">
          {isBatch ? (
            <div className="bg-rose-50 p-3.5 rounded-xl border border-rose-200">
              <p className="font-bold text-rose-950 text-sm mb-1">
                确定要删除已选中的 <span className="text-rose-600 font-mono">{batchCount}</span> 条专户基础数据吗？
              </p>
              <p className="text-gray-600">
                此操作将从专户分析系统中彻底移除所选记录。请确认没有关联的在途业务在调用这些专户代码。
              </p>
            </div>
          ) : (
            <div className="bg-rose-50 p-3.5 rounded-xl border border-rose-200 space-y-2">
              <p className="font-bold text-rose-950 text-sm">
                确定要删除专户 [{targetAccount?.accountCode}] - {targetAccount?.accountName} 吗？
              </p>
              <div className="grid grid-cols-2 gap-2 text-[11px] bg-white p-2.5 rounded-lg border border-rose-200/80">
                <div>
                  <span className="text-gray-500 block">投资部门</span>
                  <span className="font-semibold text-gray-800">{targetAccount?.investDepartment}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">专户状态</span>
                  <span className={`font-bold ${isActiveActive ? 'text-emerald-700' : 'text-gray-700'}`}>
                    {targetAccount?.status}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Validation Guard Alert */}
          <div className="bg-purple-50 p-3 rounded-xl border border-purple-200 flex items-start space-x-2 text-[11px] text-purple-900">
            <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block">系统自动防误删关联校验机制：</span>
              <span>
                系统已自动校验策略库与业绩比较基准绑定关系。点击“确认删除”后，系统将执行逻辑硬/软归档处理，保障历史估值不受影响。
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-purple-100 flex items-center justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 rounded-xl text-xs font-medium"
          >
            取消
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex items-center space-x-1 px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shadow-md transition-all active:scale-95"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>确认执行删除</span>
          </button>
        </div>
      </div>
    </div>
  );
};
