import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Clock, Award, Shield, Users, BarChart, Calendar, ChevronRight, CheckCircle, XCircle, AlertTriangle, TrendingUp, Search, Filter, Download, Eye } from 'lucide-react';

interface Assessment {
  id: number;
  title: string;
  description: string;
  courseId: number;
  courseName: string;
  type: 'Mid-term' | 'Final' | 'Module Test' | 'Certification';
  questions: number;
  totalMarks: number;
  duration: number; // in minutes
  passingMarks: number;
  attempts: {
    allowed: number;
    used: number;
  };
  schedule: {
    startDate: string;
    endDate: string;
    timeLimit: boolean;
  };
  proctoring: boolean;
  status: 'scheduled' | 'ongoing' | 'completed' | 'graded';
  studentStatus: 'not-started' | 'in-progress' | 'submitted' | 'passed' | 'failed';
  score?: number;
  grade?: string;
  submittedAt?: string;
  participants: number;
  avgScore: number;
  passRate: number;
  tags: string[];
}

const AssessmentQuiz: React.FC = () => {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState<Assessment[]>([
    {
      id: 1,
      title: 'React Fundamentals Mid-term Assessment',
      description: 'Comprehensive assessment covering React basics, components, state, and props',
      courseId: 1,
      courseName: 'Complete Web Development',
      type: 'Mid-term',
      questions: 40,
      totalMarks: 100,
      duration: 90,
      passingMarks: 60,
      attempts: { allowed: 2, used: 1 },
      schedule: {
        startDate: '2024-01-25',
        endDate: '2024-01-27',
        timeLimit: true
      },
      proctoring: true,
      status: 'ongoing',
      studentStatus: 'passed',
      score: 78,
      grade: 'B+',
      submittedAt: '2024-01-26',
      participants: 234,
      avgScore: 72,
      passRate: 78,
      tags: ['React', 'Components', 'State Management']
    },
    {
      id: 2,
      title: 'JavaScript ES6+ Certification Exam',
      description: 'Final certification exam for modern JavaScript features and best practices',
      courseId: 1,
      courseName: 'Complete Web Development',
      type: 'Certification',
      questions: 60,
      totalMarks: 150,
      duration: 120,
      passingMarks: 105,
      attempts: { allowed: 3, used: 0 },
      schedule: {
        startDate: '2024-02-01',
        endDate: '2024-02-03',
        timeLimit: true
      },
      proctoring: true,
      status: 'scheduled',
      studentStatus: 'not-started',
      participants: 189,
      avgScore: 0,
      passRate: 0,
      tags: ['JavaScript', 'ES6+', 'Certification']
    },
    {
      id: 3,
      title: 'Module 3: Database Design Assessment',
      description: 'Test your understanding of database design principles and SQL',
      courseId: 1,
      courseName: 'Complete Web Development',
      type: 'Module Test',
      questions: 25,
      totalMarks: 50,
      duration: 45,
      passingMarks: 30,
      attempts: { allowed: 3, used: 2 },
      schedule: {
        startDate: '2024-01-20',
        endDate: '2024-01-22',
        timeLimit: false
      },
      proctoring: false,
      status: 'graded',
      studentStatus: 'passed',
      score: 42,
      grade: 'A-',
      submittedAt: '2024-01-21',
      participants: 267,
      avgScore: 38,
      passRate: 82,
      tags: ['Database', 'SQL', 'Design']
    },
    {
      id: 4,
      title: 'Machine Learning Final Assessment',
      description: 'Comprehensive final exam covering all ML algorithms and concepts',
      courseId: 3,
      courseName: 'Machine Learning A-Z',
      type: 'Final',
      questions: 50,
      totalMarks: 200,
      duration: 180,
      passingMarks: 140,
      attempts: { allowed: 1, used: 0 },
      schedule: {
        startDate: '2024-02-10',
        endDate: '2024-02-12',
        timeLimit: true
      },
      proctoring: true,
      status: 'scheduled',
      studentStatus: 'not-started',
      participants: 145,
      avgScore: 0,
      passRate: 0,
      tags: ['ML', 'Algorithms', 'Final Exam']
    },
    {
      id: 5,
      title: 'Mobile UI/UX Design Project Assessment',
      description: 'Practical assessment for mobile design principles and implementation',
      courseId: 2,
      courseName: 'React Native - The Practical Guide',
      type: 'Module Test',
      questions: 20,
      totalMarks: 80,
      duration: 60,
      passingMarks: 48,
      attempts: { allowed: 2, used: 1 },
      schedule: {
        startDate: '2024-01-18',
        endDate: '2024-01-20',
        timeLimit: false
      },
      proctoring: false,
      status: 'completed',
      studentStatus: 'failed',
      score: 35,
      grade: 'F',
      submittedAt: '2024-01-19',
      participants: 123,
      avgScore: 52,
      passRate: 65,
      tags: ['UI/UX', 'Mobile', 'Design']
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'scheduled' | 'ongoing' | 'completed' | 'graded'>('all');

  const assessmentTypes = ['all', 'Mid-term', 'Final', 'Module Test', 'Certification'];

  const filteredAssessments = assessments.filter(assessment => {
    const matchesSearch = assessment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         assessment.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         assessment.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = filterType === 'all' || assessment.type === filterType;
    const matchesStatus = filterStatus === 'all' || assessment.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const totalStats = {
    totalAssessments: assessments.length,
    activeAssessments: assessments.filter(a => a.status === 'ongoing' || a.status === 'scheduled').length,
    completedAssessments: assessments.filter(a => a.studentStatus === 'submitted' || a.studentStatus === 'passed' || a.studentStatus === 'failed').length,
    avgPerformance: assessments.filter(a => a.score !== undefined).reduce((sum, a) => sum + (a.score! / a.totalMarks * 100), 0) / assessments.filter(a => a.score !== undefined).length || 0
  };

  const styles = {
    page: {
      animation: 'fadeIn 0.5s ease-out'
    },
    header: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '2rem',
      borderRadius: '1rem',
      color: 'white',
      boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
      marginBottom: '2rem',
      position: 'relative' as 'relative',
      overflow: 'hidden'
    },
    headerBg: {
      position: 'absolute' as 'absolute',
      top: '-50%',
      right: '-20%',
      width: '60%',
      height: '200%',
      background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)',
      transform: 'rotate(45deg)'
    },
    headerContent: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap' as 'wrap',
      gap: '1rem',
      position: 'relative' as 'relative',
      zIndex: 1
    },
    title: {
      fontSize: '2rem',
      fontWeight: '700',
      marginBottom: '0.5rem'
    },
    subtitle: {
      fontSize: '1rem',
      opacity: 0.9
    },
    btnPrimary: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.75rem 1.5rem',
      background: 'white',
      color: '#667eea',
      border: 'none',
      borderRadius: '0.75rem',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '1.5rem',
      marginBottom: '2rem'
    },
    statCard: {
      background: 'white',
      padding: '1.5rem',
      borderRadius: '1rem',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      position: 'relative' as 'relative',
      overflow: 'hidden',
      transition: 'all 0.3s ease'
    },
    filters: {
      display: 'flex',
      gap: '1rem',
      marginBottom: '2rem',
      flexWrap: 'wrap' as 'wrap',
      alignItems: 'center'
    },
    searchBox: {
      position: 'relative' as 'relative',
      flex: 1,
      maxWidth: '400px'
    },
    searchInput: {
      width: '100%',
      padding: '0.75rem 1rem 0.75rem 3rem',
      border: '2px solid #e5e7eb',
      borderRadius: '0.75rem',
      fontSize: '0.875rem',
      transition: 'all 0.3s ease',
      outline: 'none'
    },
    select: {
      padding: '0.5rem 1rem',
      border: '2px solid #e5e7eb',
      background: 'white',
      borderRadius: '0.5rem',
      fontSize: '0.875rem',
      fontWeight: '500',
      color: '#4a5568',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      outline: 'none'
    },
    grid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
      gap: '1.5rem'
    },
    card: {
      background: 'white',
      borderRadius: '1rem',
      overflow: 'hidden',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
      transition: 'all 0.3s ease',
      position: 'relative' as 'relative',
      border: '2px solid transparent'
    },
    cardHeader: {
      padding: '1.5rem',
      background: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
      borderBottom: '1px solid #e5e7eb'
    },
    typeIcon: {
      width: '50px',
      height: '50px',
      borderRadius: '0.75rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '1rem',
      color: 'white',
      fontSize: '1.5rem'
    },
    statusBadge: {
      position: 'absolute' as 'absolute',
      top: '1rem',
      right: '1rem',
      padding: '0.25rem 0.75rem',
      borderRadius: '9999px',
      fontSize: '0.75rem',
      fontWeight: '600',
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem'
    },
    cardContent: {
      padding: '1.5rem'
    },
    assessmentTitle: {
      fontSize: '1.25rem',
      fontWeight: '700',
      color: '#1a202c',
      marginBottom: '0.5rem',
      lineHeight: 1.3
    },
    assessmentDesc: {
      fontSize: '0.875rem',
      color: '#6b7280',
      lineHeight: 1.5,
      marginBottom: '1rem'
    },
    courseName: {
      fontSize: '0.875rem',
      color: '#667eea',
      fontWeight: '500',
      marginBottom: '1rem'
    },
    infoGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '1rem',
      marginBottom: '1rem'
    },
    infoCard: {
      padding: '0.75rem',
      background: '#f9fafb',
      borderRadius: '0.5rem',
      border: '1px solid #e5e7eb'
    },
    infoLabel: {
      fontSize: '0.75rem',
      color: '#6b7280',
      marginBottom: '0.25rem'
    },
    infoValue: {
      fontSize: '0.875rem',
      fontWeight: '600',
      color: '#1a202c',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem'
    },
    scheduleInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.75rem',
      background: '#fef3c7',
      borderRadius: '0.5rem',
      marginBottom: '1rem',
      fontSize: '0.875rem',
      color: '#92400e'
    },
    tags: {
      display: 'flex',
      gap: '0.5rem',
      flexWrap: 'wrap' as 'wrap',
      marginBottom: '1rem'
    },
    tag: {
      padding: '0.25rem 0.5rem',
      background: '#f3f4f6',
      borderRadius: '0.375rem',
      fontSize: '0.75rem',
      color: '#4b5563'
    },
    performanceSection: {
      padding: '1rem',
      background: '#f9fafb',
      borderRadius: '0.75rem',
      marginBottom: '1rem'
    },
    performanceHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '0.75rem'
    },
    scoreDisplay: {
      fontSize: '2rem',
      fontWeight: '700',
      color: '#1a202c'
    },
    gradeDisplay: {
      padding: '0.5rem 1rem',
      borderRadius: '0.5rem',
      fontSize: '1.25rem',
      fontWeight: '700'
    },
    cardFooter: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1rem 1.5rem',
      borderTop: '1px solid #e5e7eb',
      background: '#fafafa'
    },
    attemptsInfo: {
      fontSize: '0.875rem',
      color: '#6b7280'
    },
    actionBtn: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 1rem',
      border: 'none',
      borderRadius: '0.5rem',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    }
  };

  const getTypeColor = (type: string) => {
    switch(type) {
      case 'Mid-term': return '#3b82f6';
      case 'Final': return '#dc2626';
      case 'Module Test': return '#10b981';
      case 'Certification': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'scheduled': return { bg: '#dbeafe', color: '#1e40af', icon: Calendar };
      case 'ongoing': return { bg: '#fef3c7', color: '#d97706', icon: Clock };
      case 'completed': return { bg: '#e0e7ff', color: '#4f46e5', icon: CheckCircle };
      case 'graded': return { bg: '#d1fae5', color: '#065f46', icon: Award };
      default: return { bg: '#f3f4f6', color: '#6b7280', icon: AlertTriangle };
    }
  };

  const getGradeColor = (grade?: string) => {
    if (!grade) return { bg: '#f3f4f6', color: '#6b7280' };
    if (grade.startsWith('A')) return { bg: '#d1fae5', color: '#065f46' };
    if (grade.startsWith('B')) return { bg: '#dbeafe', color: '#1e40af' };
    if (grade.startsWith('C')) return { bg: '#fef3c7', color: '#d97706' };
    return { bg: '#fee2e2', color: '#dc2626' };
  };

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerBg}></div>
        <div style={styles.headerContent}>
          <div>
            <h1 style={styles.title}>Assessment Quizzes</h1>
            <p style={styles.subtitle}>Formal assessments and certification exams</p>
          </div>
          <button 
            style={styles.btnPrimary}
            onClick={() => navigate('/assessment-quiz/create')}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.15)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.1)';
            }}
          >
            <FileText size={20} />
            Create Assessment
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={styles.statsGrid}>
        <div 
          style={{
            ...styles.statCard,
            background: 'linear-gradient(135deg, #fff 0%, #e0e7ff 100%)'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.12)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
          }}
        >
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '1rem',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <FileText size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#1a202c' }}>{totalStats.totalAssessments}</h3>
            <p style={{ fontSize: '0.875rem', color: '#718096' }}>Total Assessments</p>
          </div>
        </div>

        <div 
          style={{
            ...styles.statCard,
            background: 'linear-gradient(135deg, #fff 0%, #fef3c7 100%)'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.12)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
          }}
        >
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '1rem',
            background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <Clock size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#1a202c' }}>{totalStats.activeAssessments}</h3>
            <p style={{ fontSize: '0.875rem', color: '#718096' }}>Active/Upcoming</p>
          </div>
        </div>

        <div 
          style={{
            ...styles.statCard,
            background: 'linear-gradient(135deg, #fff 0%, #d1fae5 100%)'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.12)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
          }}
        >
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '1rem',
            background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <CheckCircle size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#1a202c' }}>{totalStats.completedAssessments}</h3>
            <p style={{ fontSize: '0.875rem', color: '#718096' }}>Completed</p>
          </div>
        </div>

        <div 
          style={{
            ...styles.statCard,
            background: 'linear-gradient(135deg, #fff 0%, #fce7f3 100%)'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 8px 30px rgba(0, 0, 0, 0.12)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
          }}
        >
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '1rem',
            background: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <BarChart size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#1a202c' }}>{Math.round(totalStats.avgPerformance)}%</h3>
            <p style={{ fontSize: '0.875rem', color: '#718096' }}>Avg Performance</p>
          </div>
          <div style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem',
            fontSize: '0.75rem',
            color: '#10b981'
          }}>
            <TrendingUp size={14} />
            +5%
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={styles.filters}>
        <div style={styles.searchBox}>
          <Search 
            size={20} 
            style={{
              position: 'absolute',
              left: '1rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#a0aec0'
            }}
          />
          <input
            type="text"
            placeholder="Search assessments..."
            style={styles.searchInput}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#667eea';
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = '#e5e7eb';
              e.currentTarget.style.boxShadow = 'none';
            }}
          />
        </div>

        <select 
          style={styles.select}
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          {assessmentTypes.map(type => (
            <option key={type} value={type}>{type === 'all' ? 'All Types' : type}</option>
          ))}
        </select>

        <select 
          style={styles.select}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as any)}
        >
          <option value="all">All Status</option>
          <option value="scheduled">Scheduled</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
          <option value="graded">Graded</option>
        </select>
      </div>

      {/* Assessments Grid */}
      <div style={styles.grid}>
        {filteredAssessments.map((assessment) => {
          const StatusIcon = getStatusColor(assessment.status).icon;
          const canRetake = assessment.attempts.used < assessment.attempts.allowed;
          
          return (
            <div 
              key={assessment.id} 
              style={{
                ...styles.card,
                borderColor: assessment.status === 'ongoing' ? '#fbbf24' : 'transparent'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 10px 40px rgba(0, 0, 0, 0.12)';
                if (assessment.status !== 'ongoing') {
                  e.currentTarget.style.borderColor = '#667eea';
                }
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
                e.currentTarget.style.borderColor = assessment.status === 'ongoing' ? '#fbbf24' : 'transparent';
              }}
            >
              <div style={styles.cardHeader}>
                <div style={{
                  ...styles.typeIcon,
                  background: getTypeColor(assessment.type)
                }}>
                  <FileText size={24} />
                </div>
                <div style={{
                  ...styles.statusBadge,
                  backgroundColor: getStatusColor(assessment.status).bg,
                  color: getStatusColor(assessment.status).color
                }}>
                  <StatusIcon size={14} />
                  {assessment.status}
                </div>
                <div style={styles.courseName}>{assessment.courseName}</div>
                <h3 style={styles.assessmentTitle}>{assessment.title}</h3>
                <p style={styles.assessmentDesc}>{assessment.description}</p>
              </div>

              <div style={styles.cardContent}>
                <div style={styles.infoGrid}>
                  <div style={styles.infoCard}>
                    <div style={styles.infoLabel}>Questions</div>
                    <div style={styles.infoValue}>
                      <FileText size={14} />
                      {assessment.questions} Questions
                    </div>
                  </div>
                  <div style={styles.infoCard}>
                    <div style={styles.infoLabel}>Total Marks</div>
                    <div style={styles.infoValue}>
                      <Award size={14} />
                      {assessment.totalMarks} Marks
                    </div>
                  </div>
                  <div style={styles.infoCard}>
                    <div style={styles.infoLabel}>Duration</div>
                    <div style={styles.infoValue}>
                      <Clock size={14} />
                      {assessment.duration} Minutes
                    </div>
                  </div>
                  <div style={styles.infoCard}>
                    <div style={styles.infoLabel}>Passing Marks</div>
                    <div style={styles.infoValue}>
                      <Shield size={14} />
                      {assessment.passingMarks} ({Math.round(assessment.passingMarks/assessment.totalMarks*100)}%)
                    </div>
                  </div>
                </div>

                {assessment.schedule.timeLimit && (
                  <div style={styles.scheduleInfo}>
                    <Calendar size={16} />
                    Available: {assessment.schedule.startDate} to {assessment.schedule.endDate}
                  </div>
                )}

                <div style={styles.tags}>
                  {assessment.proctoring && (
                    <span style={{
                      ...styles.tag,
                      background: '#fee2e2',
                      color: '#dc2626'
                    }}>
                      <Shield size={12} style={{ marginRight: '0.25rem' }} />
                      Proctored
                    </span>
                  )}
                  {assessment.tags.map((tag, index) => (
                    <span key={index} style={styles.tag}>{tag}</span>
                  ))}
                </div>

                {assessment.score !== undefined && (
                  <div style={styles.performanceSection}>
                    <div style={styles.performanceHeader}>
                      <div>
                        <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.25rem' }}>Your Score</div>
                        <div style={styles.scoreDisplay}>
                          {assessment.score}/{assessment.totalMarks}
                        </div>
                      </div>
                      <div style={{
                        ...styles.gradeDisplay,
                        backgroundColor: getGradeColor(assessment.grade).bg,
                        color: getGradeColor(assessment.grade).color
                      }}>
                        {assessment.grade}
                      </div>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.5rem' }}>
                      Submitted on {assessment.submittedAt}
                    </div>
                  </div>
                )}
              </div>

              <div style={styles.cardFooter}>
                <div style={styles.attemptsInfo}>
                  Attempts: {assessment.attempts.used}/{assessment.attempts.allowed}
                </div>

                <button 
                  style={{
                    ...styles.actionBtn,
                    background: assessment.status === 'ongoing' || (assessment.status === 'scheduled' && new Date() >= new Date(assessment.schedule.startDate))
                      ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                      : assessment.studentStatus === 'passed' || assessment.studentStatus === 'failed'
                        ? '#f3f4f6'
                        : '#e5e7eb',
                    color: assessment.status === 'ongoing' || (assessment.status === 'scheduled' && new Date() >= new Date(assessment.schedule.startDate))
                      ? 'white' 
                      : '#6b7280'
                  }}
                  disabled={assessment.status === 'scheduled' && new Date() < new Date(assessment.schedule.startDate)}
                  onMouseOver={(e) => {
                    if (assessment.status === 'ongoing' || canRetake) {
                      e.currentTarget.style.transform = 'translateX(3px)';
                      e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
                    }
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'translateX(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {assessment.status === 'ongoing' ? (
                    <>
                      Continue Assessment
                      <ChevronRight size={16} />
                    </>
                  ) : assessment.status === 'scheduled' ? (
                    <>
                      {new Date() >= new Date(assessment.schedule.startDate) ? 'Start Assessment' : 'Not Available Yet'}
                      <Calendar size={16} />
                    </>
                  ) : assessment.studentStatus === 'passed' || assessment.studentStatus === 'failed' ? (
                    <>
                      {canRetake ? 'Retake Assessment' : 'View Results'}
                      {canRetake ? <ChevronRight size={16} /> : <Eye size={16} />}
                    </>
                  ) : (
                    <>
                      View Details
                      <Eye size={16} />
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AssessmentQuiz;