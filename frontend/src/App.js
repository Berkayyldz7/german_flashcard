import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Practice from './pages/Practice';
import Manage from './pages/Manage';
import ImportExport from './pages/ImportExport';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
import { API_BASE } from './lib/apiBase';

export default function App() {
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    async function readCount() {
      try {
        const res = await fetch(`${API_BASE}/api/cards`);
        const data = await res.json();
        setCount(Array.isArray(data) ? data.length : 0);
      } catch {
        // no-op
      }
    }

    readCount();
    const h = () => readCount();
    window.addEventListener('cards:changed', h);
    return () => window.removeEventListener('cards:changed', h);
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 transition-colors">
      <Navbar count={count} />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Routes>
          <Route path="/" element={<Navigate to="/practice" replace />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/login" element={<Login />} />

          <Route
            path="/manage"
            element={
              <ProtectedRoute>
                <Manage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/import-export"
            element={
              <ProtectedRoute>
                <ImportExport />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<div>404</div>} />
        </Routes>
      </main>
    </div>
  );
}
