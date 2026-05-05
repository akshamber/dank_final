// ══════════════════════════════════════════
// PULSE AI — AI INSIGHTS TAB
// Shows AI-generated progress insights
// ══════════════════════════════════════════

import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { generateProgressInsights, generateWeeklyTasks, setGeminiApiKey } from '../../lib/gemini';
import type { Task } from '../../types';

export default function InsightsTab() {
  const { state, dispatch } = useApp();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);

  useEffect(() => {
    if (state.apiKey) {
      setGeminiApiKey(state.apiKey);
    }
  }, [state.apiKey]);

  // Calculate streak
  const streak = Object.keys(state.checkinHistory).length;

  const refreshInsights = async () => {
    setIsRefreshing(true);
    try {
      const skillsProgress = state.selectedSkills.map(s => ({
        name: s.name,
        progress: s.progress
      }));
      
      const result = await generateProgressInsights(
        skillsProgress,
        state.completedTasks.length,
        streak
      );
      const parsed = JSON.parse(result);
      dispatch({ type: 'SET_PROGRESS_INSIGHTS', payload: parsed });
    } catch (error) {
      console.error('Failed to generate insights:', error);
    }
    setIsRefreshing(false);
  };

  const regenerateWeeklyPlan = async () => {
    setIsRegenerating(true);
    try {
      const result = await generateWeeklyTasks(
        state.selectedSkills.map(s => ({ name: s.name, id: s.id })),
        state.completedTasks.map(t => t.title)
      );
      const parsed = JSON.parse(result);
      
      const tasksWithDefaults: Task[] = parsed.tasks.map((task: Partial<Task>) => ({
        ...task,
        completed: false,
      }));

      dispatch({
        type: 'SET_WEEKLY_PLAN',
        payload: {
          weeklyFocus: parsed.weeklyFocus,
          motivation: parsed.motivation,
          tasks: tasksWithDefaults,
          tip: parsed.tip,
          generatedAt: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error('Failed to regenerate plan:', error);
    }
    setIsRegenerating(false);
  };

  useEffect(() => {
    if (state.selectedSkills.length > 0 && !state.progressInsights) {
      refreshInsights();
    }
  }, []);

  const insights = state.progressInsights;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="font-['Syne'] text-3xl font-extrabold tracking-tight flex items-center gap-3">
            AI Insights
            <span className="text-sm bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] text-white px-3 py-1 rounded-full">
              Gemini
            </span>
          </h2>
          <p className="text-white/45 text-sm mt-1">Your personalized learning analysis</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={regenerateWeeklyPlan}
            disabled={isRegenerating}
            className="px-5 py-2.5 bg-[#18181f] border border-white/10 rounded-xl text-sm hover:border-[#7c6aff]/40 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {isRegenerating ? '⟳ Generating...' : '📋 New Weekly Plan'}
          </button>
          <button
            onClick={refreshInsights}
            disabled={isRefreshing}
            className="px-5 py-2.5 bg-[#18181f] border border-white/10 rounded-xl text-sm hover:border-[#7c6aff]/40 transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {isRefreshing ? '⟳ Analyzing...' : '⟳ Refresh Insights'}
          </button>
        </div>
      </div>

      {/* Skills Overview */}
      <div className="mb-8">
        <h3 className="text-xs tracking-widest uppercase text-white/45 font-['Syne'] mb-3">
          Your Skills ({state.selectedSkills.length})
        </h3>
        <div className="flex flex-wrap gap-3">
          {state.selectedSkills.map((skill) => (
            <div
              key={skill.id}
              className="bg-[#18181f] border border-white/5 rounded-xl px-4 py-3 flex items-center gap-3"
            >
              <span className="text-2xl">{skill.icon}</span>
              <div>
                <div className="font-['Syne'] font-bold text-sm">{skill.name}</div>
                <div className="text-white/40 text-xs">{skill.progress}% complete</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Learning Path */}
      {state.learningPath && (
        <div className="bg-gradient-to-br from-[#7c6aff]/10 to-[#ff6a9f]/7 border border-[#7c6aff]/25 rounded-2xl p-6 mb-6">
          <div className="flex items-start gap-4">
            <span className="text-3xl">🗺️</span>
            <div>
              <h3 className="font-['Syne'] font-bold mb-2">Your Learning Path</h3>
              <p className="text-white/60 text-sm leading-relaxed">{state.learningPath}</p>
            </div>
          </div>
        </div>
      )}

      {/* Progress Insights */}
      {insights ? (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Overall Assessment */}
          <div className="bg-[#18181f] border border-white/5 rounded-2xl p-6">
            <div className="flex items-start gap-3 mb-4">
              <span className="text-2xl">📊</span>
              <h3 className="font-['Syne'] font-bold">Overall Assessment</h3>
            </div>
            <p className="text-white/60 text-sm leading-relaxed">{insights.overallAssessment}</p>
          </div>

          {/* Next Milestone */}
          <div className="bg-[#18181f] border border-white/5 rounded-2xl p-6">
            <div className="flex items-start gap-3 mb-4">
              <span className="text-2xl">🎯</span>
              <h3 className="font-['Syne'] font-bold">Next Milestone</h3>
            </div>
            <p className="text-white/60 text-sm leading-relaxed">{insights.nextMilestone}</p>
          </div>

          {/* Strengths */}
          <div className="bg-[#18181f] border border-white/5 rounded-2xl p-6">
            <div className="flex items-start gap-3 mb-4">
              <span className="text-2xl">💪</span>
              <h3 className="font-['Syne'] font-bold">Strengths</h3>
            </div>
            <ul className="space-y-2">
              {insights.strengths.map((strength: string, index: number) => (
                <li key={index} className="flex items-start gap-2 text-sm text-white/60">
                  <span className="text-[#6affda]">✓</span>
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Areas to Improve */}
          <div className="bg-[#18181f] border border-white/5 rounded-2xl p-6">
            <div className="flex items-start gap-3 mb-4">
              <span className="text-2xl">📈</span>
              <h3 className="font-['Syne'] font-bold">Focus Areas</h3>
            </div>
            <ul className="space-y-2">
              {insights.improvements.map((improvement: string, index: number) => (
                <li key={index} className="flex items-start gap-2 text-sm text-white/60">
                  <span className="text-[#ffb86c]">→</span>
                  <span>{improvement}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Predicted Outcome */}
          <div className="md:col-span-2 bg-gradient-to-br from-[#6affda]/10 to-[#3fa8ff]/7 border border-[#6affda]/25 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <span className="text-3xl">🔮</span>
              <div>
                <h3 className="font-['Syne'] font-bold mb-2">Predicted Outcome</h3>
                <p className="text-white/60 text-sm leading-relaxed">{insights.predictedOutcome}</p>
              </div>
            </div>
          </div>

          {/* Motivation */}
          <div className="md:col-span-2 bg-[#18181f] border border-white/5 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <span className="text-3xl">💬</span>
              <div>
                <h3 className="font-['Syne'] font-bold mb-2">Message for You</h3>
                <p className="text-white/60 text-sm leading-relaxed italic">"{insights.motivationalMessage}"</p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] flex items-center justify-center animate-pulse">
            <span className="text-3xl">🧠</span>
          </div>
          <p className="text-white/45">Generating your insights...</p>
        </div>
      )}

      {/* Weekly Plan Tip */}
      {state.weeklyPlan?.tip && (
        <div className="mt-8 bg-[#18181f] border border-white/5 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <span className="text-xl">💡</span>
            <div>
              <span className="text-xs text-[#7c6aff] uppercase tracking-wider">Pro Tip</span>
              <p className="text-white/60 text-sm mt-1">{state.weeklyPlan.tip}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
