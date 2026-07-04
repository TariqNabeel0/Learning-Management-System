import React, { useState } from 'react';
import { DollarSign, TrendingUp, ShoppingCart, CreditCard, Calendar, Download, PieChart, ArrowUpRight } from 'lucide-react';

const ReportsRevenue: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  
  const revenueStats = [
    { label: 'Total Revenue', value: '$124,563', change: '+15.3%', icon: <DollarSign size={20} />, color: '#10b981' },
    { label: 'Average Order Value', value: '$67.45', change: '+8.2%', icon: <ShoppingCart size={20} />, color: '#3b82f6' },
    { label: 'Total Transactions', value: '1,847', change: '+12.1%', icon: <CreditCard size={20} />, color: '#8b5cf6' },
    { label: 'Refund Rate', value: '2.3%', change: '-0.5%', icon: <PieChart size={20} />, color: '#f59e0b' }
  ];

  const topSellingCourses = [
    { name: 'Complete Web Development Bootcamp', sales: 234, revenue: '$15,678', growth: '+23%' },
    { name: 'Machine Learning A-Z', sales: 189, revenue: '$12,456', growth: '+18%' },
    { name: 'UI/UX Design Masterclass', sales: 156, revenue: '$9,234', growth: '+12%' },
    { name: 'Digital Marketing Complete Course', sales: 134, revenue: '$7,890', growth: '+9%' },
    { name: 'Advanced React Development', sales: 112, revenue: '$6,543', growth: '+15%' }
  ];

  const monthlyRevenue = [
    { month: 'Jan', revenue: 45678, transactions: 234 },
    { month: 'Feb', revenue: 52345, transactions: 267 },
    { month: 'Mar', revenue: 48901, transactions: 251 },
    { month: 'Apr', revenue: 61234, transactions: 298 },
    { month: 'May', revenue: 58765, transactions: 312 },
    { month: 'Jun', revenue: 67890, transactions: 345 },
    { month: 'Jul', revenue: 72345, transactions: 378 }
  ];

  const maxRevenue = Math.max(...monthlyRevenue.map(m => m.revenue));

  return (
    <div style={{ padding: '2rem', background: '#f9fafb', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ 
              fontSize: '2rem', 
              fontWeight: 'bold',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: '0.5rem'
            }}>
              Revenue Reports
            </h1>
            <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
              Track your revenue and financial performance
            </p>
          </div>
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
              cursor: 'pointer'
            }}>
              <Download size={16} />
              Export Financial Report
            </button>
          </div>
        </div>
      </div>

      {/* Revenue Stats */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        {revenueStats.map((stat, index) => (
          <div key={index} style={{
            background: 'white',
            borderRadius: '1rem',
            padding: '1.5rem',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            border: '1px solid #e5e7eb',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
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
                  {stat.label}
                </p>
                <h3 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827', marginBottom: '0.5rem' }}>
                  {stat.value}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <ArrowUpRight size={16} color={stat.change.startsWith('+') ? '#10b981' : '#ef4444'} />
                  <span style={{ 
                    fontSize: '0.875rem', 
                    fontWeight: '500',
                    color: stat.change.startsWith('+') ? '#10b981' : '#ef4444'
                  }}>
                    {stat.change}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                    vs last period
                  </span>
                </div>
              </div>
              <div style={{
                width: '48px',
                height: '48px',
                background: `${stat.color}20`,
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

      {/* Revenue Chart */}
      <div style={{
        background: 'white',
        borderRadius: '1rem',
        padding: '1.5rem',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb',
        marginBottom: '2rem'
      }}>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', marginBottom: '1.5rem' }}>
          Monthly Revenue Trend
        </h3>
        
        <div style={{ height: '300px', position: 'relative' }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'flex-end', 
            height: '100%', 
            gap: '1rem',
            paddingBottom: '2rem'
          }}>
            {monthlyRevenue.map((month, index) => (
              <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: '100%', position: 'relative' }}>
                  <div style={{
                    width: '100%',
                    background: 'linear-gradient(180deg, #10b981 0%, #059669 100%)',
                    borderRadius: '0.5rem 0.5rem 0 0',
                    height: `${(month.revenue / maxRevenue) * 250}px`,
                    transition: 'height 0.3s ease',
                    cursor: 'pointer',
                    position: 'relative'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.opacity = '0.8';
                    const tooltip = e.currentTarget.querySelector('.tooltip') as HTMLElement;
                    if (tooltip) tooltip.style.opacity = '1';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.opacity = '1';
                    const tooltip = e.currentTarget.querySelector('.tooltip') as HTMLElement;
                    if (tooltip) tooltip.style.opacity = '0';
                  }}>
                    <div 
                      className="tooltip"
                      style={{
                        position: 'absolute',
                        top: '-3rem',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        background: '#1f2937',
                        color: 'white',
                        padding: '0.5rem',
                        borderRadius: '0.375rem',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        whiteSpace: 'nowrap',
                        opacity: 0,
                        transition: 'opacity 0.2s ease',
                        zIndex: 10
                      }}
                    >
                      <div>${month.revenue.toLocaleString()}</div>
                      <div style={{ fontSize: '0.625rem', color: '#9ca3af' }}>
                        {month.transactions} transactions
                      </div>
                    </div>
                  </div>
                </div>
                <span style={{ 
                  marginTop: '0.5rem', 
                  fontSize: '0.75rem', 
                  color: '#6b7280',
                  fontWeight: '500'
                }}>
                  {month.month}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Selling Courses */}
      <div style={{
        background: 'white',
        borderRadius: '1rem',
        padding: '1.5rem',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb'
      }}>
        <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827', marginBottom: '1.5rem' }}>
          Top Revenue Generating Courses
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>
                  Course Name
                </th>
                <th style={{ textAlign: 'center', padding: '0.75rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>
                  Sales
                </th>
                <th style={{ textAlign: 'center', padding: '0.75rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>
                  Revenue
                </th>
                <th style={{ textAlign: 'center', padding: '0.75rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>
                  Growth
                </th>
              </tr>
            </thead>
            <tbody>
              {topSellingCourses.map((course, index) => (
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
                    <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                      {course.sales}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#10b981' }}>
                      {course.revenue}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      background: '#dcfce7',
                      color: '#16a34a',
                      borderRadius: '9999px',
                      fontSize: '0.75rem',
                      fontWeight: '500',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}>
                      <TrendingUp size={14} />
                      {course.growth}
                    </span>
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

export default ReportsRevenue;