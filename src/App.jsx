// ─────────────────────────────────────────────────────────────────────────────
// SprintFlow – App Root
// Wires together the layout (Sidebar + Topbar) and renders the active page
// based on `state.activeView` from AppContext.
// ─────────────────────────────────────────────────────────────────────────────
import { AppProvider, useApp } from './context/AppContext';
import Sidebar    from './components/Sidebar/Sidebar';
import Topbar     from './components/Topbar/Topbar';
import Toast      from './components/Toast/Toast';
import Dashboard  from './pages/Dashboard/Dashboard';
import Tasks      from './pages/Tasks/Tasks';
import BugTracker from './pages/BugTracker/BugTracker';
import Kanban     from './pages/Kanban/Kanban';
import Analytics  from './pages/Analytics/Analytics';
import Team       from './pages/Team/Team';
import Settings   from './pages/Settings/Settings';
import './index.css';

// Map view keys to page components
const PAGES = {
  dashboard: Dashboard,
  tasks:     Tasks,
  bugs:      BugTracker,
  kanban:    Kanban,
  analytics: Analytics,
  team:      Team,
  settings:  Settings,
};

// ── Inner app (has access to context) ────────────────────────────────────────
function AppInner() {
  const { state } = useApp();
  const PageComponent = PAGES[state.activeView] || Dashboard;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-main">
        <Topbar />
        <div className="page-content">
          <PageComponent />
        </div>
      </main>
      <Toast />
    </div>
  );
}

// ── Root export wrapped in provider ──────────────────────────────────────────
export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
