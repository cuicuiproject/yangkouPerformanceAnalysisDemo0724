import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle, Layers, Building, Calendar, Users, Briefcase } from 'lucide-react';
import { SpecialAccount, AccountStatus, ManagementType } from '../types';
import { CASCADING_CATEGORIES, DEPARTMENTS, STRATEGY_GROUPS } from '../data/initialData';

interface AccountFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (account: SpecialAccount) => void;
  editingAccount: SpecialAccount | null;
  existingAccounts: SpecialAccount[];
}

export const AccountFormModal: React.FC<AccountFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingAccount,
  existingAccounts
}) => {
  if (!isOpen) return null;

  const isEditMode = !!editingAccount;

  // Form State
  const [accountCode, setAccountCode] = useState('');
  const [accountName, setAccountName] = useState('');
  const [investDepartment, setInvestDepartment] = useState(DEPARTMENTS[0]);
  const [investManager, setInvestManager] = useState('');
  const [researcher, setResearcher] = useState('');
  const [strategyGroup, setStrategyGroup] = useState(STRATEGY_GROUPS[0]);

  const [managementType, setManagementType] = useState<ManagementType>('委内');
  const [managerName, setManagerName] = useState('');

  const [categoryL1, setCategoryL1] = useState('固定收益类');
  const [categoryL2, setCategoryL2] = useState('纯债策略');
  const [categoryL3, setCategoryL3] = useState('中长期纯债');

  const [strategyCode, setStrategyCode] = useState('ST-FI-01');
  const [benchmarkCode, setBenchmarkCode] = useState('BM-CBI-01');
  const [benchmarkName, setBenchmarkName] = useState('中债综合全价(总值)指数*100%');

  const [establishmentDate, setEstablishmentDate] = useState(new Date().toISOString().split('T')[0]);
  const [evaluationStartDate, setEvaluationStartDate] = useState(new Date().toISOString().split('T')[0]);

  const [status, setStatus] = useState<AccountStatus>('在存');
  const [aum, setAum] = useState<number>(10.0);
  const [unitNav, setUnitNav] = useState<number>(1.0000);
  const [riskLevel, setRiskLevel] = useState<'R1 低风险' | 'R2 中低风险' | 'R3 中风险' | 'R4 中高风险' | 'R5 高风险'>('R2 中低风险');
  const [remarks, setRemarks] = useState('');

  const [errorMessage, setErrorMessage] = useState('');

  // Populate form if editing
  useEffect(() => {
    if (editingAccount) {
      setAccountCode(editingAccount.accountCode);
      setAccountName(editingAccount.accountName);
      setInvestDepartment(editingAccount.investDepartment);
      setInvestManager(editingAccount.investManager);
      setResearcher(editingAccount.researcher || '');
      setStrategyGroup(editingAccount.strategyGroup || STRATEGY_GROUPS[0]);
      setManagementType(editingAccount.managementType);
      setManagerName(editingAccount.managerName || '');
      setCategoryL1(editingAccount.categoryL1);
      setCategoryL2(editingAccount.categoryL2);
      setCategoryL3(editingAccount.categoryL3);
      setStrategyCode(editingAccount.strategyCode);
      setBenchmarkCode(editingAccount.benchmarkCode);
      setBenchmarkName(editingAccount.benchmarkName);
      setEstablishmentDate(editingAccount.establishmentDate);
      setEvaluationStartDate(editingAccount.evaluationStartDate);
      setStatus(editingAccount.status);
      setAum(editingAccount.aum);
      setUnitNav(editingAccount.unitNav);
      setRiskLevel(editingAccount.riskLevel);
      setRemarks(editingAccount.remarks || '');
    } else {
      // Reset defaults
      const autoCode = 'YK8' + Math.floor(100 + Math.random() * 900);
      setAccountCode(autoCode);
      setAccountName('');
      setInvestDepartment(DEPARTMENTS[0]);
      setInvestManager('');
      setResearcher('');
      setStrategyGroup(STRATEGY_GROUPS[0]);
      setManagementType('委内');
      setManagerName('');
      setCategoryL1('固定收益类');
      setCategoryL2('纯债策略');
      setCategoryL3('中长期纯债');
      setStrategyCode('ST-FI-01');
      setBenchmarkCode('BM-CBI-01');
      setBenchmarkName('中债综合全价指数*100%');
      setEstablishmentDate(new Date().toISOString().split('T')[0]);
      setEvaluationStartDate(new Date().toISOString().split('T')[0]);
      setStatus('在存');
      setAum(10.0);
      setUnitNav(1.0000);
      setRiskLevel('R2 中低风险');
      setRemarks('');
    }
    setErrorMessage('');
  }, [editingAccount, isOpen]);

  // Derived options
  const level1Options = Object.keys(CASCADING_CATEGORIES);
  const level2Options = categoryL1 && CASCADING_CATEGORIES[categoryL1]
    ? Object.keys(CASCADING_CATEGORIES[categoryL1])
    : [];
  const level3Options = categoryL1 && categoryL2 && CASCADING_CATEGORIES[categoryL1]?.[categoryL2]
    ? CASCADING_CATEGORIES[categoryL1][categoryL2]
    : [];

  const handleL1Change = (val: string) => {
    setCategoryL1(val);
    const subCats = Object.keys(CASCADING_CATEGORIES[val] || {});
    const firstL2 = subCats[0] || '';
    setCategoryL2(firstL2);
    const firstL3 = CASCADING_CATEGORIES[val]?.[firstL2]?.[0] || '';
    setCategoryL3(firstL3);
  };

  const handleL2Change = (val: string) => {
    setCategoryL2(val);
    const firstL3 = CASCADING_CATEGORIES[categoryL1]?.[val]?.[0] || '';
    setCategoryL3(firstL3);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const cleanCode = accountCode.trim().toUpperCase();
    const cleanName = accountName.trim();

    // 1. Check code required
    if (!cleanCode) {
      setErrorMessage('专户代码不能为空');
      return;
    }

    // 2. Check code unique
    const isCodeDuplicate = existingAccounts.some(a => 
      a.accountCode.toUpperCase() === cleanCode && a.id !== editingAccount?.id
    );
    if (isCodeDuplicate) {
      setErrorMessage(`专户代码 [${cleanCode}] 在系统中已存在，专户代码必须具有唯一性`);
      return;
    }

    // 3. Name required
    if (!cleanName) {
      setErrorMessage('专户名称不能为空');
      return;
    }

    // 4. Managers required
    if (!investManager.trim()) {
      setErrorMessage('投资经理不能为空（支持多人，使用逗号隔开）');
      return;
    }

    // 5. Manager name if external
    if (managementType === '委外' && !managerName.trim()) {
      setErrorMessage('委外专户必须填写或关联【管理人名称】');
      return;
    }

    // 6. Date order check
    if (new Date(evaluationStartDate) < new Date(establishmentDate)) {
      setErrorMessage('评价开始日期不能早于成立日期');
      return;
    }

    const savedRecord: SpecialAccount = {
      id: editingAccount?.id || ('YK-ACC-' + Date.now()),
      accountCode: cleanCode,
      accountName: cleanName,
      investDepartment,
      investManager: investManager.trim(),
      researcher: researcher.trim(),
      strategyGroup,
      managementType,
      managerName: managementType === '委外' ? managerName.trim() : '',
      categoryL1,
      categoryL2,
      categoryL3,
      strategyCode: strategyCode.trim() || 'ST-DEFAULT',
      benchmarkCode: benchmarkCode.trim() || 'BM-STD',
      benchmarkName: benchmarkName.trim() || '中债综合全价指数',
      establishmentDate,
      evaluationStartDate,
      status,
      aum: Number(aum),
      unitNav: Number(unitNav),
      cumulativeReturn: Number(((unitNav - 1) * 100).toFixed(2)),
      benchmarkReturn: editingAccount?.benchmarkReturn || 5.0,
      excessReturn: Number(((unitNav - 1) * 100 - (editingAccount?.benchmarkReturn || 5.0)).toFixed(2)),
      riskLevel,
      remarks: remarks.trim(),
      updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    };

    onSave(savedRecord);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-purple-200 w-full max-w-3xl overflow-hidden my-8">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-purple-600/40 border border-purple-300/30 flex items-center justify-center">
              <Layers className="w-4 h-4 text-purple-200" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                {isEditMode ? '编辑专户基础信息' : '新增专户基础信息'}
              </h2>
              <p className="text-[11px] text-purple-300/80">
                支持三级分类联动、策略归属、业绩比较基准配置及时间节点维护
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-purple-200 hover:text-white hover:bg-purple-800 rounded-lg transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center space-x-2 text-rose-800 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs text-gray-800 max-h-[80vh] overflow-y-auto">
          {/* Section 1: 标识信息 & 组织人员 */}
          <div className="bg-purple-50/40 p-4 rounded-xl border border-purple-100 space-y-3">
            <h3 className="text-xs font-bold text-purple-900 flex items-center space-x-1.5 border-b border-purple-200/60 pb-2">
              <Building className="w-4 h-4 text-purple-600" />
              <span>1. 标识信息与组织架构</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  专户代码 <span className="text-rose-500">* (保证唯一)</span>
                </label>
                <input
                  type="text"
                  value={accountCode}
                  onChange={(e) => setAccountCode(e.target.value)}
                  placeholder="例如: YK8001"
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none font-mono font-bold"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  专户名称 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="请输入专户完整名称，如：固收稳健增强1号专户"
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none font-semibold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  所属投资部门 <span className="text-rose-500">*</span>
                </label>
                <select
                  value={investDepartment}
                  onChange={(e) => setInvestDepartment(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                >
                  {DEPARTMENTS.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  投资经理 <span className="text-rose-500">* (多人逗号分隔)</span>
                </label>
                <input
                  type="text"
                  value={investManager}
                  onChange={(e) => setInvestManager(e.target.value)}
                  placeholder="例如: 张永建, 李瑞"
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  研究员 (多人逗号分隔)
                </label>
                <input
                  type="text"
                  value={researcher}
                  onChange={(e) => setResearcher(e.target.value)}
                  placeholder="例如: 王聪, 赵伟"
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: 业务属性 & 三级分类联动 */}
          <div className="bg-purple-50/40 p-4 rounded-xl border border-purple-100 space-y-3">
            <h3 className="text-xs font-bold text-purple-900 flex items-center space-x-1.5 border-b border-purple-200/60 pb-2">
              <Layers className="w-4 h-4 text-purple-600" />
              <span>2. 业务属性与三级级联分类</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  委外委内属性 <span className="text-rose-500">*</span>
                </label>
                <select
                  value={managementType}
                  onChange={(e) => setManagementType(e.target.value as ManagementType)}
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none font-bold"
                >
                  <option value="委内">委内管理</option>
                  <option value="委外">委外管理</option>
                </select>
              </div>

              {managementType === '委外' && (
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                    委外管理人名称 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={managerName}
                    onChange={(e) => setManagerName(e.target.value)}
                    placeholder="如: 易方达资产管理 / 博时基金"
                    className="w-full px-3 py-1.5 bg-white border border-amber-300 rounded-lg text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none bg-amber-50/20"
                  />
                </div>
              )}
            </div>

            {/* Cascading selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  一级分类 <span className="text-rose-500">*</span>
                </label>
                <select
                  value={categoryL1}
                  onChange={(e) => handleL1Change(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                >
                  {level1Options.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  二级分类 <span className="text-rose-500">*</span>
                </label>
                <select
                  value={categoryL2}
                  onChange={(e) => handleL2Change(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                >
                  {level2Options.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  三级分类 <span className="text-rose-500">*</span>
                </label>
                <select
                  value={categoryL3}
                  onChange={(e) => setCategoryL3(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none font-semibold text-purple-900"
                >
                  {level3Options.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: 策略与业绩比较基准配置 */}
          <div className="bg-purple-50/40 p-4 rounded-xl border border-purple-100 space-y-3">
            <h3 className="text-xs font-bold text-purple-900 flex items-center space-x-1.5 border-b border-purple-200/60 pb-2">
              <Briefcase className="w-4 h-4 text-purple-600" />
              <span>3. 策略代码与业绩比较基准库关联</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  策略代码
                </label>
                <input
                  type="text"
                  value={strategyCode}
                  onChange={(e) => setStrategyCode(e.target.value)}
                  placeholder="如: ST-FI-01"
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  归属策略小组
                </label>
                <select
                  value={strategyGroup}
                  onChange={(e) => setStrategyGroup(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                >
                  {STRATEGY_GROUPS.map(sg => (
                    <option key={sg} value={sg}>{sg}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  业绩比较基准代码
                </label>
                <input
                  type="text"
                  value={benchmarkCode}
                  onChange={(e) => setBenchmarkCode(e.target.value)}
                  placeholder="如: BM-CBI-01"
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none font-mono"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  业绩比较基准名称与配比说明
                </label>
                <input
                  type="text"
                  value={benchmarkName}
                  onChange={(e) => setBenchmarkName(e.target.value)}
                  placeholder="例如: 中债综合全价(总值)指数*80% + 沪深300*20%"
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none font-medium"
                />
              </div>
            </div>
          </div>

          {/* Section 4: 时间节点 & 运行状态 */}
          <div className="bg-purple-50/40 p-4 rounded-xl border border-purple-100 space-y-3">
            <h3 className="text-xs font-bold text-purple-900 flex items-center space-x-1.5 border-b border-purple-200/60 pb-2">
              <Calendar className="w-4 h-4 text-purple-600" />
              <span>4. 时间节点维护与运营状态</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  成立日 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={establishmentDate}
                  onChange={(e) => setEstablishmentDate(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  评价开始日 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={evaluationStartDate}
                  onChange={(e) => setEvaluationStartDate(e.target.value)}
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  专户运营状态
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as AccountStatus)}
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none font-bold"
                >
                  <option value="在存">在存 (Active)</option>
                  <option value="拟筹备">拟筹备 (Pending)</option>
                  <option value="清算中">清算中 (Liquidating)</option>
                  <option value="已终止">已终止 (Terminated)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  风险等级
                </label>
                <select
                  value={riskLevel}
                  onChange={(e) => setRiskLevel(e.target.value as any)}
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                >
                  <option value="R1 低风险">R1 低风险</option>
                  <option value="R2 中低风险">R2 中低风险</option>
                  <option value="R3 中风险">R3 中风险</option>
                  <option value="R4 中高风险">R4 中高风险</option>
                  <option value="R5 高风险">R5 高风险</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  规模(亿元)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={aum}
                  onChange={(e) => setAum(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  单位净值
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={unitNav}
                  onChange={(e) => setUnitNav(parseFloat(e.target.value) || 1.0)}
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-purple-900 mb-1">
                  备注事项
                </label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="说明特殊条款、运作提示或合规要求..."
                  className="w-full px-3 py-1.5 bg-white border border-purple-200 rounded-lg text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-purple-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-medium transition-all"
            >
              取消
            </button>
            <button
              type="submit"
              className="flex items-center space-x-1.5 px-6 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-semibold shadow-md transition-all active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>保存专户配置</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
