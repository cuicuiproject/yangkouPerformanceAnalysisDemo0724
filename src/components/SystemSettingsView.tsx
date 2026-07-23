import React, { useState } from 'react';
import { Settings, ShieldCheck, Database, HardDriveUpload, Users, CheckCircle2, Sliders, RefreshCw } from 'lucide-react';

interface SystemSettingsViewProps {
  onExport: () => void;
  onOpenImport: () => void;
}

export const SystemSettingsView: React.FC<SystemSettingsViewProps> = ({ onExport, onOpenImport }) => {
  const [autoSave, setAutoSave] = useState(true);
  const [auditLog, setAuditLog] = useState(true);

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white rounded-2xl p-4 shadow-xs border border-purple-100 flex items-center justify-between">
        <div className="flex items-center space-x-2 text-sm font-bold text-gray-900">
          <Settings className="w-4 h-4 text-purple-600" />
          <span>系统与权限配置</span>
        </div>
        <div className="flex items-center space-x-2 bg-emerald-50 px-3.5 py-1.5 rounded-xl border border-emerald-100 text-xs text-emerald-800">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span className="font-medium">安全级别: 商业加密防护 (AES-256)</span>
        </div>
      </div>

      {/* Settings Options Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Data Maintenance & Excel Parameters */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-purple-100 space-y-4">
          <h3 className="text-sm font-bold text-gray-900 flex items-center space-x-2 pb-3 border-b border-gray-100">
            <Database className="w-4 h-4 text-purple-600" />
            <span>数据维护与批量导入导出设置</span>
          </h3>

          <div className="space-y-3">
            <div className="p-3.5 bg-purple-50/40 rounded-xl border border-purple-100 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-purple-950">批量导入与数据清洗</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">支持标准模板，包含专户代码重复项校验</p>
              </div>
              <button
                onClick={onOpenImport}
                className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
              >
                打开导入
              </button>
            </div>

            <div className="p-3.5 bg-purple-50/40 rounded-xl border border-purple-100 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-purple-950">全量导出Excel模板</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">一键导出当前检索结果，包含完整列字段</p>
              </div>
              <button
                onClick={onExport}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
              >
                导出明细
              </button>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-gray-800">变动实时本地缓存:</span>
                <p className="text-[11px] text-gray-500">修改专户数据后自动写入本地持久存储</p>
              </div>
              <button
                onClick={() => setAutoSave(!autoSave)}
                className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${autoSave ? 'bg-purple-600' : 'bg-gray-300'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform shadow-xs ${autoSave ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>
        </div>

        {/* User Permissions & Audit Log */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-purple-100 space-y-4">
          <h3 className="text-sm font-bold text-gray-900 flex items-center space-x-2 pb-3 border-b border-gray-100">
            <Users className="w-4 h-4 text-purple-600" />
            <span>用户角色与系统审计</span>
          </h3>

          <div className="space-y-3">
            <div className="p-3 rounded-xl border border-gray-100 bg-gray-50/60 flex items-center justify-between text-xs">
              <div>
                <span className="font-bold text-gray-800">当前操作人员: </span>
                <span className="text-purple-700 font-semibold ml-1">高级风控分析师 (管理员)</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">已认证</span>
            </div>

            <div className="p-3 rounded-xl border border-gray-100 bg-gray-50/60 text-xs space-y-1.5">
              <span className="font-bold text-gray-800">功能模块访问权限:</span>
              <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600">
                <div className="flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>专户基础信息录入/修改</span>
                </div>
                <div className="flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>全盘资产组合分析</span>
                </div>
                <div className="flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>业绩基准库维护</span>
                </div>
                <div className="flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Excel 批量导入与导出</span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-gray-800">开启操作审计日志:</span>
                <p className="text-[11px] text-gray-500">记录新增、修改与删除专户的合规留痕</p>
              </div>
              <button
                onClick={() => setAuditLog(!auditLog)}
                className={`w-11 h-6 rounded-full transition-colors relative p-0.5 ${auditLog ? 'bg-purple-600' : 'bg-gray-300'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform shadow-xs ${auditLog ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
