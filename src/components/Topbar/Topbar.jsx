import { Sun, Moon, Bell, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import './Topbar.css';

// Map view keys to human-readable page titles
const PAGE_TITLES = {
  dashboard: { title: 'Dashboard',    sub: 'Your team overview'           },
  tasks:     { title: 'Task Manager', sub: 'Manage and track tasks'       },
  bugs:      { title: 'Bug Tracker',  sub: 'Track and resolve issues'     },
  kanban:    { title: 'Board',        sub: 'Visual sprint board'          },
  analytics: { title: 'Analytics',   sub: 'Progress & performance charts' },
  team:      { title: 'Team',         sub: 'Members and activity'         },
  settings:  { title: 'Settings',    sub: 'App configuration'             },
};

export default function Topbar() {
  const { state, dispatch } = useApp();
  const { theme, activeView, filters } = state;

  const toggleTheme = () =>
    dispatch({ type: 'SET_THEME', payload: theme === 'dark' ? 'light' : 'dark' });

  const handleSearch = (e) =>
    dispatch({ type: 'SET_FILTER', payload: { search: e.target.value } });

  const { title, sub } = PAGE_TITLES[activeView] || PAGE_TITLES.dashboard;

  return (
    <header className="topbar">
      {/* ── Page Title ── */}
      <div className="topbar-breadcrumb">
        <span className="topbar-page-title">{title}</span>
        <span className="topbar-page-sub">/ {sub}</span>
      </div>

      {/* ── Right Controls ── */}
      <div className="topbar-right">
        {/* Global Search */}
        <div className="topbar-search">
          <Search className="search-icon" size={14} />
          <input
            id="global-search"
            className="topbar-search-input"
            type="text"
            placeholder="Search tasks & bugs…"
            value={filters.search}
            onChange={handleSearch}
            aria-label="Global search"
          />
        </div>

        <div className="topbar-divider" />

        {/* Notification bell */}
        <button className="notif-btn" aria-label="Notifications">
          <Bell size={15} />
          <span className="notif-dot" />
        </button>

        {/* Theme Toggle */}
        <button
          id="theme-toggle"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
    </header>
  );
}
