import { useApp } from '../../context/AppContext';
import { Sun, Moon, Trash2, RefreshCw, Info } from 'lucide-react';
import './Settings.css';

// ── Settings Page ─────────────────────────────────────────────────────────
export default function Settings() {
  const { state, dispatch } = useApp();
  const { theme } = state;

  const toggleTheme = (t) => dispatch({ type: 'SET_THEME', payload: t });
  const resetData   = () => {
    if (window.confirm('Reset all data to defaults? This will reload the page.')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="fade-in">
      <div className="section-header">
        <div className="section-title"><h2>Settings</h2></div>
      </div>

      <div className="settings-layout">
        {/* ── Appearance ── */}
        <div className="settings-card">
          <div className="settings-card-title">Appearance</div>

          <div className="settings-row">
            <div>
              <div className="settings-label">Theme</div>
              <div className="settings-sub">Choose between dark and light mode</div>
            </div>
            <div className="theme-switcher">
              <button
                className={`theme-option ${theme === 'dark' ? 'active' : ''}`}
                onClick={() => toggleTheme('dark')}
              >
                <Moon size={14} /> Dark
              </button>
              <button
                className={`theme-option ${theme === 'light' ? 'active' : ''}`}
                onClick={() => toggleTheme('light')}
              >
                <Sun size={14} /> Light
              </button>
            </div>
          </div>
        </div>

        {/* ── About ── */}
        <div className="settings-card">
          <div className="settings-card-title">About SprintFlow</div>
          <div className="settings-about">
            <div className="about-row"><span>Version</span><strong>1.0.0 (beta)</strong></div>
            <div className="about-row"><span>Built with</span><strong>React + Vite + Recharts</strong></div>
            <div className="about-row"><span>Data</span><strong>Mock / localStorage</strong></div>
            <div className="about-row"><span>Icons</span><strong>Lucide React</strong></div>
          </div>

          <div style={{ marginTop: 14, padding: 12, background: 'var(--accent-soft)', borderRadius: 10, display: 'flex', gap: 8 }}>
            <Info size={14} color="var(--accent)" style={{ flexShrink: 0, marginTop: 1 }} />
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              SprintFlow is a demo project built to showcase modern React development skills.
              See the README for phase 2 features including authentication, real-time collaboration, and deployment.
            </p>
          </div>
        </div>

        {/* ── Danger Zone ── */}
        <div className="settings-card danger-zone">
          <div className="settings-card-title" style={{ color: 'var(--danger)' }}>Danger Zone</div>
          <div className="settings-row">
            <div>
              <div className="settings-label">Reset All Data</div>
              <div className="settings-sub">Clear all tasks, bugs, and preferences. Cannot be undone.</div>
            </div>
            <button className="btn btn-danger btn-sm" onClick={resetData}>
              <Trash2 size={13} /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
