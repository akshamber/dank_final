// ══════════════════════════════════════════
// PULSE AI — AI CHAT TAB
// ══════════════════════════════════════════

import { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { chat, setGeminiApiKey } from '../../lib/gemini';

export default function ChatTab() {
  const { state, dispatch } = useApp();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatWindowRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state.apiKey) {
      setGeminiApiKey(state.apiKey);
    }
  }, [state.apiKey]);

  useEffect(() => {
    if (chatWindowRef.current) {
      chatWindowRef.current.scrollTop = chatWindowRef.current.scrollHeight;
    }
  }, [state.chatHistory, isLoading]);

  const handleSend = async () => {
    const message = input.trim();
    if (!message || isLoading) return;

    setInput('');
    
    // Add user message
    dispatch({ type: 'ADD_CHAT_MESSAGE', payload: { role: 'user', content: message } });
    setIsLoading(true);

    try {
      // Call Gemini with skill context
      const skillsContext = state.selectedSkills.map(s => ({ name: s.name }));
      const response = await chat(message, skillsContext, state.chatHistory);
      
      // Add assistant response
      dispatch({ type: 'ADD_CHAT_MESSAGE', payload: { role: 'assistant', content: response } });
    } catch (error) {
      console.error('Chat error:', error);
      dispatch({
        type: 'ADD_CHAT_MESSAGE',
        payload: { 
          role: 'assistant', 
          content: "I apologize, but I encountered an error. Please try again or rephrase your question." 
        }
      });
    }

    setIsLoading(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestionClick = (prompt: string) => {
    setInput(prompt);
    inputRef.current?.focus();
  };

  const skillNames = state.selectedSkills.map(s => s.name).slice(0, 3).join(', ') || 'your learning journey';
  const firstName = state.user?.name?.split(' ')[0] || 'there';
  
  const introMessage = `Hey ${firstName}! 👋 I'm your PulseAI learning coach. I know you're working on ${skillNames}. 

I can help you with:
• Study tips and resources
• Breaking down complex topics
• Motivation when you're stuck
• Planning your learning path

What would you like to explore today?`;

  const suggestedPrompts = [
    `How do I get started with ${state.selectedSkills[0]?.name || 'my first skill'}?`,
    "What should I focus on this week?",
    "I'm feeling stuck, help me out",
    "Give me a quick challenge",
    "Explain a concept simply",
    "How do I stay motivated?"
  ];

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 h-full flex flex-col">
      {/* Header */}
      <div className="mb-6">
        <h2 className="font-['Syne'] text-3xl font-extrabold tracking-tight flex items-center gap-3">
          AI Learning Coach
          <span className="text-sm bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] text-white px-3 py-1 rounded-full">
            Gemini
          </span>
        </h2>
        <p className="text-white/45 text-sm mt-1">Your personal guide for learning {skillNames}</p>
      </div>

      {/* Chat Window */}
      <div 
        ref={chatWindowRef}
        className="flex-1 bg-[#111118] border border-white/5 rounded-2xl p-6 overflow-y-auto space-y-5 mb-4 min-h-[400px] max-h-[500px]"
      >
        {/* Intro Message */}
        <div className="flex gap-3 items-start">
          <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] flex items-center justify-center text-sm font-['Syne'] font-bold flex-shrink-0">
            AI
          </div>
          <div className="bg-[#18181f] border border-white/5 rounded-2xl rounded-tl-sm px-4 py-3 text-sm leading-relaxed max-w-lg whitespace-pre-line">
            {introMessage}
          </div>
        </div>

        {/* Chat Messages */}
        {state.chatHistory.map((msg, index) => (
          <div 
            key={index} 
            className={`flex gap-3 items-start animate-in fade-in slide-in-from-bottom-2 duration-300 ${
              msg.role === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-['Syne'] font-bold flex-shrink-0 ${
              msg.role === 'user' 
                ? 'bg-gradient-to-r from-[#6affda] to-[#3fa8ff]' 
                : 'bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f]'
            }`}>
              {msg.role === 'user' ? (state.user?.initials || 'U') : 'AI'}
            </div>
            <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed max-w-lg whitespace-pre-line ${
              msg.role === 'user'
                ? 'bg-[#7c6aff]/15 border border-[#7c6aff]/25 rounded-tr-sm'
                : 'bg-[#18181f] border border-white/5 rounded-tl-sm'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isLoading && (
          <div className="flex gap-3 items-start animate-in fade-in duration-300">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] flex items-center justify-center text-sm font-['Syne'] font-bold flex-shrink-0">
              AI
            </div>
            <div className="bg-[#18181f] border border-white/5 rounded-2xl rounded-tl-sm px-4 py-4">
              <div className="flex gap-1.5">
                <span className="w-2 h-2 bg-[#7c6aff] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-[#7c6aff] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-[#7c6aff] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Row */}
      <div className="flex gap-3">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything about your learning..."
          className="flex-1 bg-[#18181f] border-2 border-white/10 rounded-xl px-5 py-3.5 text-sm outline-none focus:border-[#7c6aff]/50 transition-colors placeholder:text-white/25"
          disabled={isLoading}
        />
        <button
          onClick={handleSend}
          disabled={isLoading || !input.trim()}
          className="px-6 bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] rounded-xl text-white text-lg font-bold hover:scale-105 hover:shadow-lg hover:shadow-[#7c6aff]/30 transition-all disabled:opacity-50 disabled:scale-100 disabled:cursor-not-allowed"
        >
          {isLoading ? '...' : '➤'}
        </button>
      </div>

      {/* Suggested Prompts */}
      <div className="mt-4">
        <p className="text-xs text-white/30 mb-2">Try asking:</p>
        <div className="flex flex-wrap gap-2">
          {suggestedPrompts.map((prompt, index) => (
            <button
              key={index}
              onClick={() => handleSuggestionClick(prompt)}
              disabled={isLoading}
              className="px-3 py-1.5 bg-[#18181f] border border-white/5 rounded-full text-xs text-white/50 hover:border-[#7c6aff]/40 hover:text-white/80 hover:bg-[#1e1e28] transition-all disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* API Key Notice */}
      {!state.apiKey && (
        <div className="mt-4 bg-[#ffb86c]/10 border border-[#ffb86c]/20 rounded-xl px-4 py-3 text-xs text-[#ffb86c]">
          💡 Running in demo mode. Add your Gemini API key in settings for real AI responses.
        </div>
      )}
    </div>
  );
}
