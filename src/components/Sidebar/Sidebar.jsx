import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard, CheckSquare, Bug, Kanban,
  BarChart2, Settings, Zap, ChevronRight, Users,
} from 'lucide-react';
import './Sidebar.css';

// Navigation items with icons, labels, and the view key they map to
const NAV_ITEMS = [
  { view: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { view: 'tasks',     icon: CheckSquare,     label: 'Tasks'    },
  { view: 'bugs',      icon: Bug,             label: 'Bug Tracker', badge: 'bugs' },
  { view: 'kanban',    icon: Kanban,          label: 'Board'    },
  { view: 'analytics', icon: BarChart2,       label: 'Analytics'},
  { view: 'team',      icon: Users,           label: 'Team'     },
];

export default function Sidebar() {
  const { state, dispatch } = useApp();
  const { activeView, bugs, theme } = state;

  // Count open bugs for the badge
  const openBugs = bugs.filter(b => b.status === 'open').length;

  const navigate = (view) => dispatch({ type: 'SET_VIEW', payload: view });

  return (
    <aside className="sidebar">
      {/* ── Logo ── */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Zap size={18} color="#fff" />
        </div>
        <span className="sidebar-logo-text">SprintFlow</span>
        <span className="sidebar-logo-badge">beta</span>
      </div>

      {/* ── Navigation ── */}
      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Main</div>
        {NAV_ITEMS.map(({ view, icon: Icon, label, badge }) => (
          <button
            key={view}
            className={`sidebar-nav-item ${activeView === view ? 'active' : ''}`}
            onClick={() => navigate(view)}
            title={label}
          >
            <Icon className="nav-icon" size={16} />
            <span className="nav-label">{label}</span>
            {badge === 'bugs' && openBugs > 0 && (
              <span className="nav-badge">{openBugs}</span>
            )}
          </button>
        ))}

        <div className="sidebar-section-label" style={{ marginTop: 8 }}>Settings</div>
        <button
          className={`sidebar-nav-item ${activeView === 'settings' ? 'active' : ''}`}
          onClick={() => navigate('settings')}
        >
          <Settings className="nav-icon" size={16} />
          <span className="nav-label">Settings</span>
        </button>
      </nav>

      {/* ── User Profile ── */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="avatar" style={{ background: '#6366f1' }}>AR</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">Alex Rivera</div>
            <div className="sidebar-user-role">Team Lead</div>
          </div>
          <ChevronRight size={14} style={{ color: 'var(--text-muted)' }} />
        </div>
      </div>
    </aside>
  );
}
