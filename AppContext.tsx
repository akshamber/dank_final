// ══════════════════════════════════════════
// PULSE AI — APP CONTEXT
// ══════════════════════════════════════════

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import type { User, CheckinEntry, ChatMessage, Skill, Task, WeeklyPlan, ProgressInsights } from '../types';
import { storage } from '../lib/storage';

interface AppState {
  // Auth & Onboarding
  user: User | null;
  interests: string[];
  quizDone: boolean;
  skillsSelected: boolean;
  
  // AI-Generated Skills
  skillAnalysis: string; // AI's analysis of their interests
  suggestedSkills: Skill[];
  selectedSkills: Skill[];
  learningPath: string;
  
  // Tasks & Progress
  weeklyPlan: WeeklyPlan | null;
  completedTasks: Task[];
  progressInsights: ProgressInsights | null;
  
  // Daily Tracking
  checkinHistory: Record<string, CheckinEntry>;
  
  // Chat
  chatHistory: ChatMessage[];
  
  // UI State
  currentTab: string;
  eventsFilter: string;
  apiKey: string;
  isLoading: boolean;
  selectedInterest: string | null;
}

type Action =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_INTERESTS'; payload: string[] }
  | { type: 'SET_QUIZ_DONE'; payload: boolean }
  | { type: 'SET_SKILLS_SELECTED'; payload: boolean }
  | { type: 'SET_SKILL_ANALYSIS'; payload: string }
  | { type: 'SET_SUGGESTED_SKILLS'; payload: Skill[] }
  | { type: 'SET_SELECTED_SKILLS'; payload: Skill[] }
  | { type: 'SET_LEARNING_PATH'; payload: string }
  | { type: 'SET_WEEKLY_PLAN'; payload: WeeklyPlan | null }
  | { type: 'COMPLETE_TASK'; payload: Task }
  | { type: 'SET_PROGRESS_INSIGHTS'; payload: ProgressInsights | null }
  | { type: 'ADD_CHECKIN'; payload: { key: string; entry: CheckinEntry } }
  | { type: 'ADD_CHAT_MESSAGE'; payload: ChatMessage }
  | { type: 'SET_CURRENT_TAB'; payload: string }
  | { type: 'SET_EVENTS_FILTER'; payload: string }
  | { type: 'SET_API_KEY'; payload: string }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_SELECTED_INTEREST'; payload: string | null }
  | { type: 'UPDATE_SKILL_PROGRESS'; payload: { skillId: string; progress: number } }
  | { type: 'LOGOUT' };

const initialState: AppState = {
  user: storage.get('user', null),
  interests: storage.get('interests', []),
  quizDone: storage.get('quizDone', false),
  skillsSelected: storage.get('skillsSelected', false),
  skillAnalysis: storage.get('skillAnalysis', ''),
  suggestedSkills: storage.get('suggestedSkills', []),
  selectedSkills: storage.get('selectedSkills', []),
  learningPath: storage.get('learningPath', ''),
  weeklyPlan: storage.get('weeklyPlan', null),
  completedTasks: storage.get('completedTasks', []),
  progressInsights: storage.get('progressInsights', null),
  checkinHistory: storage.get('checkinHistory', {}),
  chatHistory: [],
  currentTab: 'home',
  eventsFilter: 'all',
  apiKey: storage.get('apiKey', ''),
  isLoading: false,
  selectedInterest: null,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_USER':
      storage.set('user', action.payload);
      return { ...state, user: action.payload };
      
    case 'SET_INTERESTS':
      storage.set('interests', action.payload);
      return { ...state, interests: action.payload };
      
    case 'SET_QUIZ_DONE':
      storage.set('quizDone', action.payload);
      return { ...state, quizDone: action.payload };
      
    case 'SET_SKILLS_SELECTED':
      storage.set('skillsSelected', action.payload);
      return { ...state, skillsSelected: action.payload };
      
    case 'SET_SKILL_ANALYSIS':
      storage.set('skillAnalysis', action.payload);
      return { ...state, skillAnalysis: action.payload };
      
    case 'SET_SUGGESTED_SKILLS':
      storage.set('suggestedSkills', action.payload);
      return { ...state, suggestedSkills: action.payload };
      
    case 'SET_SELECTED_SKILLS':
      storage.set('selectedSkills', action.payload);
      return { ...state, selectedSkills: action.payload };
      
    case 'SET_LEARNING_PATH':
      storage.set('learningPath', action.payload);
      return { ...state, learningPath: action.payload };
      
    case 'SET_WEEKLY_PLAN':
      storage.set('weeklyPlan', action.payload);
      return { ...state, weeklyPlan: action.payload };
      
    case 'COMPLETE_TASK': {
      const completedTask = { ...action.payload, completed: true, completedAt: new Date().toISOString() };
      const newCompleted = [...state.completedTasks, completedTask];
      storage.set('completedTasks', newCompleted);
      
      // Update weekly plan
      if (state.weeklyPlan) {
        const updatedTasks = state.weeklyPlan.tasks.map(t => 
          t.id === action.payload.id ? completedTask : t
        );
        const updatedPlan = { ...state.weeklyPlan, tasks: updatedTasks };
        storage.set('weeklyPlan', updatedPlan);
        return { ...state, completedTasks: newCompleted, weeklyPlan: updatedPlan };
      }
      return { ...state, completedTasks: newCompleted };
    }
    
    case 'SET_PROGRESS_INSIGHTS':
      storage.set('progressInsights', action.payload);
      return { ...state, progressInsights: action.payload };
      
    case 'ADD_CHECKIN': {
      const newHistory = { ...state.checkinHistory, [action.payload.key]: action.payload.entry };
      storage.set('checkinHistory', newHistory);
      return { ...state, checkinHistory: newHistory };
    }
    
    case 'ADD_CHAT_MESSAGE':
      return { ...state, chatHistory: [...state.chatHistory, action.payload] };
      
    case 'SET_CURRENT_TAB':
      return { ...state, currentTab: action.payload };
      
    case 'SET_EVENTS_FILTER':
      return { ...state, eventsFilter: action.payload };
      
    case 'SET_API_KEY':
      storage.set('apiKey', action.payload);
      return { ...state, apiKey: action.payload };
      
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
      
    case 'SET_SELECTED_INTEREST':
      return { ...state, selectedInterest: action.payload };
      
    case 'UPDATE_SKILL_PROGRESS': {
      const updatedSkills = state.selectedSkills.map(skill =>
        skill.id === action.payload.skillId
          ? { ...skill, progress: action.payload.progress }
          : skill
      );
      storage.set('selectedSkills', updatedSkills);
      return { ...state, selectedSkills: updatedSkills };
    }
    
    case 'LOGOUT':
      storage.remove('user');
      storage.remove('quizDone');
      storage.remove('skillsSelected');
      return {
        ...initialState,
        user: null,
        quizDone: false,
        skillsSelected: false,
        interests: state.interests,
        apiKey: state.apiKey,
      };
      
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
