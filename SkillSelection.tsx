// ══════════════════════════════════════════
// PULSE AI — SKILL SELECTION PAGE
// Shows AI-suggested skills for user to select
// ══════════════════════════════════════════

import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { generateWeeklyTasks, setGeminiApiKey } from '../lib/gemini';
import type { Skill, Task } from '../types';

export default function SkillSelection() {
  const { state, dispatch } = useApp();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (state.apiKey) {
      setGeminiApiKey(state.apiKey);
    }
  }, [state.apiKey]);

  const toggleSkill = (skillId: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(skillId)) {
      newSet.delete(skillId);
    } else {
      newSet.add(skillId);
    }
    setSelectedIds(newSet);
  };

  const handleContinue = async () => {
    if (selectedIds.size === 0) return;

    setIsGeneratingPlan(true);
    setError(null);

    // Get selected skills
    const selected: Skill[] = state.suggestedSkills
      .filter(s => selectedIds.has(s.id))
      .map(s => ({ ...s, selected: true, progress: 0 }));

    dispatch({ type: 'SET_SELECTED_SKILLS', payload: selected });

    try {
      // Generate initial weekly tasks
      const result = await generateWeeklyTasks(
        selected.map(s => ({ name: s.name, id: s.id })),
        []
      );
      
      console.log('Weekly tasks result:', result);
      
      const parsed = JSON.parse(result);
      
      // Validate parsed data
      if (!parsed.tasks || !Array.isArray(parsed.tasks)) {
        throw new Error('Invalid tasks data');
      }
      
      // Add default properties to tasks
      const tasksWithDefaults: Task[] = parsed.tasks.map((task: Partial<Task>, index: number) => ({
        id: task.id || `task_${index + 1}`,
        title: task.title || 'Complete a learning task',
        description: task.description || 'Work on your skills',
        skillId: task.skillId || selected[0]?.id || 'skill_1',
        skillName: task.skillName || selected[0]?.name || 'General',
        estimatedTime: task.estimatedTime || '1 hour',
        priority: task.priority || 'medium',
        icon: task.icon || '📝',
        completed: false,
      }));

      dispatch({
        type: 'SET_WEEKLY_PLAN',
        payload: {
          weeklyFocus: parsed.weeklyFocus || 'Getting Started',
          motivation: parsed.motivation || 'Every journey begins with a single step!',
          tasks: tasksWithDefaults,
          tip: parsed.tip || 'Consistency is key - try to learn a little every day.',
          generatedAt: new Date().toISOString()
        }
      });

      dispatch({ type: 'SET_SKILLS_SELECTED', payload: true });
    } catch (err) {
      console.error('Failed to generate weekly plan:', err);
      setError('Failed to generate your learning plan. Please try again.');
      
      // Create default tasks as fallback
      const defaultTasks: Task[] = selected.slice(0, 3).map((skill, index) => ({
        id: `task_${index + 1}`,
        title: `Start learning ${skill.name}`,
        description: skill.firstStep || `Begin your journey with ${skill.name}`,
        skillId: skill.id,
        skillName: skill.name,
        estimatedTime: '1 hour',
        priority: index === 0 ? 'high' : 'medium',
        icon: skill.icon,
        completed: false,
      }));

      dispatch({
        type: 'SET_WEEKLY_PLAN',
        payload: {
          weeklyFocus: 'Getting Started',
          motivation: 'Every expert was once a beginner. Let\'s begin your journey!',
          tasks: defaultTasks,
          tip: 'Start with the first skill and dedicate at least 30 minutes daily.',
          generatedAt: new Date().toISOString()
        }
      });

      dispatch({ type: 'SET_SKILLS_SELECTED', payload: true });
    }

    setIsGeneratingPlan(false);
  };

  const difficultyColors: Record<string, string> = {
    beginner: '#6affda',
    intermediate: '#ffb86c',
    advanced: '#ff6a9f'
  };

  if (isGeneratingPlan) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center p-8">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] flex items-center justify-center animate-pulse">
            <span className="text-5xl">📋</span>
          </div>
          <h2 className="font-['Syne'] text-2xl font-bold mb-4">
            Creating Your Learning Plan...
          </h2>
          <p className="text-white/50 mb-6">
            Gemini AI is generating personalized tasks for your {selectedIds.size} selected skill{selectedIds.size > 1 ? 's' : ''}
          </p>
          <div className="flex justify-center gap-1.5">
            <span className="w-3 h-3 bg-[#7c6aff] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-3 h-3 bg-[#7c6aff] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-3 h-3 bg-[#7c6aff] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col">
      {/* Header */}
      <header className="px-6 md:px-10 py-6 border-b border-white/5">
        <div className="flex items-center gap-2 mb-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#7c6aff] shadow-[0_0_12px_#7c6aff]" />
          <span className="font-['Syne'] font-extrabold text-lg tracking-tight">PulseAI</span>
          <span className="ml-2 text-xs bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] text-white px-2 py-0.5 rounded-full">
            AI Suggestions
          </span>
        </div>
        <p className="text-white/40 text-sm">Based on your {state.interests.length} selected interests</p>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-auto px-6 md:px-10 py-8">
        <div className="max-w-4xl mx-auto">
          {/* AI Analysis */}
          <div className="bg-gradient-to-br from-[#7c6aff]/15 to-[#ff6a9f]/10 border border-[#7c6aff]/25 rounded-2xl p-6 mb-8">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] flex items-center justify-center text-3xl flex-shrink-0">
                🧠
              </div>
              <div>
                <h2 className="font-['Syne'] text-xl font-bold mb-2">Gemini's Analysis</h2>
                <p className="text-white/70 leading-relaxed">{state.skillAnalysis || "Based on your interests, here are the skills that will help you grow the most."}</p>
              </div>
            </div>
          </div>

          {/* Learning Path */}
          {state.learningPath && (
            <div className="bg-[#18181f] border border-white/5 rounded-xl p-4 mb-8">
              <div className="flex items-start gap-3">
                <span className="text-xl">📚</span>
                <div>
                  <h3 className="font-['Syne'] font-bold text-sm mb-1">Suggested Learning Path</h3>
                  <p className="text-white/50 text-sm">{state.learningPath}</p>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-[#ff6a9f]/10 border border-[#ff6a9f]/30 rounded-xl p-4 mb-6 text-[#ff6a9f] text-sm">
              {error}
            </div>
          )}

          {/* Skills Selection */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-['Syne'] text-lg font-bold">
                Select Skills to Learn
              </h3>
              <span className="text-[#7c6aff] text-sm font-semibold">
                {selectedIds.size} selected
              </span>
            </div>

            {state.suggestedSkills.length === 0 ? (
              <div className="bg-[#18181f] border border-white/5 rounded-xl p-8 text-center">
                <span className="text-4xl mb-4 block">🤔</span>
                <p className="text-white/50">No skills were generated. This might be an API issue.</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-4 px-4 py-2 bg-[#7c6aff] rounded-lg text-white text-sm"
                >
                  Try Again
                </button>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {state.suggestedSkills.map((skill) => {
                  const isSelected = selectedIds.has(skill.id);
                  const diffColor = difficultyColors[skill.difficulty] || '#7c6aff';
                  
                  return (
                    <button
                      key={skill.id}
                      onClick={() => toggleSkill(skill.id)}
                      className={`text-left p-5 rounded-2xl border-2 transition-all ${
                        isSelected
                          ? 'bg-[#7c6aff]/15 border-[#7c6aff] shadow-[0_0_24px_rgba(124,106,255,0.2)]'
                          : 'bg-[#18181f] border-white/5 hover:border-[#7c6aff]/40'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <span className="text-3xl">{skill.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h4 className="font-['Syne'] font-bold text-sm">
                              {skill.name}
                            </h4>
                            <span 
                              className="text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider"
                              style={{ 
                                backgroundColor: diffColor + '22',
                                color: diffColor
                              }}
                            >
                              {skill.difficulty}
                            </span>
                          </div>
                          <p className="text-white/50 text-xs leading-relaxed mb-2">
                            {skill.relevance}
                          </p>
                          <div className="flex items-center gap-3 text-xs text-white/30">
                            <span>⏱ {skill.timeToLearn}</span>
                            <span>📁 {skill.category}</span>
                          </div>
                        </div>
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                          isSelected 
                            ? 'bg-[#7c6aff] border-[#7c6aff] text-white' 
                            : 'border-white/20'
                        }`}>
                          {isSelected && '✓'}
                        </div>
                      </div>
                      
                      {/* First Step */}
                      <div className="mt-3 pt-3 border-t border-white/5">
                        <p className="text-xs text-white/40">
                          <span className="text-[#6affda]">First step:</span> {skill.firstStep}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="px-6 md:px-10 py-6 border-t border-white/5 bg-[#0a0a0f]">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-white/40 text-sm text-center sm:text-left">
            {selectedIds.size === 0 
              ? '👆 Select at least one skill to continue'
              : `✨ ${selectedIds.size} skill${selectedIds.size > 1 ? 's' : ''} selected — ready to start learning!`
            }
          </div>
          <button
            onClick={handleContinue}
            disabled={selectedIds.size === 0}
            className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] rounded-xl text-white font-semibold font-['Syne'] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#7c6aff]/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            Start Learning Journey →
          </button>
        </div>
      </footer>
    </div>
  );
}
