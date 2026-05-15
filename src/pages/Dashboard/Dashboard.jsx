import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  CheckSquare, Bug, Clock, TrendingUp,
  TrendingDown, ArrowUpRight, Flame,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WEEKLY_PROGRESS, TEAM_MEMBERS } from '../../data/mockData';
import { formatDistanceToNow } from 'date-fns';
import './Dashboard.css';

// ── Helper: Find team member by id ──────────────────────────────────────────
const getMember = (id) => TEAM_MEMBERS.find(m => m.id === id) || { name: 'Unknown', avatar: '?', color: '#666' };

// ── Stat Card ───────────────────────────────────────────────────────────────
function StatCard({ label, value, icon: Icon, iconBg, iconColor, change, changeDir, sub }) {
  return (
    <div className="stat-card card-hover">
      <div className="stat-card-header">
        <div className="stat-card-label">{label}</div>
        <div className="stat-card-icon" style={{ background: iconBg }}>
          <Icon size={17} color={iconColor} />
        </div>
      </div>
      <div className="stat-card-value">{value}</div>
      <div className={`stat-card-change ${changeDir}`}>
        {changeDir === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
        <span>{change}</span>
        <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>{sub}</span>
      </div>
    </div>
  );
}

// ── Custom Tooltip ───────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border-default)',
      borderRadius: 10,
      padding: '8px 12px',
      fontSize: '0.78rem',
    }}>
      <div style={{ fontWeight: 700, marginBottom: 4, color: 'var(--text-primary)' }}>{label}</div>
      {payload.map(p => (
        <div key={p.name} style={{ color: p.color }}>
          {p.name}: <strong>{p.value}</strong>
        </div>
      ))}
    </div>
  );
}

// ── Main Dashboard Component ─────────────────────────────────────────────────
export default function Dashboard() {
  const { state, dispatch } = useApp();
  const { tasks, bugs, activity } = state;

  // Compute stats
  const totalTasks    = tasks.length;
  const openBugs      = bugs.filter(b => b.status === 'open').length;
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const inProgress    = tasks.filter(t => t.status === 'in-progress').length;
  const completionPct = Math.round((completedTasks / totalTasks) * 100);

  // Priority status colors
  const priorityColor = { high: 'var(--danger)', medium: 'var(--warning)', low: 'var(--success)' };

  return (
    <div className="fade-in">
      {/* ── Stat Cards ── */}
      <div className="stat-cards">
        <StatCard
          label="Total Tasks"
          value={totalTasks}
          icon={CheckSquare}
          iconBg="var(--accent-soft)"
          iconColor="var(--accent)"
          change="+3 this week"
          changeDir="up"
          sub=""
        />
        <StatCard
          label="Open Bugs"
          value={openBugs}
          icon={Bug}
          iconBg="var(--danger-soft)"
          iconColor="var(--danger)"
          change={openBugs > 3 ? 'Needs attention' : 'Under control'}
          changeDir={openBugs > 3 ? 'down' : 'up'}
          sub=""
        />
        <StatCard
          label="Completed"
          value={completedTasks}
          icon={Flame}
          iconBg="var(--success-soft)"
          iconColor="var(--success)"
          change={`${completionPct}% completion`}
          changeDir="up"
          sub=""
        />
        <StatCard
          label="In Progress"
          value={inProgress}
          icon={Clock}
          iconBg="var(--warning-soft)"
          iconColor="var(--warning)"
          change="Active sprints"
          changeDir="up"
          sub=""
        />
      </div>

      {/* ── Main Grid ── */}
      <div className="dashboard-grid">
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Weekly Progress Chart */}
          <div className="chart-card">
            <div className="chart-card-header">
              <h3 className="chart-card-title">Weekly Activity</h3>
              <div className="chart-legend">
                <div className="legend-item">
                  <div className="legend-dot" style={{ background: 'var(--accent)' }} />
                  Completed
                </div>
                <div className="legend-item">
                  <div className="legend-dot" style={{ background: 'var(--warning)' }} />
                  Created
                </div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={WEEKLY_PROGRESS} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="completedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}   />
                  </linearGradient>
                  <linearGradient id="createdGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="completed" name="Completed" stroke="#6366f1" strokeWidth={2} fill="url(#completedGrad)" dot={false} />
                <Area type="monotone" dataKey="created"   name="Created"   stroke="#f59e0b" strokeWidth={2} fill="url(#createdGrad)"   dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Tasks Table */}
          <div className="tasks-table-card">
            <div className="chart-card-header" style={{ padding: '16px 18px', borderBottom: '1px solid var(--border-subtle)', margin: 0 }}>
              <h3 className="chart-card-title">Recent Tasks</h3>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => dispatch({ type: 'SET_VIEW', payload: 'tasks' })}
              >
                View all <ArrowUpRight size={12} />
              </button>
            </div>
            <table className="tasks-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Assignee</th>
                  <th>Due</th>
                </tr>
              </thead>
              <tbody>
                {tasks.slice(0, 6).map(task => {
                  const member = getMember(task.assignee);
                  return (
                    <tr key={task.id}>
                      <td>
                        <div className="task-title-cell">
                          <div style={{ width: 3, height: 26, borderRadius: 2, background: priorityColor[task.priority], flexShrink: 0 }} />
                          <span className="truncate">{task.title}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                      </td>
                      <td>
                        <span className={`badge badge-${task.status}`}>{task.status.replace('-', ' ')}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div className="avatar" style={{ background: member.color, width: 22, height: 22, fontSize: '0.6rem' }}>
                            {member.avatar}
                          </div>
                          <span className="text-sm">{member.name.split(' ')[0]}</span>
                        </div>
                      </td>
                      <td>
                        <span className="text-sm text-secondary">{task.dueDate}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column – Activity Panel */}
        <div className="activity-panel">
          <div className="activity-header">
            <h3>Activity Feed</h3>
            <span className="text-xs text-muted">Today</span>
          </div>
          <div className="activity-list">
            {activity.slice(0, 8).map(item => {
              const member = getMember(item.user);
              const timeAgo = (() => {
                try { return formatDistanceToNow(new Date(item.time), { addSuffix: true }); }
                catch { return 'recently'; }
              })();
              return (
                <div className="activity-item" key={item.id}>
                  <div className="avatar" style={{ background: member.color, flexShrink: 0 }}>
                    {member.avatar}
                  </div>
                  <div className="activity-item-content">
                    <div className="activity-item-text">
                      <strong>{member.name.split(' ')[0]}</strong>
                      {' '}{item.action}{' '}
                      <span style={{ color: item.type === 'bug' ? 'var(--danger)' : 'var(--accent)' }}>
                        {item.type === 'bug' ? '🐛' : '✓'}
                      </span>
                      {' '}<strong>{item.target}</strong>
                    </div>
                    <div className="activity-item-time">{timeAgo}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
