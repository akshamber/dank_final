// ══════════════════════════════════════════
// PULSE AI — LOGIN PAGE
// ══════════════════════════════════════════

import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { setGeminiApiKey } from '../lib/gemini';

export default function Login() {
  const { dispatch, state } = useApp();
  const [showApiModal, setShowApiModal] = useState(false);
  const [apiKey, setApiKey] = useState(state.apiKey);

  const handleLogin = () => {
    // Simulate Google login
    const mockUser = {
      name: "Alex Kumar",
      email: "alex@gmail.com",
      avatar: null,
      initials: "AK"
    };
    dispatch({ type: 'SET_USER', payload: mockUser });
    if (apiKey) {
      setGeminiApiKey(apiKey);
      dispatch({ type: 'SET_API_KEY', payload: apiKey });
    }
  };

  const handleSaveApiKey = () => {
    setGeminiApiKey(apiKey);
    dispatch({ type: 'SET_API_KEY', payload: apiKey });
    setShowApiModal(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#0a0a0f]">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,#7c6aff_0%,transparent_70%)] blur-[90px] opacity-55 -top-[120px] -left-[120px] animate-pulse" />
        <div className="absolute w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,#ff6a9f_0%,transparent_70%)] blur-[90px] opacity-55 -bottom-[80px] -right-[80px] animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute w-[320px] h-[320px] rounded-full bg-[radial-gradient(circle,#6affda_0%,transparent_70%)] blur-[90px] opacity-55 top-1/2 left-[60%] animate-pulse" style={{ animationDelay: '2s' }} />
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
            backgroundSize: '50px 50px'
          }}
        />
      </div>

      {/* Login Card */}
      <div className="relative z-10 bg-[rgba(17,17,24,0.75)] backdrop-blur-xl border border-white/10 rounded-3xl p-12 max-w-md w-[90%] text-center shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* Brand */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <span className="w-3.5 h-3.5 rounded-full bg-[#7c6aff] shadow-[0_0_12px_#7c6aff]" />
          <span className="font-['Syne'] font-extrabold text-xl tracking-tight text-white">PulseAI</span>
        </div>

        <h1 className="font-['Syne'] text-4xl font-extrabold leading-tight tracking-tight mb-3">
          Your world,<br />
          <em className="not-italic bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] bg-clip-text text-transparent">
            intelligently curated.
          </em>
        </h1>

        <p className="text-white/45 text-sm leading-relaxed mb-8">
          Events near you. News that matters. Progress that's yours.<br />
          Powered by Google Gemini AI.
        </p>

        <button
          onClick={handleLogin}
          className="flex items-center justify-center gap-3 w-full py-4 px-6 bg-[#1e1e28] border border-white/10 rounded-xl text-white font-medium transition-all hover:bg-[#18181f] hover:border-[#7c6aff]/40 hover:shadow-[0_0_24px_rgba(124,106,255,0.15)] hover:-translate-y-0.5"
        >
          <svg width="22" height="22" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        <button
          onClick={() => setShowApiModal(true)}
          className="mt-4 text-xs text-white/30 hover:text-[#7c6aff] transition-colors"
        >
          ⚙️ Configure Gemini API Key
        </button>

        <p className="mt-6 text-white/25 text-xs">
          By signing in you agree to our terms. Your data stays private.
        </p>
      </div>

      {/* API Key Modal */}
      {showApiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-[#111118] border border-white/10 rounded-2xl p-8 max-w-md w-[90%] animate-in fade-in zoom-in-95 duration-200">
            <h3 className="font-['Syne'] text-xl font-bold mb-4">Configure Gemini API</h3>
            <p className="text-white/50 text-sm mb-4">
              Enter your Google Gemini API key to enable AI features. 
              Get one free at <a href="https://aistudio.google.com/apikey" target="_blank" className="text-[#7c6aff] hover:underline">Google AI Studio</a>.
            </p>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your Gemini API key..."
              className="w-full bg-[#1e1e28] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:border-[#7c6aff]/50 outline-none mb-4"
            />
            <p className="text-white/30 text-xs mb-6">
              💡 Without an API key, the app will use demo data instead.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowApiModal(false)}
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
    </div>
  );
}
