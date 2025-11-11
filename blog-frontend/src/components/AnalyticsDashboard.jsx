import React, { useState, useEffect } from 'react';
import api from '../api';
import { 
  AreaChart, Area, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Legend as PieLegend
} from 'recharts';

// Helper for the stat cards
const StatCard = ({ title, value }) => (
  <div className="stat-card">
    <h3 className="stat-title">{title}</h3>
    <p className="stat-value">{value}</p>
  </div>
);

// Colors from your app.css
const COLORS = {
  primary: 'var(--color-primary)',   // Teal
  secondary: 'var(--color-secondary)', // Purple
  accent: 'var(--color-accent)'     // Amber
};

const PIE_COLORS = [COLORS.primary, COLORS.accent];
const TOTAL_STAT_COLORS = [COLORS.primary, COLORS.secondary, COLORS.accent, '#f59e0b']; // Using accent's base for 4th

// Custom label for the Pie Chart
const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize="16px" fontWeight="600">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

// Custom Tooltip for charts
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="tooltip-label">{label}</p>
        {payload.map((entry, index) => (
          <p key={`item-${index}`} className="tooltip-item" style={{ color: entry.color }}>
            {`${entry.name} : ${entry.value}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};


const AnalyticsDashboard = ({ user }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!user) return;
      try {
        setLoading(true);
        const response = await api.get('/users/analytics');
        setStats(response.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch analytics.");
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [user]);

  if (loading) return <p className="loading-message">Loading your analytics...</p>;
  if (error) return <p className="error-message">{error}</p>;
  if (!stats) return <p className="loading-message">No analytics data found.</p>;

  const { totalStats, chartData } = stats;

  // Data for Pie Chart
  const pieData = [
    { name: 'Total Likes', value: totalStats.totalLikes },
    { name: 'Total Comments', value: totalStats.totalComments },
  ];

  // Data for Total Stats Bar Chart
  const totalStatsData = [
    { name: 'Posts', value: totalStats.totalPosts },
    { name: 'Views', value: totalStats.totalViews },
    { name: 'Likes', value: totalStats.totalLikes },
    { name: 'Comments', value: totalStats.totalComments },
  ];

  return (
    <div className="analytics-dashboard">
      
      {/* 1. Total Stats Section */}
      <div className="stats-grid">
        <StatCard title="Total Posts" value={totalStats.totalPosts} />
        <StatCard title="Total Views" value={totalStats.totalViews} />
        <StatCard title="Total Likes" value={totalStats.totalLikes} />
        <StatCard title="Total Comments" value={totalStats.totalComments} />
      </div>

      {/* 2. Charts Section - NOW A 2x2 GRID */}
      <div className="analytics-grid">

        {/* 2a. Pie Chart for Total Engagement (FIXED HEIGHT) */}
        <div className="chart-container pie-chart-container">
          <h2 className="chart-title">Total Engagement</h2>
          {totalStats.totalLikes > 0 || totalStats.totalComments > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={140} // Slightly smaller radius to ensure fit
                  fill="#8884d8"
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <PieLegend 
                  iconType="circle"
                  wrapperStyle={{ 
                    paddingTop: '20px', 
                    borderTop: '2px solid var(--color-border)', 
                    marginTop: '20px'
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="chart-placeholder">No likes or comments yet to display.</p>
          )}
        </div>

        {/* 2b. NEW Vertical Bar Chart for Total Stats */}
        <div className="chart-container total-stats-bar-container">
          <h2 className="chart-title">Overall Stats Breakdown</h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart 
              data={totalStatsData} 
              layout="vertical" 
              margin={{ top: 10, right: 30, left: 10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis type="number" stroke="var(--color-text-muted)" />
              <YAxis dataKey="name" type="category" stroke="var(--color-text-muted)" />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                {totalStatsData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={TOTAL_STAT_COLORS[index % TOTAL_STAT_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>


        {/* 2c. Area Chart (REFINED to Views only) */}
        <div className="chart-container area-chart-container">
          <h2 className="chart-title">Top 5 Posts: View Trends</h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.secondary} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={COLORS.secondary} stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" stroke="var(--color-text-muted)" />
                <YAxis stroke="var(--color-text-muted)" />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" />
                <Area type="monotone" dataKey="views" stroke={COLORS.secondary} fillOpacity={1} fill="url(#colorViews)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <p className="chart-placeholder">Write some posts to see your analytics!</p>
          )}
        </div>

        {/* 2d. NEW Grouped Bar Chart for Engagement */}
        <div className="chart-container engagement-bar-container">
          <h2 className="chart-title">Top 5 Posts: Engagement</h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" stroke="var(--color-text-muted)" />
                <YAxis stroke="var(--color-text-muted)" />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
                <Legend iconType="circle" />
                <Bar dataKey="likes" fill={COLORS.primary} radius={[4, 4, 0, 0]} />
                <Bar dataKey="comments" fill={COLORS.accent} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="chart-placeholder">No post data to show engagement.</p>
          )}
        </div>

      </div>
    </div>
  );
};

export default AnalyticsDashboard;