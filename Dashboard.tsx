// ══════════════════════════════════════════
// PULSE AI — DASHBOARD
// ══════════════════════════════════════════

import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Sidebar from './Sidebar';
import HomeTab from './tabs/HomeTab';
import InsightsTab from './tabs/InsightsTab';
import ChatTab from './tabs/ChatTab';
import TasksTab from './tabs/TasksTab';
import ProgressTab from './tabs/ProgressTab';
import NewsTab from './tabs/NewsTab';

export default function Dashboard() {
  const { state } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderTab = () => {
    switch (state.currentTab) {
      case 'home':
        return <HomeTab />;
      case 'insights':
        return <InsightsTab />;
      case 'chat':
        return <ChatTab />;
      case 'tasks':
        return <TasksTab />;
      case 'progress':
        return <ProgressTab />;
      case 'news':
        return <NewsTab />;
      default:
        return <HomeTab />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white flex">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content */}
      <main className="flex-1 lg:ml-60 p-6 md:p-10 min-h-screen max-w-full overflow-x-hidden">
        {/* Mobile Hamburger */}
        <button
          onClick={() => setSidebarOpen(true)}
          className="lg:hidden bg-[#18181f] border border-white/5 rounded-xl px-4 py-2 text-lg mb-5 hover:bg-[#1e1e28] transition-colors"
        >
          ☰
        </button>

        {renderTab()}
      </main>
    </div>
  );
}
