// ══════════════════════════════════════════
// PULSE AI — HOME TAB
// Main dashboard showing skills, tasks, and progress
// ══════════════════════════════════════════

import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { getTodayKey, getDateKey } from '../../lib/storage';
import Heatmap from '../Heatmap';

const DAILY_QUESTIONS = [
  { q: "How focused do you feel today?", options: ["🔥 Super focused", "👍 Pretty good", "😐 Average", "😴 Struggling"] },
  { q: "What's your energy like?", options: ["⚡ High energy", "🌊 Steady flow", "😌 Mellow", "🪫 Low battery"] },
  { q: "Ready to learn today?", options: ["🚀 Let's go!", "👍 Somewhat", "😐 Not sure", "😴 Need rest"] },
];

export default function HomeTab() {
  const { state, dispatch } = useApp();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = state.user?.name?.split(' ')[0] || '';

  const todayKey = getTodayKey();
  const todayAnswer = state.checkinHistory[todayKey];
  const dailyQuestion = DAILY_QUESTIONS[new Date().getDay() % DAILY_QUESTIONS.length];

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

  const totalCheckins = Object.keys(state.checkinHistory).length;
  const completedTasksCount = state.completedTasks.length;
  const pendingTasks = state.weeklyPlan?.tasks.filter(t => !t.completed) || [];

  const handleDailyAnswer = (answer: string) => {
    dispatch({
      type: 'ADD_CHECKIN',
      payload: {
        key: todayKey,
        entry: {
          q: dailyQuestion.q,
          answer,
          timestamp: new Date().toISOString()
        }
      }
    });
  };

  const handleCompleteTask = (task: typeof pendingTasks[0]) => {
    dispatch({ type: 'COMPLETE_TASK', payload: task });
  };

  const difficultyColors = {
    beginner: '#6affda',
    intermediate: '#ffb86c',
    advanced: '#ff6a9f'
  };

  const priorityColors = {
    high: '#ff6a9f',
    medium: '#ffb86c',
    low: '#6affda'
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
        <div>
          <h2 className="font-['Syne'] text-3xl font-extrabold tracking-tight">
            {greeting}, {firstName} ✦
          </h2>
          <p className="text-white/45 text-sm mt-1">Track your learning journey</p>
        </div>
        <div className="bg-[#18181f] border border-white/5 rounded-full px-5 py-2 text-sm text-white/45 font-['Syne']">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        </div>
      </div>

      {/* Heatmap */}
      <div className="mb-8">
        <Heatmap checkinHistory={state.checkinHistory} />
      </div>

      {/* Daily Check-in Card */}
      <div className="relative bg-gradient-to-br from-[#7c6aff]/10 to-[#ff6a9f]/7 border-[1.5px] border-[#7c6aff]/25 rounded-2xl p-7 mb-7 overflow-hidden">
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-[radial-gradient(circle,rgba(124,106,255,0.15)_0%,transparent_70%)] pointer-events-none" />
        <p className="text-xs tracking-widest uppercase text-[#7c6aff] font-['Syne'] mb-3">
          📡 Daily Check-in
        </p>
        <p className="font-['Syne'] text-xl font-bold mb-4 leading-relaxed">
          {dailyQuestion.q}
        </p>
        <div className="flex flex-wrap gap-2.5">
          {todayAnswer ? (
            <div className="text-[#6affda] text-sm italic">
              ✅ You answered: <strong>{todayAnswer.answer}</strong> — Keep it up!
            </div>
          ) : (
            dailyQuestion.options.map((opt) => (
              <button
                key={opt}
                onClick={() => handleDailyAnswer(opt)}
                className="px-4 py-2 bg-[#18181f] border-[1.5px] border-white/10 rounded-full text-sm hover:bg-[#7c6aff] hover:border-[#7c6aff] hover:text-white hover:shadow-lg hover:shadow-[#7c6aff]/30 transition-all"
              >
                {opt}
              </button>
            ))
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-7">
        <div className="bg-[#18181f] border border-white/5 rounded-2xl p-5 text-center hover:border-[#7c6aff]/30 hover:-translate-y-0.5 transition-all">
          <div className="font-['Syne'] text-4xl font-extrabold bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] bg-clip-text text-transparent">
            {streak}
          </div>
          <div className="text-white/45 text-xs mt-1">Day Streak</div>
        </div>
        <div className="bg-[#18181f] border border-white/5 rounded-2xl p-5 text-center hover:border-[#7c6aff]/30 hover:-translate-y-0.5 transition-all">
          <div className="font-['Syne'] text-4xl font-extrabold bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] bg-clip-text text-transparent">
            {state.selectedSkills.length}
          </div>
          <div className="text-white/45 text-xs mt-1">Active Skills</div>
        </div>
        <div className="bg-[#18181f] border border-white/5 rounded-2xl p-5 text-center hover:border-[#7c6aff]/30 hover:-translate-y-0.5 transition-all">
          <div className="font-['Syne'] text-4xl font-extrabold bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] bg-clip-text text-transparent">
            {completedTasksCount}
          </div>
          <div className="text-white/45 text-xs mt-1">Tasks Done</div>
        </div>
        <div className="bg-[#18181f] border border-white/5 rounded-2xl p-5 text-center hover:border-[#7c6aff]/30 hover:-translate-y-0.5 transition-all">
          <div className="font-['Syne'] text-4xl font-extrabold bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] bg-clip-text text-transparent">
            {totalCheckins}
          </div>
          <div className="text-white/45 text-xs mt-1">Check-ins</div>
        </div>
      </div>

      {/* Active Skills */}
      <p className="text-xs tracking-widest uppercase text-white/45 font-['Syne'] mb-3">
        Your Learning Skills
      </p>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {state.selectedSkills.map((skill) => (
          <div
            key={skill.id}
            className="bg-[#18181f] border border-white/5 rounded-2xl p-5 hover:border-[#7c6aff]/30 transition-all"
          >
            <div className="flex items-start gap-3 mb-3">
              <span className="text-3xl">{skill.icon}</span>
              <div className="flex-1 min-w-0">
                <h4 className="font-['Syne'] font-bold text-sm truncate">{skill.name}</h4>
                <span 
                  className="text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider inline-block mt-1"
                  style={{ 
                    backgroundColor: difficultyColors[skill.difficulty] + '22',
                    color: difficultyColors[skill.difficulty]
                  }}
                >
                  {skill.difficulty}
                </span>
              </div>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-[#7c6aff] to-[#ff6a9f] rounded-full transition-all"
                style={{ width: `${skill.progress}%` }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-white/40">
              <span>{skill.progress}% complete</span>
              <span>{skill.timeToLearn}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Pending Tasks */}
      {pendingTasks.length > 0 && (
        <>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs tracking-widest uppercase text-white/45 font-['Syne']">
              Today's Tasks
            </p>
            {state.weeklyPlan && (
              <span className="text-xs text-[#7c6aff]">{state.weeklyPlan.weeklyFocus}</span>
            )}
          </div>
          <div className="space-y-3">
            {pendingTasks.slice(0, 4).map((task) => (
              <div
                key={task.id}
                className="bg-[#18181f] border border-white/5 rounded-xl p-4 flex items-center gap-4 hover:border-[#7c6aff]/30 transition-all"
              >
                <button
                  onClick={() => handleCompleteTask(task)}
                  className="w-6 h-6 rounded-full border-2 border-white/20 flex items-center justify-center hover:border-[#6affda] hover:bg-[#6affda]/20 transition-all flex-shrink-0"
                >
                  <span className="text-transparent hover:text-[#6affda] text-sm">✓</span>
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{task.icon}</span>
                    <h4 className="font-['Syne'] font-bold text-sm truncate">{task.title}</h4>
                    <span 
                      className="text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider flex-shrink-0"
                      style={{ 
                        backgroundColor: priorityColors[task.priority] + '22',
                        color: priorityColors[task.priority]
                      }}
                    >
                      {task.priority}
                    </span>
                  </div>
                  <p className="text-white/40 text-xs mt-1 truncate">{task.description}</p>
                </div>
                <span className="text-xs text-white/30 flex-shrink-0">{task.estimatedTime}</span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Motivation */}
      {state.weeklyPlan?.motivation && (
        <div className="mt-8 bg-[#18181f] border border-white/5 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">💪</span>
            <p className="text-white/60 text-sm leading-relaxed">{state.weeklyPlan.motivation}</p>
          </div>
        </div>
      )}
    </div>
  );
}
