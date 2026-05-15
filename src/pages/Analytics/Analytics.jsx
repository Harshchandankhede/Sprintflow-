import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, ResponsiveContainer, RadarChart, PolarGrid,
  PolarAngleAxis, Radar,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { MONTHLY_VELOCITY, BUG_DISTRIBUTION, WEEKLY_PROGRESS } from '../../data/mockData';
import './Analytics.css';

// Custom dark-friendly tooltip
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'var(--bg-elevated)', border: '1px solid var(--border-default)',
      borderRadius: 10, padding: '8px 14px', fontSize: '0.78rem',
    }}>
      {label && <div style={{ fontWeight: 700, marginBottom: 4, color: 'var(--text-primary)' }}>{label}</div>}
      {payload.map(p => (
        <div key={p.name} style={{ color: p.fill || p.color, display: 'flex', gap: 6 }}>
          <span>{p.name}:</span><strong>{p.value}</strong>
        </div>
      ))}
    </div>
  );
}

// ── Metric Card ─────────────────────────────────────────────────────────────
function MetricCard({ label, value, sub, color }) {
  return (
    <div className="metric-card card-hover">
      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ fontSize: '2.2rem', fontWeight: 800, color: color || 'var(--text-primary)', letterSpacing: '-0.04em', lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 6 }}>{sub}</div>
    </div>
  );
}

// ── Main Analytics Page ──────────────────────────────────────────────────
export default function Analytics() {
  const { state } = useApp();
  const { tasks, bugs } = state;

  // Derived metrics
  const total       = tasks.length;
  const done        = tasks.filter(t => t.status === 'done').length;
  const inProgress  = tasks.filter(t => t.status === 'in-progress').length;
  const pending     = tasks.filter(t => t.status === 'todo').length;
  const openBugs    = bugs.filter(b => b.status === 'open').length;
  const resolvedBugs = bugs.filter(b => b.status === 'resolved').length;
  const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

  // Status breakdown for pie
  const statusData = [
    { name: 'Done',        value: done,       color: '#10b981' },
    { name: 'In Progress', value: inProgress,  color: '#f59e0b' },
    { name: 'To Do',       value: pending,     color: '#6366f1' },
    { name: 'Review',      value: tasks.filter(t => t.status === 'review').length, color: '#3b82f6' },
  ].filter(d => d.value > 0);

  // Priority breakdown
  const priorityData = [
    { name: 'High',   tasks: tasks.filter(t => t.priority === 'high').length,   bugs: bugs.filter(b => b.severity === 'high').length },
    { name: 'Medium', tasks: tasks.filter(t => t.priority === 'medium').length, bugs: bugs.filter(b => b.severity === 'medium').length },
    { name: 'Low',    tasks: tasks.filter(t => t.priority === 'low').length,    bugs: bugs.filter(b => b.severity === 'low').length },
  ];

  // Custom pie label
  const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return percent > 0.08 ? (
      <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central" style={{ fontSize: 11, fontWeight: 700 }}>
        {`${Math.round(percent * 100)}%`}
      </text>
    ) : null;
  };

  return (
    <div className="fade-in">
      <div className="section-header">
        <div className="section-title"><h2>Analytics</h2></div>
      </div>

      {/* ── Key Metrics ── */}
      <div className="metrics-grid">
        <MetricCard label="Completion Rate" value={`${completionRate}%`} sub={`${done} of ${total} tasks`} color="var(--accent)" />
        <MetricCard label="Open Bugs"   value={openBugs}    sub="Needs attention" color={openBugs > 3 ? 'var(--danger)' : 'var(--success)'} />
        <MetricCard label="Resolved Bugs" value={resolvedBugs} sub="All time" color="var(--success)" />
        <MetricCard label="In Progress" value={inProgress} sub="Active tasks" color="var(--warning)" />
      </div>

      {/* ── Charts Row 1 ── */}
      <div className="charts-row">
        {/* Monthly Velocity */}
        <div className="chart-card" style={{ flex: 2 }}>
          <div className="chart-card-header">
            <h3 className="chart-card-title">Monthly Velocity</h3>
            <div className="chart-legend">
              <div className="legend-item"><div className="legend-dot" style={{ background: 'var(--accent)' }} />Tasks</div>
              <div className="legend-item"><div className="legend-dot" style={{ background: 'var(--danger)' }} />Bugs</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={MONTHLY_VELOCITY} margin={{ top: 5, right: 5, left: -20, bottom: 0 }} barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="tasks" name="Tasks" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="bugs"  name="Bugs"  fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Task Status Pie */}
        <div className="chart-card" style={{ flex: 1, minWidth: 240 }}>
          <div className="chart-card-header">
            <h3 className="chart-card-title">Task Status</h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                dataKey="value"
                labelLine={false}
                label={renderLabel}
              >
                {statusData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          {/* Legend */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 4 }}>
            {statusData.map(d => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color }} />
                {d.name} ({d.value})
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Charts Row 2 ── */}
      <div className="charts-row" style={{ marginTop: 18 }}>
        {/* Priority vs Bugs */}
        <div className="chart-card" style={{ flex: 1 }}>
          <div className="chart-card-header">
            <h3 className="chart-card-title">Tasks vs Bugs by Priority</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={priorityData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }} />
              <Bar dataKey="tasks" name="Tasks" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="bugs"  name="Bugs"  fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Bug Distribution Pie */}
        <div className="chart-card" style={{ flex: 1, minWidth: 240 }}>
          <div className="chart-card-header">
            <h3 className="chart-card-title">Bug Severity Distribution</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={BUG_DISTRIBUTION}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                labelLine={false}
                label={renderLabel}
              >
                {BUG_DISTRIBUTION.map((entry, i) => (
                  <Cell key={i} fill={entry.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 4 }}>
            {BUG_DISTRIBUTION.map(d => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color }} />
                {d.name}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
