import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { InterestsProvider } from './context/InterestsContext';
import { Navbar } from './components/common/Navbar';
import { TopicCarousel } from './components/common/TopicCarousel';
import { FocusControlModal } from './components/focus/FocusControlModal';

import { HomePage } from './pages/HomePage';
import { SearchResultsPage } from './pages/SearchResultsPage';
import { WatchPage } from './pages/WatchPage';
import { ProfilePage } from './pages/ProfilePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="p-8 text-center text-xs text-slate-500">Loading ControlVerse...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

function MainLayout() {
  const [isFocusModalOpen, setIsFocusModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Navbar onOpenFocusModal={() => setIsFocusModalOpen(true)} />
      <TopicCarousel />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/search" element={<ProtectedRoute><SearchResultsPage /></ProtectedRoute>} />
          <Route path="/watch/:source/:sourceId" element={<ProtectedRoute><WatchPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </main>

      <FocusControlModal
        isOpen={isFocusModalOpen}
        onClose={() => setIsFocusModalOpen(false)}
      />

      <footer className="bg-slate-900/60 border-t border-slate-800/80 py-6 px-4 text-center text-xs text-slate-500 space-y-1">
        <p className="font-semibold text-slate-400">ControlVerse — Distraction-Free Educational Platform</p>
        <p className="text-[11px]">B.Tech Project Architecture • "Search. Learn. Leave."</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <InterestsProvider>
          <MainLayout />
        </InterestsProvider>
      </AuthProvider>
    </Router>
  );
}
