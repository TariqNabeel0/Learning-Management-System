import React from 'react';
import { Users, UserCheck, UserX, TrendingUp, Clock, Award, Search, Filter, Download } from 'lucide-react';

const ReportsStudents: React.FC = () => {
  const studentStats = [
    { label: 'Total Students', value: '3,462', change: '+12%', color: '#3b82f6' },
    { label: 'Active Students', value: '2,891', change: '+8%', color: '#10b981' },
    { label: 'Inactive Students', value: '571', change: '-3%', color: '#ef4444' },
    { label: 'Avg. Completion Rate', value: '78.5%', change: '+5%', color: '#f59e0b' }
  ];

  const students = [
    { id: 1, name: 'John Doe', email: 'john@example.com', enrolledCourses: 5, completedCourses: 3, progress: 60, lastActive: '2 hours ago', status: 'active' },
    { id: 2, name: 'Sarah Smith', email: 'sarah@example.com', enrolledCourses: 3, completedCourses: 2, progress: 67, lastActive: '1 day ago', status: 'active' },
    { id: 3, name: 'Mike Johnson', email: 'mike@example.com', enrolledCourses: 7, completedCourses: 7, progress: 100, lastActive: '5 hours ago', status: 'active' },
    { id: 4, name: 'Emily Brown', email: 'emily@example.com', enrolledCourses: 2, completedCourses: 0, progress: 15, lastActive: '1 week ago', status: 'inactive' },
    { id: 5, name: 'David Wilson', email: 'david@example.com', enrolledCourses: 4, completedCourses: 2, progress: 50, lastActive: '3 days ago', status: 'active' }
  ];

  return (
    <div style={{ padding: '2rem', background: '#f9fafb', minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ 
          fontSize: '2rem', 
          fontWeight: 'bold',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '0.5rem'
        }}>
          Student Reports
        </h1>
        <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
          Monitor student progress and engagement
        </p>
      </div>

      {/* Stats Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        {studentStats.map((stat, index) => (
          <div key={index} style={{
            background: 'white',
            borderRadius: '0.75rem',
            padding: '1.5rem',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
            border: '1px solid #e5e7eb'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>{stat.label}</p>
              <span style={{ 
                fontSize: '0.75rem', 
                color: stat.change.startsWith('+') ? '#10b981' : '#ef4444',
                fontWeight: '500'
              }}>
                {stat.change}
              </span>
            </div>
            <p style={{ fontSize: '2rem', fontWeight: 'bold', color: stat.color }}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Students Table */}
      <div style={{
        background: 'white',
        borderRadius: '1rem',
        padding: '1.5rem',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#111827' }}>
            Student List
          </h3>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              background: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              cursor: 'pointer'
            }}>
              <Filter size={16} />
              Filter
            </button>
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
              Export
            </button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>
                  Student
                </th>
                <th style={{ textAlign: 'center', padding: '0.75rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>
                  Enrolled
                </th>
                <th style={{ textAlign: 'center', padding: '0.75rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>
                  Completed
                </th>
                <th style={{ textAlign: 'center', padding: '0.75rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>
                  Progress
                </th>
                <th style={{ textAlign: 'center', padding: '0.75rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>
                  Last Active
                </th>
                <th style={{ textAlign: 'center', padding: '0.75rem', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '1rem 0.75rem' }}>
                    <div>
                      <p style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>
                        {student.name}
                      </p>
                      <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                        {student.email}
                      </p>
                    </div>
                  </td>
                  <td style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                      {student.enrolledCourses}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                      {student.completedCourses}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ 
                        flex: 1, 
                        height: '6px', 
                        background: '#e5e7eb', 
                        borderRadius: '3px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${student.progress}%`,
                          height: '100%',
                          background: student.progress >= 80 ? '#10b981' : student.progress >= 50 ? '#f59e0b' : '#ef4444',
                          transition: 'width 0.3s ease'
                        }} />
                      </div>
                      <span style={{ fontSize: '0.75rem', fontWeight: '500' }}>
                        {student.progress}%
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                      {student.lastActive}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 0.75rem', textAlign: 'center' }}>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      background: student.status === 'active' ? '#dcfce7' : '#fee2e2',
                      color: student.status === 'active' ? '#16a34a' : '#dc2626',
                      borderRadius: '9999px',
                      fontSize: '0.75rem',
                      fontWeight: '500'
                    }}>
                      {student.status}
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

export default ReportsStudents;