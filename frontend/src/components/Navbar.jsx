import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import { useTopic, topics } from '../context/TopicContext';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ count }) {
  const { user, signout } = useAuth();
  const { topic, setTopic } = useTopic();
  const [open, setOpen] = React.useState(false);

  const linkCls = ({ isActive }) =>
    `px-3 py-2 rounded-lg border ${
      isActive
        ? 'bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700'
        : 'border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
    }`;

  return (
    <header className="sticky top-0 z-20 bg-white/85 dark:bg-gray-950/85 backdrop-blur border-b border-gray-200 dark:border-gray-800">
      <div className="mx-auto max-w-5xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 dark:border-gray-700"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menuyu ac kapa"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5">
              <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white font-bold">D</span>
          <span className="font-semibold">Deutsch Flashcards</span>
        </div>

        <div className="w-full sm:w-auto">
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full sm:w-44"
            aria-label="Konu sec"
          >
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <nav className="hidden md:flex items-center gap-2">
          <NavLink to="/practice" className={linkCls}>
            Pratik
          </NavLink>
          <NavLink to="/manage" className={linkCls}>
            Yonet
          </NavLink>
          <NavLink to="/import-export" className={linkCls}>
            Import/Export
          </NavLink>
        </nav>

        <div className="flex items-center gap-2 ml-auto">
          <div className="text-sm text-gray-600 dark:text-gray-300 whitespace-nowrap">Toplam: {count ?? 0}</div>
          {user ? (
            <>
              <span className="text-sm text-gray-700 dark:text-gray-300">{user.username}</span>
              <button onClick={signout} className="rounded-lg border px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-800">
                Cikis
              </button>
            </>
          ) : (
            <Link to="/login" className="rounded-lg border px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-800">
              Giris
            </Link>
          )}
          <ThemeToggle />
        </div>
      </div>

      {open ? (
        <div className="md:hidden border-t border-gray-200 dark:border-gray-800 px-4 pb-3">
          <div className="pt-2 flex flex-col gap-2">
            <NavLink to="/practice" className={linkCls} onClick={() => setOpen(false)}>
              Pratik
            </NavLink>
            <NavLink to="/manage" className={linkCls} onClick={() => setOpen(false)}>
              Yonet
            </NavLink>
            <NavLink to="/import-export" className={linkCls} onClick={() => setOpen(false)}>
              Import/Export
            </NavLink>
          </div>
        </div>
      ) : null}
    </header>
  );
}
