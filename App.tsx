// ══════════════════════════════════════════
// PULSE AI — MAIN APP
// Your Intelligent Learning Companion
// Powered by Google Gemini AI
// ══════════════════════════════════════════

import { AppProvider, useApp } from './context/AppContext';
import Login from './components/Login';
import Quiz from './components/Quiz';
import SkillSelection from './components/SkillSelection';
import Dashboard from './components/Dashboard';

function AppContent() {
  const { state } = useApp();

  // Not logged in
  if (!state.user) {
    return <Login />;
  }

  // Logged in but quiz not done
  if (!state.quizDone) {
    return <Quiz />;
  }

  // Quiz done but skills not selected
  if (!state.skillsSelected) {
    return <SkillSelection />;
  }

  // Fully onboarded - show dashboard
  return <Dashboard />;
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
