// ══════════════════════════════════════════
// PULSE AI — PROGRESS TAB
// ══════════════════════════════════════════

import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { getDateKey } from '../../lib/storage';

export default function ProgressTab() {
  const { state, dispatch } = useApp();

  // Calculate 7-day activity
  const weeklyActivity = useMemo(() => {
    const result = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = getDateKey(d);
      result.push({
        label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        done: !!state.checkinHistory[key]
      });
    }
    return result;
  }, [state.checkinHistory]);

  // Calculate streak
  const streak = useMemo(() => {
    let count = 0;
    const checkDate = new Date();
    while (true) {
      const key = getDateKey(checkDate);
      if (state.checkinHistory[key]) {
        count++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else break;
    }
    return count;
  }, [state.checkinHistory]);

  // Completed tasks by skill
  const tasksBySkill = useMemo(() => {
    const map: Record<string, number> = {};
    state.completedTasks.forEach(task => {
      map[task.skillName] = (map[task.skillName] || 0) + 1;
    });
    return map;
  }, [state.completedTasks]);

  const difficultyColors = {
    beginner: '#6affda',
    intermediate: '#ffb86c',
    advanced: '#ff6a9f'
  };

  const handleUpdateProgress = (skillId: string, progress: number) => {
    dispatch({ type: 'UPDATE_SKILL_PROGRESS', payload: { skillId, progress } });
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="mb-8">
        <h2 className="font-['Syne'] text-3xl font-extrabold tracking-tight">
          Your Progress
        </h2>
        <p className="text-white/45 text-sm mt-1">Track your learning journey</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-[#18181f] border border-white/5 rounded-2xl p-5 text-center">
          <div className="font-['Syne'] text-4xl font-extrabold bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] bg-clip-text text-transparent">
            {streak}
          </div>
          <div className="text-white/45 text-xs mt-1">Day Streak</div>
        </div>
        <div className="bg-[#18181f] border border-white/5 rounded-2xl p-5 text-center">
          <div className="font-['Syne'] text-4xl font-extrabold bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] bg-clip-text text-transparent">
            {state.completedTasks.length}
          </div>
          <div className="text-white/45 text-xs mt-1">Tasks Completed</div>
        </div>
        <div className="bg-[#18181f] border border-white/5 rounded-2xl p-5 text-center">
          <div className="font-['Syne'] text-4xl font-extrabold bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] bg-clip-text text-transparent">
            {state.selectedSkills.length}
          </div>
          <div className="text-white/45 text-xs mt-1">Active Skills</div>
        </div>
        <div className="bg-[#18181f] border border-white/5 rounded-2xl p-5 text-center">
          <div className="font-['Syne'] text-4xl font-extrabold bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] bg-clip-text text-transparent">
            {Object.keys(state.checkinHistory).length}
          </div>
          <div className="text-white/45 text-xs mt-1">Check-ins</div>
        </div>
      </div>

      {/* Weekly Activity */}
      <div className="bg-[#18181f] border border-white/5 rounded-2xl p-6 mb-8">
        <h3 className="font-['Syne'] font-bold text-sm text-white/45 mb-5">
          Weekly Activity
        </h3>
        <div className="flex items-end justify-between h-32 gap-2">
          {weeklyActivity.map((day, index) => (
            <div key={index} className="flex-1 flex flex-col items-center gap-2">
              <div 
                className={`w-full rounded-lg transition-all ${
                  day.done 
                    ? 'bg-gradient-to-t from-[#7c6aff] to-[#ff6a9f]' 
                    : 'bg-white/5'
                }`}
                style={{ height: day.done ? '100%' : '20%' }}
              />
              <span className="text-xs text-white/40">{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Skills Progress */}
      <h3 className="text-xs tracking-widest uppercase text-white/45 font-['Syne'] mb-4">
        Skills Progress
      </h3>
      <div className="space-y-4 mb-8">
        {state.selectedSkills.map((skill) => {
          const tasksCompleted = tasksBySkill[skill.name] || 0;
          return (
            <div
              key={skill.id}
              className="bg-[#18181f] border border-white/5 rounded-xl p-5"
            >
              <div className="flex items-start gap-4 mb-4">
                <span className="text-3xl">{skill.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-['Syne'] font-bold">{skill.name}</h4>
                    <span 
                      className="text-xs px-2 py-0.5 rounded-full"
                      style={{ 
                        backgroundColor: difficultyColors[skill.difficulty] + '22',
                        color: difficultyColors[skill.difficulty]
                      }}
                    >
                      {skill.difficulty}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-xs text-white/40">
                    <span>⏱ {skill.timeToLearn}</span>
                    <span>✓ {tasksCompleted} tasks done</span>
                  </div>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="mb-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-white/50">Progress</span>
                  <span className="text-white/70">{skill.progress}%</span>
                </div>
                <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] rounded-full transition-all"
                    style={{ width: `${skill.progress}%` }}
                  />
                </div>
              </div>

              {/* Quick Progress Buttons */}
              <div className="flex gap-2 flex-wrap">
                {[25, 50, 75, 100].map((value) => (
                  <button
                    key={value}
                    onClick={() => handleUpdateProgress(skill.id, value)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                      skill.progress >= value
                        ? 'bg-[#7c6aff]/20 text-[#7c6aff] border border-[#7c6aff]/30'
                        : 'bg-white/5 text-white/40 hover:bg-white/10'
                    }`}
                  >
                    {value}%
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Completed Tasks */}
      {state.completedTasks.length > 0 && (
        <>
          <h3 className="text-xs tracking-widest uppercase text-white/45 font-['Syne'] mb-4">
            Completed Tasks ({state.completedTasks.length})
          </h3>
          <div className="space-y-3">
            {state.completedTasks.slice().reverse().slice(0, 10).map((task) => (
              <div
                key={task.id}
                className="flex items-center gap-4 bg-[#18181f] border border-white/5 rounded-xl px-5 py-4"
              >
                <span className="text-xl">{task.icon}</span>
                <div className="flex-1 min-w-0">
                  <h4 className="font-['Syne'] font-bold text-sm truncate">{task.title}</h4>
                  <div className="text-white/40 text-xs">{task.skillName}</div>
                </div>
                <div className="text-right">
                  <span className="text-[#6affda] text-lg">✓</span>
                  {task.completedAt && (
                    <div className="text-white/30 text-xs">
                      {new Date(task.completedAt).toLocaleDateString('en-IN', { 
                        day: 'numeric', 
                        month: 'short' 
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
