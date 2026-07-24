import React, { useState } from 'react';
import { INITIAL_ACCOUNTS } from './data/initialData';
import { SpecialAccount } from './types';
import { Sidebar, NavTab } from './components/Sidebar';
import { PerformanceAnalysisView } from './components/PerformanceAnalysisView';

export default function App() {
  // Accounts Dataset
  const [accounts] = useState<SpecialAccount[]>(INITIAL_ACCOUNTS);

  // Navigation & Sidebar Layout State
  const [activeTab, setActiveTab] = useState<NavTab>('performance');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  return (
    <div className="flex h-screen bg-gray-100 text-gray-900 font-sans overflow-hidden">
      {/* Left Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full bg-slate-50 overflow-hidden">
        {/* Scrollable View Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <PerformanceAnalysisView accounts={accounts} />
        </main>
      </div>
    </div>
  );
}
