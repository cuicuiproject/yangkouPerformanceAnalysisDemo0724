import React, { useState } from 'react';
import { 
  X, 
  Upload, 
  Download, 
  FileSpreadsheet, 
  AlertTriangle, 
  CheckCircle2, 
  FileText, 
  RefreshCw,
  Info
} from 'lucide-react';
import { SpecialAccount, ImportResult } from '../types';
import { downloadExcelTemplate, parseExcelImport } from '../utils/excelUtils';

interface ImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmImport: (importedAccounts: SpecialAccount[]) => void;
  existingAccounts: SpecialAccount[];
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  isOpen,
  onClose,
  onConfirmImport,
  existingAccounts
}) => {
  if (!isOpen) return null;

  const [isParsing, setIsParsing] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = async (file: File) => {
    if (!file) return;
    setIsParsing(true);
    try {
      const res = await parseExcelImport(file, existingAccounts);
      setImportResult(res);
    } catch (err: any) {
      alert('解析文件失败: ' + (err.message || '格式损坏或并非有效Excel表'));
    } finally {
      setIsParsing(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleApply = () => {
    if (importResult && importResult.importedAccounts.length > 0) {
      onConfirmImport(importResult.importedAccounts);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-purple-200 w-full max-w-2xl overflow-hidden my-8">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-purple-600/40 border border-purple-300/30 flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4 text-purple-200" />
            </div>
            <div>
              <h2 className="text-base font-bold">批量导入专户基础数据</h2>
              <p className="text-[11px] text-purple-300/80">下载官方Excel标准模板，导入自动校验格式与重复专户代码</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-purple-200 hover:text-white hover:bg-purple-800 rounded-lg transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 text-xs text-gray-800">
          {/* Step 1: Template Download */}
          <div className="flex items-center justify-between bg-purple-50/80 p-3.5 rounded-xl border border-purple-200">
            <div className="flex items-center space-x-3">
              <FileText className="w-5 h-5 text-purple-700 shrink-0" />
              <div>
                <span className="font-bold text-purple-950 block">尚未填写Excel数据？</span>
                <span className="text-[11px] text-purple-800/80">包含完整表头规范与示例填报，专户代码具备唯一性约束。</span>
              </div>
            </div>
            <button
              onClick={() => downloadExcelTemplate()}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-sm shrink-0 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>下载标准模板</span>
            </button>
          </div>

          {/* Step 2: Drag & Drop Area */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all flex flex-col items-center justify-center cursor-pointer relative ${
              dragActive
                ? 'border-purple-600 bg-purple-100/60'
                : 'border-purple-200 bg-purple-50/30 hover:bg-purple-50/70 hover:border-purple-400'
            }`}
          >
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            {isParsing ? (
              <div className="flex flex-col items-center space-y-2 py-4">
                <RefreshCw className="w-8 h-8 text-purple-600 animate-spin" />
                <span className="font-bold text-purple-900">正在严格解析Excel表项并校验数据关联...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 mb-1">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="font-bold text-sm text-purple-950">
                  点击选择 Excel 文件，或将文件拖拽至此处
                </p>
                <p className="text-[11px] text-gray-500">
                  支持 .xlsx 及 .xls 格式，自动识别第2行以后的基础信息数据
                </p>
              </div>
            )}
          </div>

          {/* Step 3: Parsing Feedback & Errors List */}
          {importResult && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-200">
                  <span className="text-gray-500 text-[10px] block">识别总记录数</span>
                  <span className="font-bold text-lg text-gray-800 font-mono">{importResult.total}</span>
                </div>
                <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                  <span className="text-emerald-700 text-[10px] block">检验合格(可导入)</span>
                  <span className="font-bold text-lg text-emerald-700 font-mono">{importResult.successCount}</span>
                </div>
                <div className="bg-rose-50 p-3 rounded-xl border border-rose-200">
                  <span className="text-rose-700 text-[10px] block">校验不通过</span>
                  <span className="font-bold text-lg text-rose-700 font-mono">{importResult.failCount}</span>
                </div>
              </div>

              {/* Detailed Exception Feedback */}
              {importResult.errors.length > 0 && (
                <div className="bg-rose-50/60 border border-rose-200 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center space-x-1.5 text-rose-900 font-bold">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>导入异常反馈日志 ({importResult.errors.length} 条)</span>
                  </div>
                  <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                    {importResult.errors.map((err, idx) => (
                      <div key={idx} className="text-[11px] bg-white p-2 rounded-lg border border-rose-200/80 flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="font-mono font-bold text-rose-800 bg-rose-100 px-1.5 py-0.5 rounded">
                            第 {err.row} 行
                          </span>
                          <span className="font-semibold text-gray-800">
                            字段: {err.field}
                          </span>
                          {err.accountCode && (
                            <span className="text-gray-500 font-mono">[{err.accountCode}]</span>
                          )}
                        </div>
                        <span className="text-rose-600 font-medium">{err.reason}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-gray-50 border-t border-purple-100 flex items-center justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-100 rounded-xl text-xs font-medium"
          >
            取消
          </button>
          <button
            disabled={!importResult || importResult.importedAccounts.length === 0}
            onClick={handleApply}
            className="flex items-center space-x-1.5 px-6 py-2 bg-purple-700 hover:bg-purple-800 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-md transition-all cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>确认导入合格的 {importResult?.importedAccounts.length || 0} 条专户记录</span>
          </button>
        </div>
      </div>
    </div>
  );
};
