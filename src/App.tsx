import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Interviews } from './pages/Interviews';
import { StudyPlanner } from './pages/StudyPlanner';
import { Quizzes } from './pages/Quizzes';
import { PracticeTracker } from './pages/PracticeTracker';
import { Resume } from './pages/Resume';
import { Settings } from './pages/Settings';

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <HashRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/interviews" element={<Interviews />} />
              <Route path="/study" element={<StudyPlanner />} />
              <Route path="/quizzes" element={<Quizzes />} />
              <Route path="/practice" element={<PracticeTracker />} />
              <Route path="/resume" element={<Resume />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </HashRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
