// ══════════════════════════════════════════
// PULSE AI — TASKS TAB
// Shows all weekly tasks
// ══════════════════════════════════════════

import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { generateWeeklyTasks, setGeminiApiKey } from '../../lib/gemini';
import type { Task } from '../../types';

export default function TasksTab() {
  const { state, dispatch } = useApp();
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  useEffect(() => {
    if (state.apiKey) {
      setGeminiApiKey(state.apiKey);
    }
  }, [state.apiKey]);

  const regenerateTasks = async () => {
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
      console.error('Failed to regenerate tasks:', error);
    }
    setIsRegenerating(false);
  };

  const handleCompleteTask = (task: Task) => {
    dispatch({ type: 'COMPLETE_TASK', payload: task });
  };

  const allTasks = state.weeklyPlan?.tasks || [];
  const pendingTasks = allTasks.filter(t => !t.completed);
  const completedTasks = allTasks.filter(t => t.completed);

  const displayTasks = filter === 'all' 
    ? allTasks 
    : filter === 'pending' 
      ? pendingTasks 
      : completedTasks;

  const priorityColors = {
    high: '#ff6a9f',
    medium: '#ffb86c',
    low: '#6affda'
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-['Syne'] text-3xl font-extrabold tracking-tight flex items-center gap-3">
            Weekly Tasks
            <span className="text-sm bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] text-white px-3 py-1 rounded-full">
              Gemini
            </span>
          </h2>
          <p className="text-white/45 text-sm mt-1">
            {state.weeklyPlan?.weeklyFocus || 'Your personalized learning tasks'}
          </p>
        </div>
        <button
          onClick={regenerateTasks}
          disabled={isRegenerating}
          className="px-5 py-2.5 bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] rounded-xl text-white text-sm font-semibold hover:shadow-lg hover:shadow-[#7c6aff]/30 transition-all disabled:opacity-50"
        >
          {isRegenerating ? '⟳ Generating...' : '✨ Generate New Tasks'}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-[#18181f] border border-white/5 rounded-xl p-4 text-center">
          <div className="font-['Syne'] text-2xl font-bold text-white">{allTasks.length}</div>
          <div className="text-white/40 text-xs">Total Tasks</div>
        </div>
        <div className="bg-[#18181f] border border-white/5 rounded-xl p-4 text-center">
          <div className="font-['Syne'] text-2xl font-bold text-[#ffb86c]">{pendingTasks.length}</div>
          <div className="text-white/40 text-xs">Pending</div>
        </div>
        <div className="bg-[#18181f] border border-white/5 rounded-xl p-4 text-center">
          <div className="font-['Syne'] text-2xl font-bold text-[#6affda]">{completedTasks.length}</div>
          <div className="text-white/40 text-xs">Completed</div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-6">
        {(['all', 'pending', 'completed'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === f
                ? 'bg-[#7c6aff] text-white'
                : 'bg-[#18181f] text-white/50 hover:text-white'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Motivation */}
      {state.weeklyPlan?.motivation && (
        <div className="bg-gradient-to-br from-[#7c6aff]/10 to-[#ff6a9f]/7 border border-[#7c6aff]/25 rounded-xl p-4 mb-6">
          <p className="text-white/70 text-sm">💪 {state.weeklyPlan.motivation}</p>
        </div>
      )}

      {/* Tasks List */}
      {displayTasks.length > 0 ? (
        <div className="space-y-4">
          {displayTasks.map((task) => (
            <div
              key={task.id}
              className={`bg-[#18181f] border rounded-xl p-5 transition-all ${
                task.completed 
                  ? 'border-[#6affda]/30 opacity-60' 
                  : 'border-white/5 hover:border-[#7c6aff]/30'
              }`}
            >
              <div className="flex items-start gap-4">
                <button
                  onClick={() => !task.completed && handleCompleteTask(task)}
                  disabled={task.completed}
                  className={`w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                    task.completed
                      ? 'bg-[#6affda] border-[#6affda] text-white'
                      : 'border-white/20 hover:border-[#6affda] hover:bg-[#6affda]/20'
                  }`}
                >
                  {task.completed && '✓'}
                </button>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xl">{task.icon}</span>
                    <h4 className={`font-['Syne'] font-bold ${task.completed ? 'line-through' : ''}`}>
                      {task.title}
                    </h4>
                    <span 
                      className="text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider"
                      style={{ 
                        backgroundColor: priorityColors[task.priority] + '22',
                        color: priorityColors[task.priority]
                      }}
                    >
                      {task.priority}
                    </span>
                  </div>
                  <p className="text-white/50 text-sm mb-2">{task.description}</p>
                  <div className="flex items-center gap-4 text-xs text-white/30">
                    <span>📚 {task.skillName}</span>
                    <span>⏱ {task.estimatedTime}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#18181f] flex items-center justify-center">
            <span className="text-3xl">📋</span>
          </div>
          <p className="text-white/45 mb-4">
            {filter === 'completed' 
              ? 'No completed tasks yet' 
              : 'No tasks available'}
          </p>
          <button
            onClick={regenerateTasks}
            disabled={isRegenerating}
            className="px-5 py-2.5 bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] rounded-xl text-white text-sm font-semibold"
          >
            Generate Tasks
          </button>
        </div>
      )}

      {/* Tip */}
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
