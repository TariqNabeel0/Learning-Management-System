import React, { useState } from 'react';
import { 
  TrendingUp, TrendingDown, Users, BookOpen, 
  DollarSign, Clock, Award, Activity,
  Calendar, Download, Filter, MoreVertical,
  ArrowUpRight, ArrowDownRight, Minus
} from 'lucide-react';

interface StatCard {
  title: string;
  value: string | number;
  change: number;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  trend: 'up' | 'down' | 'neutral';
}

interface ChartData {
  label: string;
  value: number;
}

const ReportsAnalytics: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedChart, setSelectedChart] = useState('revenue');

  // Mock data for demonstration
  const statsData: StatCard[] = [
    {
      title: 'Total Revenue',
      value: '$124,563',
      change: 12.5,
      icon: <DollarSign size={24} />,
      color: '#10b981',
      bgColor: '#d1fae5',
      trend: 'up'
    },
    {
      title: 'Active Students',
      value: '3,462',
      change: 8.2,
      icon: <Users size={24} />,
      color: '#3b82f6',
      bgColor: '#dbeafe',
      trend: 'up'
    },
    {
      title: 'Total Courses',
      value: '156',
      change: -2.4,
      icon: <BookOpen size={24} />,
      color: '#8b5cf6',
      bgColor: '#e9d5ff',
      trend: 'down'
    },
    {
      title: 'Completion Rate',
      value: '78.5%',
      change: 5.1,
      icon: <Award size={24} />,
      color: '#f59e0b',
      bgColor: '#fef3c7',
      trend: 'up'
    }
  ];

  const revenueData: ChartData[] = [
    { label: 'Jan', value: 45000 },
    { label: 'Feb', value: 52000 },
    { label: 'Mar', value: 48000 },
    { label: 'Apr', value: 61000 },
    { label: 'May', value: 58000 },
    { label: 'Jun', value: 67000 },
    { label: 'Jul', value: 72000 }
  ];

  const courseData: ChartData[] = [
    { label: 'Web Dev', value: 45 },
    { label: 'Data Science', value: 32 },
    { label: 'Design', value: 28 },
    { label: 'Marketing', value: 23 },
    { label: 'Business', value: 28 }
  ];

  const topCourses = [
    { name: 'Complete Web Development Bootcamp', students: 892, revenue: '$12,456', rating: 4.8 },
    { name: 'Machine Learning A-Z', students: 756, revenue: '$10,234', rating: 4.7 },
    { name: 'UI/UX Design Masterclass', students: 623, revenue: '$8,123', rating: 4.9 },
    { name: 'Digital Marketing Complete Course', students: 512, revenue: '$6,789', rating: 4.6 },
    { name: 'Advanced React Development', students: 445, revenue: '$5,234', rating: 4.8 }
  ];

  const recentActivity = [
    { type: 'enrollment', user: 'John Doe', course: 'Web Development Bootcamp', time: '5 minutes ago' },
    { type: 'completion', user: 'Sarah Smith', course: 'UI/UX Design Masterclass', time: '12 minutes ago' },
    { type: 'enrollment', user: 'Mike Johnson', course: 'Machine Learning A-Z', time: '28 minutes ago' },
    { type: 'review', user: 'Emily Brown', course: 'Digital Marketing', time: '1 hour ago', rating: 5 },
    { type: 'enrollment', user: 'David Wilson', course: 'Advanced React', time: '2 hours ago' }
  ];

  const maxValue = Math.max(...(selectedChart === 'revenue' ? revenueData : courseData).map(d => d.value));

  return (
    <div style={{ padding: '2rem', background: '#f9fafb', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <h1 style={{ 
            fontSize: '2rem', 
            fontWeight: 'bold',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Analytics Overview
          </h1>
          
          <div style={{ display: 'flex', gap: '1rem' }}>
            <select 
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '0.5rem',
                border: '1px solid #e5e7eb',
                background: 'white',
                fontSize: '0.875rem',
                cursor: 'pointer'
              }}
            >
              <option value="week">Last 7 days</option>
              <option value="month">Last 30 days</option>
              <option value="quarter">Last 3 months</option>
              <option value="year">Last year</option>
            </select>
            
            <button style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              fontWeight: '500',
              cursor: 'pointer',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
            }}>
              <Download size={16} />
              Export Report
            </button>
          </div>
        </div>
        <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
          Track your platform's performance and growth metrics
        </p>
      </div>

      {/* Stats Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        {statsData.map((stat, index) => (
          <div key={index} style={{
            background: 'white',
            borderRadius: '1rem',
            padding: '1.5rem',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            border: '1px solid #e5e7eb',
            transition: 'all 0.3s ease',
            cursor: 'pointer'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 10px 20px rgba(0, 0, 0, 0.1)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                  {stat.title}
                </p>
                <h3 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827', marginBottom: '0.5rem' }}>
                  {stat.value}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  {stat.trend === 'up' ? (
                    <ArrowUpRight size={16} color="#10b981" />
                  ) : stat.trend === 'down' ? (
                    <ArrowDownRight size={16} color="#ef4444" />
                  ) : (
                    <Minus size={16} color="#6b7280" />
                  )}
                  <span style={{ 
                    fontSize: '0.875rem', 
                    fontWeight: '500',
                    color: stat.trend === 'up' ? '#10b981' : stat.trend === 'down' ? '#ef4444' : '#6b7280'
                  }}>
                    {stat.trend === 'up' ? '+' : ''}{stat.change}%
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                    vs last period
                  </span>
                </div>
              </div>
              <div style={{
                width: '48px',
                height: '48px',
                background: stat.bgColor,
                borderRadius: '0.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: stat.color
              }}>
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Revenue/Course Chart */}
        <div style={{
          background: 'white',
          borderRadius: '1rem',
          padding: '1.5rem',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827' }}>
              {selectedChart === 'revenue' ? 'Revenue Trend' : 'Course Distribution'}
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => setSelectedChart('revenue')}
                style={{
                  padding: '0.375rem 0.75rem',
                  background: selectedChart === 'revenue' ? '#667eea' : 'transparent',
                  color: selectedChart === 'revenue' ? 'white' : '#6b7280',
                  border: `1px solid ${selectedChart === 'revenue' ? '#667eea' : '#e5e7eb'}`,
                  borderRadius: '0.375rem',
                  fontSize: '0.75rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                Revenue
              </button>
              <button
                onClick={() => setSelectedChart('courses')}
                style={{
                  padding: '0.375rem 0.75rem',
                  background: selectedChart === 'courses' ? '#667eea' : 'transparent',
                  color: selectedChart === 'courses' ? 'white' : '#6b7280',
                  border: `1px solid ${selectedChart === 'courses' ? '#667eea' : '#e5e7eb'}`,
                  borderRadius: '0.375rem',
                  fontSize: '0.75rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                Courses
              </button>
            </div>
          </div>
          
          {/* Simple Bar Chart */}
          <div style={{ height: '300px', position: 'relative' }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'flex-end', 
              height: '100%', 
              gap: '1rem',
              paddingBottom: '2rem'
            }}>
              {(selectedChart === 'revenue' ? revenueData : courseData).map((item, index) => (
                <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{
                    width: '100%',
                    background: `linear-gradient(180deg, ${selectedChart === 'revenue' ? '#667eea' : '#8b5cf6'} 0%, ${selectedChart === 'revenue' ? '#764ba2' : '#a855f7'} 100%)`,
                    borderRadius: '0.5rem 0.5rem 0 0',
                    height: `${(item.value / maxValue) * 250}px`,
                    transition: 'height 0.3s ease',
                    cursor: 'pointer',
                    position: 'relative'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.opacity = '0.8';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.opacity = '1';
                  }}>
                    <div style={{
                      position: 'absolute',
                      top: '-2rem',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: '#1f2937',
                      color: 'white',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem',
                      fontWeight: '500',
                      whiteSpace: 'nowrap',
                      opacity: 0,
                      transition: 'opacity 0.2s ease'
                    }}
                    onMouseOver={(e) => { e.currentTarget.style.opacity = '1'; }}
                    onMouseOut={(e) => { e.currentTarget.style.opacity = '0'; }}>
                      {selectedChart === 'revenue' ? `$${item.value.toLocaleString()}` : `${item.value} courses`}
                    </div>
                  </div>
                  <span style={{ 
                    marginTop: '0.5rem', 
                    fontSize: '0.75rem', 
                    color: '#6b7280',
                    fontWeight: '500'
                  }}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div style={{
          background: 'white',
          borderRadius: '1rem',
          padding: '1.5rem',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827' }}>
              Recent Activity
            </h3>
            <Activity size={20} color="#6b7280" />
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '350px', overflowY: 'auto' }}>
            {recentActivity.map((activity, index) => (
              <div key={index} style={{
                display: 'flex',
                gap: '0.75rem',
                paddingBottom: '1rem',
                borderBottom: index < recentActivity.length - 1 ? '1px solid #f3f4f6' : 'none'
              }}>
                <div style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: activity.type === 'enrollment' ? '#3b82f6' : 
                              activity.type === 'completion' ? '#10b981' : 
                              '#f59e0b',
                  marginTop: '0.5rem',
                  flexShrink: 0
                }} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '0.875rem', color: '#111827', marginBottom: '0.25rem' }}>
                    <strong>{activity.user}</strong> {
                      activity.type === 'enrollment' ? 'enrolled in' :
                      activity.type === 'completion' ? 'completed' :
                      'reviewed'
                    } <strong>{activity.course}</strong>
                    {activity.rating && (
                      <span style={{ color: '#f59e0b', marginLeft: '0.5rem' }}>
                        {'★'.repeat(activity.rating)}
                      </span>
                    )}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                    {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Courses Table */}
      <div style={{
        background: 'white',
        borderRadius: '1rem',
        padding: '1.5rem',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827' }}>
            Top Performing Courses
          </h3>
          <button style={{
            padding: '0.5rem',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: '#6b7280',
            borderRadius: '0.375rem',
            transition: 'background 0.2s ease'
          }}
          onMouseOver={(e) => { e.currentTarget.style.background = '#f3f4f6'; }}
          onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; }}>
            <MoreVertical size={20} />
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>
                  Course Name
                </th>
                <th style={{ textAlign: 'center', padding: '0.75rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>
                  Students
                </th>
                <th style={{ textAlign: 'center', padding: '0.75rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>
                  Revenue
                </th>
                <th style={{ textAlign: 'center', padding: '0.75rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>
                  Rating
                </th>
              </tr>
            </thead>
            <tbody>
              {topCourses.map((course, index) => (
                <tr key={index} style={{ 
                  borderBottom: '1px solid #f3f4f6',
                  transition: 'background 0.2s ease',
                  cursor: 'pointer'
                }}
                onMouseOver={(e) => { e.currentTarget.style.background = '#f9fafb'; }}
                onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; }}>
                  <td style={{ padding: '1rem 0.75rem' }}>
                    <p style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>
                      {course.name}
                    </p>
                  </td>
                  <td style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                    <span style={{ 
                      padding: '0.25rem 0.75rem',
                      background: '#dbeafe',
                      color: '#1e40af',
                      borderRadius: '9999px',
                      fontSize: '0.875rem',
                      fontWeight: '500'
                    }}>
                      {course.students}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#10b981' }}>
                      {course.revenue}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
                      <span style={{ color: '#f59e0b' }}>★</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>
                        {course.rating}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportsAnalytics;