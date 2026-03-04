import React, { useState, useEffect } from 'react';
import api from '../api';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

/* ═══════════════════════════════════════════════════════
   Analytics — Command Center
   Bento grid layout with glowing glassmorphic pods
   ═══════════════════════════════════════════════════════ */

// Stat Pod
const StatPod = ({ title, value, change, icon }) => (
  <div className="stat-card-lg">
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div className="stat-title">{title}</div>
        <div className="stat-value">{value}</div>
      </div>
      {icon && <span style={{ fontSize: '1.5rem', opacity: 0.4 }}>{icon}</span>}
    </div>
    {change && (
      <div className="stat-change" style={{ color: change.startsWith('+') ? 'var(--success)' : 'var(--danger)' }}>
        {change} vs last period
      </div>
    )}
  </div>
);

const PALETTE = ['#6366f1', '#8b5cf6', '#06b6d4', '#f59e0b', '#ec4899', '#10b981'];

const AnalyticsDashboard = ({ user }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!user) return;
      try {
        const response = await api.get('/users/analytics');
        setStats(response.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchAnalytics();
  }, [user]);

  if (loading) return <p className="loading-message">Crunching numbers...</p>;
  if (!stats) return <p className="loading-message">No analytics data available.</p>;

  const { totalStats, chartData } = stats;

  const pieData = [
    { name: 'Likes', value: totalStats.totalLikes || 0 },
    { name: 'Comments', value: totalStats.totalComments || 0 },
    { name: 'Views', value: totalStats.totalViews || 0 },
  ];

  // Engagement rate calculation
  const totalEngagements = (totalStats.totalLikes || 0) + (totalStats.totalComments || 0);
  const engagementRate = totalStats.totalViews > 0
    ? ((totalEngagements / totalStats.totalViews) * 100).toFixed(1)
    : '0';

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    return (
      <div style={{
        background: '#0f172a',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '12px',
        padding: '0.75rem 1rem',
        boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      }}>
        <p style={{ margin: 0, fontWeight: 600, color: '#f1f5f9', fontSize: '0.85rem' }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: p.color }}>
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="analytics-page">
      <div className="dashboard-header">
        <div className="dashboard-title">Command Center</div>
        <p style={{ color: 'var(--text-tertiary)', margin: 0, fontSize: '0.9rem' }}>
          Real-time metrics from your content.
        </p>
      </div>

      <div className="dashboard-grid">
        {/* Row 1: Four Stat Pods */}
        <div className="grid-col-1">
          <StatPod title="Total Posts" value={totalStats.totalPosts || 0} icon="📝" />
        </div>
        <div className="grid-col-1">
          <StatPod title="Total Views" value={totalStats.totalViews || 0} icon="👁️" />
        </div>
        <div className="grid-col-1">
          <StatPod title="Total Likes" value={totalStats.totalLikes || 0} icon="❤️" />
        </div>
        <div className="grid-col-1">
          <StatPod title="Engagement Rate" value={`${engagementRate}%`} icon="📊" />
        </div>

        {/* Row 2: View Trends (2 cols) + Engagement Bar (2 cols) */}
        <div className="chart-card grid-col-2">
          <h3>View Trends</h3>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={PALETTE[2]} stopOpacity={0.6} />
                  <stop offset="95%" stopColor={PALETTE[2]} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" stroke="var(--text-tertiary)" fontSize={12} tickLine={false} />
              <YAxis stroke="var(--text-tertiary)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="views" stroke={PALETTE[2]} strokeWidth={2} fillOpacity={1} fill="url(#gradViews)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card grid-col-2">
          <h3>Post Engagement</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData && chartData.slice(0, 6)} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" stroke="var(--text-tertiary)" fontSize={12} tickLine={false} />
              <YAxis stroke="var(--text-tertiary)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="likes" fill={PALETTE[0]} radius={[6, 6, 0, 0]} />
              <Bar dataKey="comments" fill={PALETTE[1]} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Row 3: Interaction Split Pie (2 cols) + Top Posts Table (2 cols) */}
        <div className="chart-card grid-col-2">
          <h3>Interaction Split</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
                stroke="none"
              >
                {pieData.map((entry, i) => (
                  <Cell key={`cell-${i}`} fill={PALETTE[i % PALETTE.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Top Posts Table */}
        <div className="chart-card grid-col-2" style={{ height: 'auto', minHeight: '340px' }}>
          <h3>Top Performing Posts</h3>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <th style={{ textAlign: 'left', padding: '0.6rem 0', color: 'var(--text-tertiary)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Post</th>
                  <th style={{ textAlign: 'right', padding: '0.6rem 0', color: 'var(--text-tertiary)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Views</th>
                  <th style={{ textAlign: 'right', padding: '0.6rem 0', color: 'var(--text-tertiary)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Likes</th>
                </tr>
              </thead>
              <tbody>
                {chartData && chartData.slice(0, 8).map((post, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '0.6rem 0', color: 'var(--text-primary)', fontWeight: 500, maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {post.name}
                    </td>
                    <td style={{ textAlign: 'right', padding: '0.6rem 0', color: 'var(--text-secondary)' }}>{post.views || 0}</td>
                    <td style={{ textAlign: 'right', padding: '0.6rem 0', color: 'var(--text-secondary)' }}>{post.likes || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;