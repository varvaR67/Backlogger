// frontend/src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { LanguageProvider } from './i18n.js';
import useAuthStore from './store/useAuthStore.js';
import Layout from './components/Layout.jsx';
import LandingPage from './pages/LandingPage.jsx';
import GamesPage from './pages/GamesPage.jsx';
import CinemaPage from './pages/CinemaPage.jsx';
import CommunityPage from './pages/CommunityPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import TierListPage from './pages/TierListPage.jsx';

export default function App() {
  const token = useAuthStore((s) => s.token);

  return (
    <LanguageProvider>
      <BrowserRouter>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#111118',
              color: '#ffffff',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '14px',
              fontSize: '13px',
            },
          }}
        />

        {!token ? (
          <Routes>
            <Route path="*" element={<LandingPage />} />
          </Routes>
        ) : (
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Navigate to="/games" replace />} />
              <Route path="/games" element={<GamesPage />} />
              <Route path="/cinema" element={<CinemaPage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/tier-list" element={<TierListPage />} />
              <Route path="*" element={<Navigate to="/games" replace />} />
            </Route>
          </Routes>
        )}
      </BrowserRouter>
    </LanguageProvider>
  );
}