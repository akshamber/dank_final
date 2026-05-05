// ══════════════════════════════════════════
// PULSE AI — SIDEBAR NAVIGATION
// ══════════════════════════════════════════

import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { setGeminiApiKey } from '../lib/gemini';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  { id: 'home', icon: '⌂', label: 'Home' },
  { id: 'tasks', icon: '☑', label: 'Tasks' },
  { id: 'insights', icon: '✦', label: 'AI Insights' },
  { id: 'chat', icon: '💬', label: 'AI Coach' },
  { id: 'progress', icon: '▦', label: 'Progress' },
  { id: 'news', icon: '◉', label: 'News' },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { state, dispatch } = useApp();
  const [showSettings, setShowSettings] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(state.apiKey);

  const handleTabChange = (tabId: string) => {
    dispatch({ type: 'SET_CURRENT_TAB', payload: tabId });
    onClose();
  };

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
  };

  const handleSaveApiKey = () => {
    setGeminiApiKey(apiKeyInput);
    dispatch({ type: 'SET_API_KEY', payload: apiKeyInput });
    setShowSettings(false);
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <nav className={`
        fixed top-0 left-0 bottom-0 w-60 bg-[#111118] border-r border-white/5 
        flex flex-col p-7 z-50
        transform transition-transform duration-300 lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Brand */}
        <div className="flex items-center gap-2 mb-7">
          <span className="w-2.5 h-2.5 rounded-full bg-[#7c6aff] shadow-[0_0_12px_#7c6aff]" />
          <span className="font-['Syne'] font-extrabold text-lg tracking-tight">PulseAI</span>
        </div>

        {/* Avatar */}
        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#7c6aff] to-[#ff6a9f] flex items-center justify-center mb-3 font-['Syne'] font-bold text-sm overflow-hidden">
          {state.user?.avatar ? (
            <img src={state.user.avatar} alt="avatar" className="w-full h-full object-cover" />
          ) : (
            state.user?.initials || 'U'
          )}
        </div>
        <p className="text-sm font-['Syne'] font-bold mb-1">{state.user?.name}</p>
        <p className="text-xs text-white/40 mb-6">{state.selectedSkills.length} skill{state.selectedSkills.length !== 1 ? 's' : ''} in progress</p>

        {/* Navigation */}
        <ul className="flex-1 flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => handleTabChange(item.id)}
                className={`
                  w-full flex items-center gap-3 px-3.5 py-3 rounded-xl
                  text-sm font-medium transition-all text-left
                  ${state.currentTab === item.id
                    ? 'bg-[#7c6aff]/15 text-[#7c6aff] border border-[#7c6aff]/20'
                    : 'text-white/45 hover:bg-[#1e1e28] hover:text-white'
                  }
                `}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
                {(item.id === 'insights' || item.id === 'chat') && (
                  <span className="ml-auto text-[10px] bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] text-white px-1.5 py-0.5 rounded">
                    AI
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>

        {/* API Status */}
        <button
          onClick={() => setShowSettings(true)}
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs mb-3 transition-all ${
            state.apiKey 
              ? 'bg-[#6affda]/10 text-[#6affda] border border-[#6affda]/20' 
              : 'bg-[#ffb86c]/10 text-[#ffb86c] border border-[#ffb86c]/20'
          }`}
        >
          <span>{state.apiKey ? '✓' : '⚠'}</span>
          <span>{state.apiKey ? 'Gemini Connected' : 'Demo Mode'}</span>
        </button>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="px-3.5 py-2.5 border border-white/5 rounded-xl text-white/45 text-sm text-left hover:border-[#ff6a9f] hover:text-[#ff6a9f] transition-colors"
        >
          Sign out
        </button>
      </nav>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-[#111118] border border-white/10 rounded-2xl p-6 max-w-md w-full animate-in fade-in zoom-in-95 duration-200">
            <h3 className="font-['Syne'] text-xl font-bold mb-4">⚙️ Settings</h3>
            
            <div className="mb-6">
              <label className="text-white/50 text-sm mb-2 block">Gemini API Key</label>
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="Enter your Gemini API key..."
                className="w-full bg-[#1e1e28] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:border-[#7c6aff]/50 outline-none"
              />
              <p className="text-white/30 text-xs mt-2">
                Get your free API key at{' '}
                <a 
                  href="https://aistudio.google.com/apikey" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[#7c6aff] hover:underline"
                >
                  Google AI Studio
                </a>
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowSettings(false)}
                className="flex-1 py-3 border border-white/10 rounded-xl text-white/50 hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveApiKey}
                className="flex-1 py-3 bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] rounded-xl text-white font-semibold hover:shadow-lg hover:shadow-[#7c6aff]/30 transition-all"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
