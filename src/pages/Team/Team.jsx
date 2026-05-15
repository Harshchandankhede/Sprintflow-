import { TEAM_MEMBERS } from '../../data/mockData';
import { useApp } from '../../context/AppContext';
import { Github, Mail, ExternalLink } from 'lucide-react';
import './Team.css';

const ROLES = ['Team Lead', 'Frontend Dev', 'Backend Dev', 'QA Engineer', 'DevOps'];
const SKILLS = [
  ['React', 'TypeScript', 'Figma'],
  ['Node.js', 'GraphQL', 'Python'],
  ['Python', 'PostgreSQL', 'Redis'],
  ['Cypress', 'Jest', 'Selenium'],
  ['Docker', 'Kubernetes', 'CI/CD'],
];

export default function Team() {
  const { state } = useApp();
  const { tasks, bugs, activity } = state;

  const getStats = (memberId) => ({
    tasks:    tasks.filter(t => t.assignee === memberId).length,
    done:     tasks.filter(t => t.assignee === memberId && t.status === 'done').length,
    bugs:     bugs.filter(b => b.assignee === memberId).length,
    activity: activity.filter(a => a.user === memberId).length,
  });

  return (
    <div className="fade-in">
      <div className="section-header">
        <div className="section-title">
          <h2>Team</h2>
          <span className="count-chip">{TEAM_MEMBERS.length} members</span>
        </div>
      </div>

      <div className="team-grid">
        {TEAM_MEMBERS.map((member, i) => {
          const stats = getStats(member.id);
          const completionPct = stats.tasks > 0 ? Math.round((stats.done / stats.tasks) * 100) : 0;

          return (
            <div key={member.id} className="team-card card-hover">
              {/* Header */}
              <div className="team-card-header">
                <div className="avatar avatar-lg" style={{ background: member.color, width: 52, height: 52, fontSize: '1rem' }}>
                  {member.avatar}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{member.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{ROLES[i]}</div>
                  <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap' }}>
                    {SKILLS[i].map(s => <span key={s} className="tag" style={{ fontSize: '0.65rem' }}>{s}</span>)}
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="team-stats">
                <div className="team-stat">
                  <div className="team-stat-value">{stats.tasks}</div>
                  <div className="team-stat-label">Tasks</div>
                </div>
                <div className="team-stat">
                  <div className="team-stat-value" style={{ color: 'var(--success)' }}>{stats.done}</div>
                  <div className="team-stat-label">Done</div>
                </div>
                <div className="team-stat">
                  <div className="team-stat-value" style={{ color: 'var(--danger)' }}>{stats.bugs}</div>
                  <div className="team-stat-label">Bugs</div>
                </div>
                <div className="team-stat">
                  <div className="team-stat-value" style={{ color: 'var(--info)' }}>{stats.activity}</div>
                  <div className="team-stat-label">Actions</div>
                </div>
              </div>

              {/* Progress */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: 5 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Completion rate</span>
                  <span style={{ fontWeight: 700, color: completionPct >= 50 ? 'var(--success)' : 'var(--warning)' }}>{completionPct}%</span>
                </div>
                <div className="progress-bar-wrap">
                  <div
                    className="progress-bar-fill"
                    style={{ width: `${completionPct}%`, background: completionPct >= 50 ? 'var(--success)' : 'var(--warning)' }}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                <button className="btn btn-ghost btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                  <Mail size={12} /> Message
                </button>
                <button className="btn btn-ghost btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                  <ExternalLink size={12} /> Profile
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
