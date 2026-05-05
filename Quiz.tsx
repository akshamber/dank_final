// ══════════════════════════════════════════
// PULSE AI — ONBOARDING QUIZ
// ══════════════════════════════════════════

import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { QUIZ } from '../data/quiz';
import { generateSkillSuggestions, setGeminiApiKey } from '../lib/gemini';
import type { Skill } from '../types';

export default function Quiz() {
  const { dispatch, state } = useApp();
  const [step, setStep] = useState(0);
  const [selections, setSelections] = useState<Record<number, string[]>>({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeStep, setAnalyzeStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (state.apiKey) {
      setGeminiApiKey(state.apiKey);
    }
  }, [state.apiKey]);

  const currentQuestion = QUIZ[step];
  const currentSelections = selections[step] || [];

  const toggleSelection = (label: string) => {
    const current = selections[step] || [];
    if (current.includes(label)) {
      setSelections({ ...selections, [step]: current.filter(s => s !== label) });
    } else {
      setSelections({ ...selections, [step]: [...current, label] });
    }
  };

  const handleNext = async () => {
    if (step < QUIZ.length - 1) {
      setStep(step + 1);
    } else {
      // Finish quiz - send to Gemini for skill suggestions
      const allInterests = Object.values(selections).flat();
      const uniqueInterests = [...new Set(allInterests)];
      
      if (uniqueInterests.length === 0) {
        setError('Please select at least one interest to continue.');
        return;
      }
      
      dispatch({ type: 'SET_INTERESTS', payload: uniqueInterests });
      setIsAnalyzing(true);
      setError(null);

      // Animate through steps
      const steps = [
        "Analyzing your interests...",
        "Finding relevant skills...",
        "Creating your learning path...",
        "Generating personalized suggestions..."
      ];
      
      for (let i = 0; i < steps.length; i++) {
        setAnalyzeStep(i);
        await new Promise(resolve => setTimeout(resolve, 700));
      }

      try {
        // Call Gemini to get skill suggestions
        console.log('Generating skills for interests:', uniqueInterests);
        const result = await generateSkillSuggestions(uniqueInterests);
        console.log('Skill suggestions result:', result);
        
        const parsed = JSON.parse(result);
        
        // Validate the response
        if (!parsed.skills || !Array.isArray(parsed.skills) || parsed.skills.length === 0) {
          throw new Error('Invalid skills response');
        }
        
        // Add default properties to skills
        const skillsWithDefaults: Skill[] = parsed.skills.map((skill: Partial<Skill>, index: number) => ({
          id: skill.id || `skill_${index + 1}`,
          name: skill.name || `Skill ${index + 1}`,
          icon: skill.icon || '📚',
          category: skill.category || 'General',
          relevance: skill.relevance || 'Relevant to your interests',
          difficulty: skill.difficulty || 'beginner',
          timeToLearn: skill.timeToLearn || '4 weeks',
          firstStep: skill.firstStep || 'Start learning today',
          relatedInterests: skill.relatedInterests || [],
          progress: 0,
          selected: false,
        }));
        
        dispatch({ type: 'SET_SKILL_ANALYSIS', payload: parsed.analysis || 'Based on your interests, here are personalized skill recommendations.' });
        dispatch({ type: 'SET_SUGGESTED_SKILLS', payload: skillsWithDefaults });
        dispatch({ type: 'SET_LEARNING_PATH', payload: parsed.learningPath || 'Start with the basics and build up progressively.' });
        dispatch({ type: 'SET_QUIZ_DONE', payload: true });
        
      } catch (err) {
        console.error('Failed to get skill suggestions:', err);
        
        // Create fallback skills based on interests
        const fallbackSkills: Skill[] = [
          {
            id: 'skill_1',
            name: 'Core Fundamentals',
            icon: '📚',
            category: 'Foundation',
            relevance: `Build a strong foundation for ${uniqueInterests[0] || 'your interests'}`,
            difficulty: 'beginner',
            timeToLearn: '3 weeks',
            firstStep: 'Start with introductory tutorials',
            relatedInterests: uniqueInterests.slice(0, 2),
            progress: 0,
            selected: false,
          },
          {
            id: 'skill_2',
            name: 'Practical Application',
            icon: '🛠️',
            category: 'Hands-on',
            relevance: 'Apply what you learn through projects',
            difficulty: 'intermediate',
            timeToLearn: '4 weeks',
            firstStep: 'Build a small project',
            relatedInterests: uniqueInterests.slice(0, 2),
            progress: 0,
            selected: false,
          },
          {
            id: 'skill_3',
            name: 'Advanced Techniques',
            icon: '🚀',
            category: 'Advanced',
            relevance: 'Take your skills to the next level',
            difficulty: 'intermediate',
            timeToLearn: '6 weeks',
            firstStep: 'Study advanced concepts',
            relatedInterests: uniqueInterests.slice(0, 2),
            progress: 0,
            selected: false,
          },
        ];
        
        dispatch({ type: 'SET_SKILL_ANALYSIS', payload: `You're interested in ${uniqueInterests.slice(0, 3).join(', ')}. Here are skills to help you grow in these areas.` });
        dispatch({ type: 'SET_SUGGESTED_SKILLS', payload: fallbackSkills });
        dispatch({ type: 'SET_LEARNING_PATH', payload: 'Start with fundamentals, then apply through projects, and advance your skills.' });
        dispatch({ type: 'SET_QUIZ_DONE', payload: true });
      }
      
      setIsAnalyzing(false);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
      setError(null);
    }
  };

  if (isAnalyzing) {
    const analyzeSteps = [
      { icon: "🔍", text: "Analyzing your interests..." },
      { icon: "🎯", text: "Finding relevant skills..." },
      { icon: "📚", text: "Creating your learning path..." },
      { icon: "✨", text: "Generating personalized suggestions..." }
    ];

    return (
      <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] flex items-center justify-center animate-pulse">
            <span className="text-5xl">{analyzeSteps[analyzeStep].icon}</span>
          </div>
          
          <h2 className="font-['Syne'] text-2xl font-bold mb-4">
            Gemini AI is Working...
          </h2>
          
          <div className="space-y-3 mb-8">
            {analyzeSteps.map((s, i) => (
              <div 
                key={i}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-500 ${
                  i === analyzeStep 
                    ? 'bg-[#7c6aff]/20 border border-[#7c6aff]/30 text-white' 
                    : i < analyzeStep 
                      ? 'bg-[#6affda]/10 text-[#6affda]'
                      : 'bg-[#18181f] text-white/30'
                }`}
              >
                <span className="text-xl">{i < analyzeStep ? '✓' : s.icon}</span>
                <span className="text-sm">{s.text}</span>
              </div>
            ))}
          </div>
          
          <p className="text-white/40 text-sm">
            Analyzing your {Object.values(selections).flat().length} selected interests
          </p>
        </div>
      </div>
    );
  }

  const totalSelections = Object.values(selections).flat().length;

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
      {/* Header */}
      <header className="flex items-center px-6 md:px-10 py-5 gap-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#7c6aff] shadow-[0_0_12px_#7c6aff]" />
          <span className="font-['Syne'] font-extrabold text-lg tracking-tight">PulseAI</span>
        </div>
        <div className="flex-1 h-1 bg-[#1e1e28] rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] rounded-full transition-all duration-500"
            style={{ width: `${((step + 1) / QUIZ.length) * 100}%` }}
          />
        </div>
        <span className="text-white/45 text-sm font-['Syne']">
          {step + 1} / {QUIZ.length}
        </span>
      </header>

      {/* Question Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-10">
        <div className="max-w-2xl w-full animate-in fade-in slide-in-from-right-4 duration-500" key={step}>
          <p className="text-xs tracking-widest uppercase text-[#7c6aff] font-['Syne'] mb-3">
            {currentQuestion.cat}
          </p>
          <h2 className="font-['Syne'] text-2xl md:text-4xl font-bold leading-tight tracking-tight mb-2">
            {currentQuestion.q}
          </h2>
          <p className="text-white/45 text-sm mb-8">Pick all that apply — AI will analyze your selections</p>

          {/* Error */}
          {error && (
            <div className="bg-[#ff6a9f]/10 border border-[#ff6a9f]/30 rounded-xl p-4 mb-6 text-[#ff6a9f] text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {currentQuestion.options.map((opt) => (
              <button
                key={opt.label}
                onClick={() => toggleSelection(opt.label)}
                className={`flex items-center gap-2 px-3 py-3 rounded-xl border transition-all text-left text-sm ${
                  currentSelections.includes(opt.label)
                    ? 'bg-[#7c6aff]/15 border-[#7c6aff] shadow-[0_0_16px_rgba(124,106,255,0.2)]'
                    : 'bg-[#18181f] border-white/5 hover:border-[#7c6aff]/40 hover:bg-[#1e1e28] hover:-translate-y-0.5'
                }`}
              >
                <span className="text-xl flex-shrink-0">{opt.icon}</span>
                <span className="truncate text-xs md:text-sm">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex gap-4 mt-10 max-w-2xl w-full justify-between items-center">
          <button
            onClick={handleBack}
            className={`px-6 py-3 border border-white/10 rounded-xl text-white/50 hover:border-[#7c6aff] hover:text-white transition-all font-['Syne'] ${
              step === 0 ? 'invisible' : ''
            }`}
          >
            ← Back
          </button>
          
          <div className="text-white/30 text-sm">
            {totalSelections > 0 && `${totalSelections} selected`}
          </div>
          
          <button
            onClick={handleNext}
            className="px-7 py-3 bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] rounded-xl text-white font-semibold font-['Syne'] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#7c6aff]/30 transition-all"
          >
            {step === QUIZ.length - 1 ? 'Get AI Suggestions →' : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
}
