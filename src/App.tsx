import React, { useState, useMemo } from 'react';
import { INITIAL_ACCOUNTS } from './data/initialData';
import { SpecialAccount, FilterState } from './types';
import { Sidebar, NavTab } from './components/Sidebar';
import { Header } from './components/Header';
import { SearchFilter } from './components/SearchFilter';
import { AccountTable } from './components/AccountTable';
import { AccountDrawer } from './components/AccountDrawer';
import { AccountFormModal } from './components/AccountFormModal';
import { ImportExportModal } from './components/ImportExportModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { CategoryDictionaryView } from './components/CategoryDictionaryView';
import { BenchmarkLibraryView } from './components/BenchmarkLibraryView';
import { SystemSettingsView } from './components/SystemSettingsView';
import { PerformanceAnalysisView } from './components/PerformanceAnalysisView';
import { CategoryPerformanceView } from './components/CategoryPerformanceView';
import { BenchmarkPerformanceView } from './components/BenchmarkPerformanceView';
import { BenchmarkProductView } from './components/BenchmarkProductView';
import { exportAccountsToExcel } from './utils/excelUtils';

const INITIAL_FILTER_STATE: FilterState = {
  keyword: '',
  accountCode: '',
  accountName: '',
  investDepartment: '',
  investManager: '',
  managementType: '',
  categoryL1: '',
  categoryL2: '',
  categoryL3: '',
  strategyCode: '',
  benchmarkKeyword: '',
  status: '',
  dateType: 'establishmentDate',
  startDate: '',
  endDate: ''
};

export default function App() {
  // Accounts Dataset
  const [accounts, setAccounts] = useState<SpecialAccount[]>(INITIAL_ACCOUNTS);
  
  // Filter & Search State
  const [filterState, setFilterState] = useState<FilterState>(INITIAL_FILTER_STATE);

  // Table Selection State
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Navigation & Sidebar Layout State
  const [activeTab, setActiveTab] = useState<NavTab>('accounts');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  // Right Drawer State
  const [isRightDrawerOpen, setIsRightDrawerOpen] = useState<boolean>(false);
  const [activeDrawerAccount, setActiveDrawerAccount] = useState<SpecialAccount | null>(INITIAL_ACCOUNTS[0]);

  // Modal Control States
  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [editingAccount, setEditingAccount] = useState<SpecialAccount | null>(null);

  const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false);

  const [deleteModalState, setDeleteModalState] = useState<{
    isOpen: boolean;
    targetAccount?: SpecialAccount | null;
    isBatch?: boolean;
  }>({ isOpen: false });

  // Reset Filters
  const handleResetFilters = () => {
    setFilterState(INITIAL_FILTER_STATE);
  };

  // Filter Logic
  const filteredAccounts = useMemo(() => {
    return accounts.filter(acc => {
      // 1. Keyword search (Code, Name, Manager, Benchmark)
      if (filterState.keyword) {
        const kw = filterState.keyword.trim().toLowerCase();
        const matchCode = acc.accountCode.toLowerCase().includes(kw);
        const matchName = acc.accountName.toLowerCase().includes(kw);
        const matchMgr = acc.investManager.toLowerCase().includes(kw);
        const matchBm = acc.benchmarkName.toLowerCase().includes(kw);
        if (!matchCode && !matchName && !matchMgr && !matchBm) return false;
      }

      // 2. Specific Code & Name
      if (filterState.accountCode && !acc.accountCode.toLowerCase().includes(filterState.accountCode.trim().toLowerCase())) {
        return false;
      }
      if (filterState.accountName && !acc.accountName.toLowerCase().includes(filterState.accountName.trim().toLowerCase())) {
        return false;
      }

      // 3. Department & Manager
      if (filterState.investDepartment && acc.investDepartment !== filterState.investDepartment) {
        return false;
      }
      if (filterState.investManager && !acc.investManager.toLowerCase().includes(filterState.investManager.trim().toLowerCase())) {
        return false;
      }

      // 4. Management Type
      if (filterState.managementType && acc.managementType !== filterState.managementType) {
        return false;
      }

      // 5. Cascading Categories (L1, L2, L3)
      if (filterState.categoryL1 && acc.categoryL1 !== filterState.categoryL1) return false;
      if (filterState.categoryL2 && acc.categoryL2 !== filterState.categoryL2) return false;
      if (filterState.categoryL3 && acc.categoryL3 !== filterState.categoryL3) return false;

      // 6. Strategy & Benchmark Keyword
      if (filterState.strategyCode && !acc.strategyCode.toLowerCase().includes(filterState.strategyCode.trim().toLowerCase())) {
        return false;
      }
      if (filterState.benchmarkKeyword) {
        const bmKw = filterState.benchmarkKeyword.trim().toLowerCase();
        const matchBmName = acc.benchmarkName.toLowerCase().includes(bmKw);
        const matchBmCode = acc.benchmarkCode.toLowerCase().includes(bmKw);
        if (!matchBmName && !matchBmCode) return false;
      }

      // 7. Account Status
      if (filterState.status && acc.status !== filterState.status) {
        return false;
      }

      // 8. Date Range Search
      const targetDateStr = filterState.dateType === 'establishmentDate' ? acc.establishmentDate : acc.evaluationStartDate;
      if (filterState.startDate && targetDateStr < filterState.startDate) return false;
      if (filterState.endDate && targetDateStr > filterState.endDate) return false;

      return true;
    });
  }, [accounts, filterState]);

  // Aggregate Metrics
  const totalAum = useMemo(() => {
    return accounts.reduce((sum, item) => sum + (item.aum || 0), 0);
  }, [accounts]);

  // Handle Save (Create or Edit)
  const handleSaveAccount = (savedAccount: SpecialAccount) => {
    setAccounts(prev => {
      const exists = prev.some(a => a.id === savedAccount.id);
      if (exists) {
        return prev.map(a => a.id === savedAccount.id ? savedAccount : a);
      } else {
        return [savedAccount, ...prev];
      }
    });

    // Auto update drawer if active
    if (activeDrawerAccount?.id === savedAccount.id) {
      setActiveDrawerAccount(savedAccount);
    }
  };

  // Handle Single Delete Trigger
  const handleTriggerSingleDelete = (account: SpecialAccount) => {
    setDeleteModalState({
      isOpen: true,
      targetAccount: account,
      isBatch: false
    });
  };

  // Handle Batch Delete Trigger
  const handleTriggerBatchDelete = () => {
    setDeleteModalState({
      isOpen: true,
      isBatch: true
    });
  };

  // Confirm Delete Execution
  const handleConfirmDelete = () => {
    if (deleteModalState.isBatch) {
      setAccounts(prev => prev.filter(a => !selectedIds.includes(a.id)));
      if (activeDrawerAccount && selectedIds.includes(activeDrawerAccount.id)) {
        setActiveDrawerAccount(null);
      }
      setSelectedIds([]);
    } else if (deleteModalState.targetAccount) {
      const targetId = deleteModalState.targetAccount.id;
      setAccounts(prev => prev.filter(a => a.id !== targetId));
      if (activeDrawerAccount?.id === targetId) {
        setActiveDrawerAccount(null);
      }
      setSelectedIds(prev => prev.filter(id => id !== targetId));
    }
  };

  // Handle Confirm Import
  const handleConfirmImport = (importedList: SpecialAccount[]) => {
    setAccounts(prev => [...importedList, ...prev]);
  };

  // Handle Export Excel
  const handleExportExcel = () => {
    const listToExport = selectedIds.length > 0
      ? accounts.filter(a => selectedIds.includes(a.id))
      : filteredAccounts;
    exportAccountsToExcel(listToExport, `专户基础信息明细表_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Handle View Drawer
  const handleOpenDrawerForAccount = (account: SpecialAccount) => {
    setActiveDrawerAccount(account);
    setIsRightDrawerOpen(true);
  };

  return (
    <div className="flex h-screen bg-gray-100 text-gray-900 font-sans overflow-hidden">
      {/* Left Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        totalAccountsCount={accounts.length}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full bg-slate-50 overflow-hidden">
        {/* Top Header */}
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          totalAccounts={accounts.length}
          filteredAccounts={filteredAccounts.length}
          totalAum={totalAum}
          selectedCount={selectedIds.length}
          isRightDrawerOpen={isRightDrawerOpen}
          setIsRightDrawerOpen={setIsRightDrawerOpen}
          onOpenCreate={() => {
            setEditingAccount(null);
            setIsFormModalOpen(true);
          }}
          onOpenImport={() => setIsImportModalOpen(true)}
          onExport={handleExportExcel}
          onBatchDelete={handleTriggerBatchDelete}
        />

        {/* Scrollable View Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {activeTab === 'accounts' && (
              <div className="space-y-4">
                {/* Multi-Condition Search & Cascading Filter */}
                <SearchFilter
                  filterState={filterState}
                  setFilterState={setFilterState}
                  onReset={handleResetFilters}
                  resultCount={filteredAccounts.length}
                />

                {/* Account Main Data Table */}
                <AccountTable
                  accounts={filteredAccounts}
                  selectedIds={selectedIds}
                  setSelectedIds={setSelectedIds}
                  onViewDrawer={handleOpenDrawerForAccount}
                  onEdit={(acc) => {
                    setEditingAccount(acc);
                    setIsFormModalOpen(true);
                  }}
                  onDelete={handleTriggerSingleDelete}
                  activeDrawerAccountId={activeDrawerAccount?.id}
                />
              </div>
            )}

            {activeTab === 'analytics' && (
              <AnalysisDashboard accounts={accounts} />
            )}

            {activeTab === 'performance' && (
              <PerformanceAnalysisView accounts={accounts} />
            )}

            {activeTab === 'categoryPerformance' && (
              <CategoryPerformanceView accounts={accounts} />
            )}

            {activeTab === 'benchmarkPerformance' && (
              <BenchmarkPerformanceView accounts={accounts} />
            )}

            {activeTab === 'benchmarkProduct' && (
              <BenchmarkProductView accounts={accounts} />
            )}

            {activeTab === 'dictionary' && (
              <CategoryDictionaryView accounts={accounts} />
            )}

            {activeTab === 'benchmarks' && (
              <BenchmarkLibraryView accounts={accounts} />
            )}

            {activeTab === 'settings' && (
              <SystemSettingsView
                onExport={handleExportExcel}
                onOpenImport={() => setIsImportModalOpen(true)}
              />
            )}
          </div>
        </main>
      </div>

      {/* RIGHT SIDE ANALYSIS PANEL / DRAWER */}
      <AccountDrawer
        account={activeDrawerAccount}
        isOpen={isRightDrawerOpen}
        onClose={() => setIsRightDrawerOpen(false)}
        onEdit={(acc) => {
          setEditingAccount(acc);
          setIsFormModalOpen(true);
        }}
        onDelete={handleTriggerSingleDelete}
      />

      {/* MODALS */}
      {/* Create / Edit Modal */}
      <AccountFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSaveAccount}
        editingAccount={editingAccount}
        existingAccounts={accounts}
      />

      {/* Excel Import Modal */}
      <ImportExportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onConfirmImport={handleConfirmImport}
        existingAccounts={accounts}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteModalState.isOpen}
        onClose={() => setDeleteModalState({ isOpen: false })}
        onConfirm={handleConfirmDelete}
        targetAccount={deleteModalState.targetAccount}
        batchCount={deleteModalState.isBatch ? selectedIds.length : 0}
      />
    </div>
  );
}
