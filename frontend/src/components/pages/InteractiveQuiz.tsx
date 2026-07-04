import React, { useEffect, useState } from 'react';
import { Play, Clock, Trophy, Target, Users, Star, ChevronRight, Award, BookOpen, CheckCircle, XCircle, AlertCircle, BarChart, Zap, TrendingUp, Search, Filter } from 'lucide-react';
import quizService, { Quiz as BackendQuiz } from '../../services/quizService';

interface Quiz {
  id: number;
  title: string;
  description: string;
  courseId: number;
  courseName: string;
  questions: number;
  duration: number; // in minutes
  difficulty: 'Easy' | 'Medium' | 'Hard';
  type: 'Multiple Choice' | 'True/False' | 'Mixed';
  passingScore: number;
  attempts: number;
  bestScore: number;
  avgScore: number;
  participants: number;
  status: 'active' | 'upcoming' | 'completed';
  thumbnail: string;
  tags: string[];
  createdAt: string;
}

const InteractiveQuiz: React.FC = () => {
  // Backend quizzes (CRUD-enabled)
  const [backendQuizzes, setBackendQuizzes] = useState<BackendQuiz[]>([]);
  const [loadingBackend, setLoadingBackend] = useState<boolean>(false);
  const [editQuizId, setEditQuizId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState<string>('');
  const [editStatus, setEditStatus] = useState<'draft' | 'published' | 'archived'>('draft');
  
  // View quiz questions modal
  const [viewingQuiz, setViewingQuiz] = useState<BackendQuiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  
  // Interactive quiz state
  const [userAnswers, setUserAnswers] = useState<{[key: number]: string | string[]}>({});
  const [showResults, setShowResults] = useState<{[key: number]: boolean}>({});
  const [quizScore, setQuizScore] = useState<{correct: number, total: number}>({correct: 0, total: 0});
  
  // Load backend quizzes on mount
  useEffect(() => {
    loadBackendQuizzes();
  }, []);

  const loadBackendQuizzes = async () => {
    setLoadingBackend(true);
    try {
      const response = await quizService.listQuizzes({ status: 'all', page: 1, page_size: 100 });
      setBackendQuizzes(response?.data ?? []);
    } catch (err) {
      console.error('Failed to load quizzes from backend:', err);
    } finally {
      setLoadingBackend(false);
    }
  };

  const beginEdit = (q: BackendQuiz) => {
    if (!q || !q.id) return;
    setEditQuizId(q.id);
    setEditTitle(q.title || '');
    setEditStatus((q.status as any) || 'draft');
  };

  const cancelEdit = () => {
    setEditQuizId(null);
    setEditTitle('');
    setEditStatus('draft');
  };

  const saveEdit = async () => {
    if (!editQuizId) return;
    try {
      await quizService.updateQuiz(editQuizId, { title: editTitle, status: editStatus });
      await loadBackendQuizzes();
    } catch (err) {
      console.error('Failed to update quiz:', err);
    } finally {
      cancelEdit();
    }
  };

  const deleteQuiz = async (id?: string) => {
    if (!id) return;
    try {
      await quizService.deleteQuiz(id);
      await loadBackendQuizzes();
    } catch (err) {
      console.error('Failed to delete quiz:', err);
    }
  };

  // Map backend quiz shape to the UI card shape used by static quizzes
  const mapBackendToUI = (b: BackendQuiz): any /* mapped to Quiz shape */ => {
    const statusMap: Record<string, 'active' | 'upcoming' | 'completed'> = {
      published: 'active',
      draft: 'upcoming',
      archived: 'completed'
    };
    return {
      id: (b.id as any),
      title: b.title,
      description: '',
      courseId: 0,
      courseName: 'Course',
      questions: Array.isArray(b.questions) ? b.questions.length : 0,
      duration: 30,
      difficulty: 'Medium',
      type: 'Multiple Choice',
      passingScore: 60,
      attempts: 0,
      bestScore: 0,
      avgScore: 0,
      participants: 0,
      status: statusMap[(b.status as any) || 'draft'] || 'upcoming',
      thumbnail: '🧩',
      tags: (b.languages as any) || [],
      createdAt: (b.createdAt as any) || ''
    };
  };


  const [quizzes, setQuizzes] = useState<Quiz[]>([
    {
      id: 1,
      title: 'React Fundamentals Quiz',
      description: 'Test your knowledge of React basics, components, and hooks',
      courseId: 1,
      courseName: 'Complete Web Development',
      questions: 20,
      duration: 30,
      difficulty: 'Easy',
      type: 'Multiple Choice',
      passingScore: 70,
      attempts: 3,
      bestScore: 85,
      avgScore: 78,
      participants: 234,
      status: 'active',
      thumbnail: '⚛️',
      tags: ['React', 'Components', 'Hooks'],
      createdAt: '2024-01-20'
    },
    {
      id: 2,
      title: 'Advanced State Management',
      description: 'Challenge yourself with Redux and Context API questions',
      courseId: 1,
      courseName: 'Complete Web Development',
      questions: 25,
      duration: 45,
      difficulty: 'Hard',
      type: 'Mixed',
      passingScore: 75,
      attempts: 1,
      bestScore: 68,
      avgScore: 68,
      participants: 156,
      status: 'active',
      thumbnail: '🎯',
      tags: ['Redux', 'Context', 'State'],
      createdAt: '2024-01-22'
    },
    {
      id: 3,
      title: 'JavaScript ES6+ Features',
      description: 'Modern JavaScript syntax and features quiz',
      courseId: 1,
      courseName: 'Complete Web Development',
      questions: 15,
      duration: 20,
      difficulty: 'Medium',
      type: 'Multiple Choice',
      passingScore: 65,
      attempts: 2,
      bestScore: 92,
      avgScore: 88,
      participants: 312,
      status: 'completed',
      thumbnail: '🚀',
      tags: ['JavaScript', 'ES6', 'Modern JS'],
      createdAt: '2024-01-18'
    },
    {
      id: 4,
      title: 'Machine Learning Basics',
      description: 'Introduction to ML concepts and algorithms',
      courseId: 3,
      courseName: 'Machine Learning A-Z',
      questions: 30,
      duration: 60,
      difficulty: 'Medium',
      type: 'Mixed',
      passingScore: 70,
      attempts: 0,
      bestScore: 0,
      avgScore: 0,
      participants: 89,
      status: 'upcoming',
      thumbnail: '🤖',
      tags: ['ML', 'Algorithms', 'AI'],
      createdAt: '2024-01-25'
    },
    {
      id: 5,
      title: 'Mobile UI/UX Principles',
      description: 'Test your understanding of mobile design patterns',
      courseId: 2,
      courseName: 'React Native - The Practical Guide',
      questions: 18,
      duration: 25,
      difficulty: 'Easy',
      type: 'True/False',
      passingScore: 60,
      attempts: 4,
      bestScore: 95,
      avgScore: 82,
      participants: 145,
      status: 'active',
      thumbnail: '📱',
      tags: ['UI/UX', 'Mobile', 'Design'],
      createdAt: '2024-01-21'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'upcoming' | 'completed'>('all');

  const difficulties = ['all', 'Easy', 'Medium', 'Hard'];

  const filteredQuizzes = quizzes.filter(quiz => {
    const matchesSearch = quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesDifficulty = filterDifficulty === 'all' || quiz.difficulty === filterDifficulty;
    const matchesStatus = filterStatus === 'all' || quiz.status === filterStatus;
    return matchesSearch && matchesDifficulty && matchesStatus;
  });

  const totalStats = {
    totalQuizzes: quizzes.length,
    activeQuizzes: quizzes.filter(q => q.status === 'active').length,
    totalParticipants: quizzes.reduce((sum, q) => sum + q.participants, 0),
    avgPassRate: quizzes.filter(q => q.attempts > 0).reduce((sum, q) => sum + (q.avgScore >= q.passingScore ? 100 : 0), 0) / quizzes.filter(q => q.attempts > 0).length || 0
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
      gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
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
      padding: '1.5rem 1.5rem 0',
      position: 'relative' as 'relative'
    },
    thumbnail: {
      width: '80px',
      height: '80px',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: '1rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '2.5rem',
      marginBottom: '1rem',
      boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
    },
    statusBadge: {
      position: 'absolute' as 'absolute',
      top: '1.5rem',
      right: '1.5rem',
      padding: '0.25rem 0.75rem',
      borderRadius: '9999px',
      fontSize: '0.75rem',
      fontWeight: '600',
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem'
    },
    cardContent: {
      padding: '0 1.5rem 1.5rem'
    },
    quizTitle: {
      fontSize: '1.25rem',
      fontWeight: '700',
      color: '#1a202c',
      marginBottom: '0.5rem',
      lineHeight: 1.3
    },
    quizDesc: {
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
    quizInfo: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '0.75rem',
      marginBottom: '1rem',
      padding: '1rem',
      background: '#f9fafb',
      borderRadius: '0.75rem'
    },
    infoItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontSize: '0.875rem',
      color: '#4b5563'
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
    progressSection: {
      marginBottom: '1rem'
    },
    progressHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: '0.5rem',
      fontSize: '0.875rem'
    },
    progressBar: {
      height: '8px',
      background: '#e5e7eb',
      borderRadius: '4px',
      overflow: 'hidden',
      marginBottom: '0.5rem'
    },
    progressFill: {
      height: '100%',
      borderRadius: '4px',
      transition: 'width 0.6s ease'
    },
    scoreInfo: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: '0.75rem',
      color: '#6b7280'
    },
    cardFooter: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '1rem 1.5rem',
      borderTop: '1px solid #e5e7eb',
      background: '#fafafa'
    },
    difficultyBadge: {
      padding: '0.25rem 0.75rem',
      borderRadius: '9999px',
      fontSize: '0.75rem',
      fontWeight: '600'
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

  const getDifficultyColor = (difficulty: string) => {
    switch(difficulty) {
      case 'Easy': return { bg: '#d1fae5', color: '#065f46' };
      case 'Medium': return { bg: '#fef3c7', color: '#d97706' };
      case 'Hard': return { bg: '#fee2e2', color: '#dc2626' };
      default: return { bg: '#f3f4f6', color: '#6b7280' };
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'active': return { bg: '#d1fae5', color: '#065f46', icon: Play };
      case 'upcoming': return { bg: '#dbeafe', color: '#1e40af', icon: Clock };
      case 'completed': return { bg: '#f3f4f6', color: '#6b7280', icon: CheckCircle };
      default: return { bg: '#f3f4f6', color: '#6b7280', icon: AlertCircle };
    }
  };

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerBg}></div>
        <div style={styles.headerContent}>
          <div>
            <h1 style={styles.title}>Interactive Quizzes</h1>
            <p style={styles.subtitle}>Engage with dynamic quizzes to test your knowledge</p>
          </div>
          <button 
            style={styles.btnPrimary}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.15)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.1)';
            }}
          >
            <Zap size={20} />
            Create Quiz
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
            <Target size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#1a202c' }}>{totalStats.totalQuizzes}</h3>
            <p style={{ fontSize: '0.875rem', color: '#718096' }}>Total Quizzes</p>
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
            <Play size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#1a202c' }}>{totalStats.activeQuizzes}</h3>
            <p style={{ fontSize: '0.875rem', color: '#718096' }}>Active Quizzes</p>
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
            <Users size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#1a202c' }}>{totalStats.totalParticipants.toLocaleString()}</h3>
            <p style={{ fontSize: '0.875rem', color: '#718096' }}>Participants</p>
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
            +23%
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
            <Trophy size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#1a202c' }}>{Math.round(totalStats.avgPassRate)}%</h3>
            <p style={{ fontSize: '0.875rem', color: '#718096' }}>Avg Pass Rate</p>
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
            placeholder="Search quizzes..."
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
          value={filterDifficulty}
          onChange={(e) => setFilterDifficulty(e.target.value)}
        >
          {difficulties.map(diff => (
            <option key={diff} value={diff}>{diff === 'all' ? 'All Difficulties' : diff}</option>
          ))}
        </select>

        <select 
          style={styles.select}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as any)}
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="upcoming">Upcoming</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {/* Backend Quizzes rendered with the same stylish UI */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 1rem' }}>Quizzes (from backend)</h2>
        {loadingBackend ? (
          <div>Loading...</div>
        ) : backendQuizzes.length === 0 ? (
          <div style={{ color: '#6b7280' }}>No quizzes found</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '1.5rem' }}>
            {backendQuizzes.map((bq) => {
              const quiz = mapBackendToUI(bq);
              const StatusIcon = getStatusColor(quiz.status).icon;
              const progressPercentage = quiz.attempts > 0 ? (quiz.bestScore / 100) * 100 : 0;
              return (
                <div 
                  key={quiz.id} 
                  style={{
                    ...styles.card,
                    opacity: quiz.status === 'completed' ? 0.9 : 1
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'translateY(-5px)';
                    e.currentTarget.style.boxShadow = '0 10px 40px rgba(0, 0, 0, 0.12)';
                    e.currentTarget.style.borderColor = '#667eea';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
                    e.currentTarget.style.borderColor = 'transparent';
                  }}
                >
                  <div style={styles.cardHeader}>
                    <div style={styles.thumbnail}>
                      {quiz.thumbnail}
                    </div>
                    <div style={{
                      ...styles.statusBadge,
                      backgroundColor: getStatusColor(quiz.status).bg,
                      color: getStatusColor(quiz.status).color
                    }}>
                      <StatusIcon size={14} />
                      {quiz.status}
                    </div>
                  </div>

                  <div style={styles.cardContent}>
                    <div style={styles.courseName}>{quiz.courseName}</div>
                    <h3 style={styles.quizTitle}>{quiz.title}</h3>
                    {quiz.description && <p style={styles.quizDesc}>{quiz.description}</p>}

                    <div style={styles.quizInfo}>
                      <div style={styles.infoItem}>
                        <BookOpen size={14} />
                        {quiz.questions} Questions
                      </div>
                      <div style={styles.infoItem}>
                        <Clock size={14} />
                        {quiz.duration} Minutes
                      </div>
                      <div style={styles.infoItem}>
                        <Target size={14} />
                        Pass: {quiz.passingScore}%
                      </div>
                      <div style={styles.infoItem}>
                        <Users size={14} />
                        {quiz.participants} Taken
                      </div>
                    </div>

                    <div style={styles.tags}>
                      {quiz.tags.map((tag: string, index: number) => (
                        <span key={index} style={styles.tag}>{tag}</span>
                      ))}
                    </div>

                    {quiz.attempts > 0 && (
                      <div style={styles.progressSection}>
                        <div style={styles.progressHeader}>
                          <span style={{ color: '#6b7280' }}>Your Progress</span>
                          <span style={{ fontWeight: '600', color: '#1a202c' }}>{quiz.bestScore}%</span>
                        </div>
                        <div style={styles.progressBar}>
                          <div 
                            style={{
                              ...styles.progressFill,
                              width: `${progressPercentage}%`,
                              background: quiz.bestScore >= quiz.passingScore 
                                ? 'linear-gradient(90deg, #10b981 0%, #34d399 100%)' 
                                : 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)'
                            }}
                          />
                        </div>
                        <div style={styles.scoreInfo}>
                          <span>Attempts: {quiz.attempts}</span>
                          <span>Average: {quiz.avgScore}%</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div style={styles.cardFooter}>
                    <span style={{
                      ...styles.difficultyBadge,
                      backgroundColor: getDifficultyColor(quiz.difficulty).bg,
                      color: getDifficultyColor(quiz.difficulty).color
                    }}>
                      {quiz.difficulty}
                    </span>

                    {/* Delete action for backend quiz */}
                    <button
                      onClick={() => {
                        if (typeof window !== 'undefined' && window.confirm('Delete this quiz?')) {
                          deleteQuiz(bq.id);
                        }
                      }}
                      style={{
                        ...styles.actionBtn,
                        background: '#fee2e2',
                        border: '1px solid #fecaca',
                        color: '#dc2626'
                      }}
                    >
                      Delete
                    </button>

                    <button 
                      onClick={() => {
                        setViewingQuiz(bq);
                        setCurrentQuestionIndex(0);
                        setSelectedLanguage(bq.defaultLanguage || 'en');
                        // Reset quiz state
                        setUserAnswers({});
                        setShowResults({});
                        setQuizScore({correct: 0, total: 0});
                      }}
                      style={{
                        ...styles.actionBtn,
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white'
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.transform = 'translateX(3px)';
                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.transform = 'translateX(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      View Questions
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quizzes Grid (demo static cards below remain for visual richness) */}
      <div style={styles.grid}>
        {filteredQuizzes.map((quiz) => {
          const StatusIcon = getStatusColor(quiz.status).icon;
          const progressPercentage = quiz.attempts > 0 ? (quiz.bestScore / 100) * 100 : 0;
          
          return (
            <div 
              key={quiz.id} 
              style={{
                ...styles.card,
                opacity: quiz.status === 'completed' ? 0.9 : 1
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 10px 40px rgba(0, 0, 0, 0.12)';
                e.currentTarget.style.borderColor = '#667eea';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.08)';
                e.currentTarget.style.borderColor = 'transparent';
              }}
            >
              <div style={styles.cardHeader}>
                <div style={styles.thumbnail}>
                  {quiz.thumbnail}
                </div>
                <div style={{
                  ...styles.statusBadge,
                  backgroundColor: getStatusColor(quiz.status).bg,
                  color: getStatusColor(quiz.status).color
                }}>
                  <StatusIcon size={14} />
                  {quiz.status}
                </div>
              </div>

              <div style={styles.cardContent}>
                <div style={styles.courseName}>{quiz.courseName}</div>
                <h3 style={styles.quizTitle}>{quiz.title}</h3>
                <p style={styles.quizDesc}>{quiz.description}</p>

                <div style={styles.quizInfo}>
                  <div style={styles.infoItem}>
                    <BookOpen size={14} />
                    {quiz.questions} Questions
                  </div>
                  <div style={styles.infoItem}>
                    <Clock size={14} />
                    {quiz.duration} Minutes
                  </div>
                  <div style={styles.infoItem}>
                    <Target size={14} />
                    Pass: {quiz.passingScore}%
                  </div>
                  <div style={styles.infoItem}>
                    <Users size={14} />
                    {quiz.participants} Taken
                  </div>
                </div>

                <div style={styles.tags}>
                  {quiz.tags.map((tag, index) => (
                    <span key={index} style={styles.tag}>{tag}</span>
                  ))}
                </div>

                {quiz.attempts > 0 && (
                  <div style={styles.progressSection}>
                    <div style={styles.progressHeader}>
                      <span style={{ color: '#6b7280' }}>Your Progress</span>
                      <span style={{ fontWeight: '600', color: '#1a202c' }}>{quiz.bestScore}%</span>
                    </div>
                    <div style={styles.progressBar}>
                      <div 
                        style={{
                          ...styles.progressFill,
                          width: `${progressPercentage}%`,
                          background: quiz.bestScore >= quiz.passingScore 
                            ? 'linear-gradient(90deg, #10b981 0%, #34d399 100%)' 
                            : 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)'
                        }}
                      />
                    </div>
                    <div style={styles.scoreInfo}>
                      <span>Attempts: {quiz.attempts}</span>
                      <span>Average: {quiz.avgScore}%</span>
                    </div>
                  </div>
                )}
              </div>

              <div style={styles.cardFooter}>
                <span style={{
                  ...styles.difficultyBadge,
                  backgroundColor: getDifficultyColor(quiz.difficulty).bg,
                  color: getDifficultyColor(quiz.difficulty).color
                }}>
                  {quiz.difficulty}
                </span>

                <button 
                  style={{
                    ...styles.actionBtn,
                    background: quiz.status === 'active' 
                      ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                      : quiz.status === 'upcoming' 
                        ? '#e5e7eb'
                        : '#f3f4f6',
                    color: quiz.status === 'active' ? 'white' : '#6b7280'
                  }}
                  disabled={quiz.status === 'upcoming'}
                  onMouseOver={(e) => {
                    if (quiz.status === 'active') {
                      e.currentTarget.style.transform = 'translateX(3px)';
                      e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
                    }
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'translateX(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {quiz.status === 'active' ? (
                    <>
                      {quiz.attempts > 0 ? 'Retake Quiz' : 'Start Quiz'}
                      <ChevronRight size={16} />
                    </>
                  ) : quiz.status === 'upcoming' ? (
                    <>
                      Coming Soon
                      <Clock size={16} />
                    </>
                  ) : (
                    <>
                      View Results
                      <BarChart size={16} />
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quiz Questions Viewer Modal */}
      {viewingQuiz && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '20px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '20px',
            maxWidth: '900px',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
          }}>
            {/* Modal Header */}
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              padding: '24px',
              borderTopLeftRadius: '20px',
              borderTopRightRadius: '20px',
              color: 'white'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>{viewingQuiz.title}</h2>
                <button
                  onClick={() => setViewingQuiz(null)}
                  style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '8px 16px',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}
                >
                  ✕ Close
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <p style={{ margin: 0, opacity: 0.9 }}>
                  {viewingQuiz.questions?.length || 0} Questions Total
                </p>
                {quizScore.total > 0 && (
                  <p style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>
                    Score: {quizScore.correct}/{quizScore.total} ({Math.round((quizScore.correct/quizScore.total) * 100)}%)
                  </p>
                )}
              </div>
              
              {/* Language Selector */}
              {viewingQuiz.languages && viewingQuiz.languages.length > 1 && (
                <div style={{ marginTop: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {viewingQuiz.languages.map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setSelectedLanguage(lang)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '8px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '500',
                        background: selectedLanguage === lang ? 'white' : 'rgba(255, 255, 255, 0.2)',
                        color: selectedLanguage === lang ? '#667eea' : 'white'
                      }}
                    >
                      {lang.toUpperCase()}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Question Content */}
            <div style={{ padding: '24px' }}>
              {viewingQuiz.questions && viewingQuiz.questions.length > 0 ? (
                <>
                  {(() => {
                    const question = viewingQuiz.questions[currentQuestionIndex];
                    const content = question.content?.[selectedLanguage];
                    
                    // Debug logging
                    console.log('Current Question:', question);
                    console.log('Question Type:', question.type);
                    console.log('Correct Answer:', question.correctAnswer);
                    console.log('Content for language', selectedLanguage, ':', content);
                    
                    if (!content) {
                      return (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                          <AlertCircle size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
                          <p>No content available for language: {selectedLanguage}</p>
                        </div>
                      );
                    }

                    return (
                      <div>
                        {/* Question Header */}
                        <div style={{
                          background: 'linear-gradient(to right, #f3f4f6, #e5e7eb)',
                          padding: '20px',
                          borderRadius: '12px',
                          marginBottom: '24px',
                          borderLeft: '4px solid #667eea'
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#1f2937', margin: 0 }}>
                              Question {currentQuestionIndex + 1}
                            </h3>
                            <span style={{
                              padding: '4px 12px',
                              background: '#dbeafe',
                              color: '#1e40af',
                              borderRadius: '12px',
                              fontSize: '12px',
                              fontWeight: '600'
                            }}>
                              {question.type.replace('_', ' ').toUpperCase()}
                            </span>
                          </div>
                          <p style={{ fontSize: '16px', color: '#374151', margin: 0, lineHeight: '1.6' }}>
                            {content.question}
                          </p>
                          {content.description && (
                            <p style={{ fontSize: '14px', color: '#6b7280', marginTop: '8px', fontStyle: 'italic' }}>
                              {content.description}
                            </p>
                          )}
                          {question.timestamp && (
                            <p style={{ fontSize: '12px', color: '#9ca3af', marginTop: '8px' }}>
                              📍 Timestamp: {question.timestamp}
                            </p>
                          )}
                        </div>

                        {/* Answer Options */}
                        {question.type === 'single_choice' && content.options && (
                          <div style={{ marginBottom: '24px' }}>
                            <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#6b7280', marginBottom: '12px' }}>
                              Options:
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              {content.options.map((option, idx) => {
                                const isCorrect = question.correctAnswer === option;
                                const userAnswer = userAnswers[currentQuestionIndex];
                                const isSelected = userAnswer === option;
                                const showResult = showResults[currentQuestionIndex];
                                
                                let borderColor = '#e5e7eb';
                                let bgColor = 'white';
                                
                                if (isSelected && !showResult) {
                                  borderColor = '#667eea';
                                  bgColor = '#ede9fe';
                                } else if (showResult) {
                                  if (isCorrect) {
                                    borderColor = '#10b981';
                                    bgColor = '#d1fae5';
                                  } else if (isSelected) {
                                    borderColor = '#ef4444';
                                    bgColor = '#fee2e2';
                                  }
                                }
                                
                                return (
                                  <div
                                    key={idx}
                                    onClick={() => {
                                      if (!showResult) {
                                        setUserAnswers({...userAnswers, [currentQuestionIndex]: option});
                                      }
                                    }}
                                    style={{
                                      padding: '16px',
                                      borderRadius: '12px',
                                      border: `2px solid ${borderColor}`,
                                      background: bgColor,
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      cursor: showResult ? 'default' : 'pointer',
                                      transition: 'all 0.2s'
                                    }}
                                    onMouseEnter={(e) => {
                                      if (!showResult) {
                                        e.currentTarget.style.transform = 'translateX(4px)';
                                      }
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.transform = 'translateX(0)';
                                    }}
                                  >
                                    <span style={{ color: '#1f2937' }}>{option}</span>
                                    {showResult && isCorrect && <CheckCircle size={20} style={{ color: '#10b981' }} />}
                                    {showResult && isSelected && !isCorrect && <XCircle size={20} style={{ color: '#ef4444' }} />}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {question.type === 'multi_choice' && content.options && (
                          <div style={{ marginBottom: '24px' }}>
                            <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#6b7280', marginBottom: '12px' }}>
                              Options (Multiple Answers):
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              {content.options.map((option, idx) => {
                                const correctAnswers = Array.isArray(question.correctAnswer) ? question.correctAnswer : [];
                                const isCorrect = correctAnswers.includes(option);
                                const userAnswer = userAnswers[currentQuestionIndex] as string[] || [];
                                const isSelected = Array.isArray(userAnswer) && userAnswer.includes(option);
                                const showResult = showResults[currentQuestionIndex];
                                
                                let borderColor = '#e5e7eb';
                                let bgColor = 'white';
                                
                                if (isSelected && !showResult) {
                                  borderColor = '#667eea';
                                  bgColor = '#ede9fe';
                                } else if (showResult) {
                                  if (isCorrect) {
                                    borderColor = '#10b981';
                                    bgColor = '#d1fae5';
                                  } else if (isSelected) {
                                    borderColor = '#ef4444';
                                    bgColor = '#fee2e2';
                                  }
                                }
                                
                                return (
                                  <div
                                    key={idx}
                                    onClick={() => {
                                      if (!showResult) {
                                        const currentAnswers = (userAnswers[currentQuestionIndex] as string[]) || [];
                                        const newAnswers = isSelected 
                                          ? currentAnswers.filter(a => a !== option)
                                          : [...currentAnswers, option];
                                        setUserAnswers({...userAnswers, [currentQuestionIndex]: newAnswers});
                                      }
                                    }}
                                    style={{
                                      padding: '16px',
                                      borderRadius: '12px',
                                      border: `2px solid ${borderColor}`,
                                      background: bgColor,
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      cursor: showResult ? 'default' : 'pointer',
                                      transition: 'all 0.2s'
                                    }}
                                    onMouseEnter={(e) => {
                                      if (!showResult) {
                                        e.currentTarget.style.transform = 'translateX(4px)';
                                      }
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.transform = 'translateX(0)';
                                    }}
                                  >
                                    <span style={{ color: '#1f2937' }}>{option}</span>
                                    {showResult && isCorrect && <CheckCircle size={20} style={{ color: '#10b981' }} />}
                                    {showResult && isSelected && !isCorrect && <XCircle size={20} style={{ color: '#ef4444' }} />}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {question.type === 'text' && (
                          <div style={{ marginBottom: '24px' }}>
                            <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#6b7280', marginBottom: '12px' }}>
                              Your Answer:
                            </h4>
                            <textarea
                              value={(userAnswers[currentQuestionIndex] as string) || ''}
                              onChange={(e) => {
                                if (!showResults[currentQuestionIndex]) {
                                  setUserAnswers({...userAnswers, [currentQuestionIndex]: e.target.value});
                                }
                              }}
                              disabled={showResults[currentQuestionIndex]}
                              placeholder="Type your answer here..."
                              rows={4}
                              style={{
                                width: '100%',
                                padding: '12px',
                                borderRadius: '8px',
                                border: '2px solid #e5e7eb',
                                fontSize: '14px',
                                resize: 'vertical',
                                fontFamily: 'inherit',
                                background: showResults[currentQuestionIndex] ? '#f9fafb' : 'white',
                                color: '#1f2937',
                                lineHeight: '1.5'
                              }}
                            />
                            {showResults[currentQuestionIndex] && question.correctAnswer && (
                              <div style={{
                                marginTop: '12px',
                                padding: '12px',
                                background: '#fef3c7',
                                borderRadius: '8px',
                                borderLeft: '4px solid #f59e0b'
                              }}>
                                <p style={{ fontSize: '13px', color: '#92400e', margin: 0, fontWeight: '600' }}>
                                  Expected Answer:
                                </p>
                                <p style={{ fontSize: '14px', color: '#78350f', margin: '4px 0 0 0' }}>
                                  {String(question.correctAnswer)}
                                </p>
                              </div>
                            )}
                          </div>
                        )}

                        {question.type === 'star' && (
                          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                size={32}
                                style={{
                                  color: star <= (question.rating || 0) ? '#fbbf24' : '#d1d5db',
                                  fill: star <= (question.rating || 0) ? '#fbbf24' : 'none'
                                }}
                              />
                            ))}
                            <span style={{ marginLeft: '12px', color: '#6b7280', fontSize: '14px' }}>
                              Rating: {question.rating || 0}/5
                            </span>
                          </div>
                        )}

                        {question.type === 'emoji' && content.emojis && (
                          <div>
                            <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#6b7280', marginBottom: '12px' }}>
                              Emoji Options:
                            </h4>
                            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                              {content.emojis.map((emoji, idx) => (
                                <div
                                  key={idx}
                                  style={{
                                    padding: '16px',
                                    borderRadius: '12px',
                                    border: emoji === question.selectedEmoji ? '2px solid #3b82f6' : '2px solid #e5e7eb',
                                    background: emoji === question.selectedEmoji ? '#dbeafe' : 'white',
                                    fontSize: '32px'
                                  }}
                                >
                                  {emoji}
                                </div>
                              ))}
                            </div>
                            {question.selectedEmoji && (
                              <p style={{ marginTop: '12px', fontSize: '14px', color: '#6b7280' }}>
                                Selected: <span style={{ fontSize: '24px' }}>{question.selectedEmoji}</span>
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Submit/Check Answer Button */}
                  {!showResults[currentQuestionIndex] && userAnswers[currentQuestionIndex] && (
                    <div style={{ marginTop: '24px', textAlign: 'center' }}>
                      <button
                        onClick={() => {
                          const question = viewingQuiz.questions[currentQuestionIndex];
                          const userAnswer = userAnswers[currentQuestionIndex];
                          let isCorrect = false;
                          
                          // Debug logging
                          console.log('=== CHECKING ANSWER ===');
                          console.log('Question Type:', question.type);
                          console.log('User Answer:', userAnswer);
                          console.log('Correct Answer:', question.correctAnswer);
                          console.log('User Answer Type:', typeof userAnswer);
                          console.log('Correct Answer Type:', typeof question.correctAnswer);
                          
                          if (question.type === 'single_choice') {
                            // Trim and compare case-insensitively
                            const userAns = String(userAnswer).trim();
                            const correctAns = String(question.correctAnswer).trim();
                            isCorrect = userAns === correctAns;
                            console.log('Single Choice Comparison:', userAns, '===', correctAns, '=', isCorrect);
                          } else if (question.type === 'multi_choice') {
                            const correctAnswers = Array.isArray(question.correctAnswer) ? question.correctAnswer : [];
                            const userAnswersArray = Array.isArray(userAnswer) ? userAnswer : [];
                            console.log('Multi Choice - Correct:', correctAnswers);
                            console.log('Multi Choice - User:', userAnswersArray);
                            isCorrect = correctAnswers.length === userAnswersArray.length && 
                                       correctAnswers.every(a => userAnswersArray.includes(a));
                            console.log('Multi Choice Result:', isCorrect);
                          } else if (question.type === 'text') {
                            // For text questions, mark as "answered" but don't auto-grade
                            // Just show the expected answer for comparison
                            isCorrect = false; // Text answers are manually graded
                            console.log('Text Question - User Answer:', userAnswer);
                            console.log('Text Question - Expected:', question.correctAnswer);
                          }
                          
                          console.log('Final Result:', isCorrect ? 'CORRECT ✓' : 'INCORRECT ✗');
                          
                          setShowResults({...showResults, [currentQuestionIndex]: true});
                          
                          if (isCorrect) {
                            setQuizScore({...quizScore, correct: quizScore.correct + 1, total: quizScore.total + 1});
                          } else {
                            setQuizScore({...quizScore, total: quizScore.total + 1});
                          }
                        }}
                        style={{
                          padding: '12px 32px',
                          borderRadius: '12px',
                          border: 'none',
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          color: 'white',
                          fontSize: '16px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
                        }}
                      >
                        ✓ Check Answer
                      </button>
                    </div>
                  )}

                  {/* Result Feedback */}
                  {showResults[currentQuestionIndex] && (() => {
                    const question = viewingQuiz.questions[currentQuestionIndex];
                    const userAnswer = userAnswers[currentQuestionIndex];
                    let isCorrect = false;
                    let isTextQuestion = false;
                    
                    if (question.type === 'single_choice') {
                      isCorrect = userAnswer === question.correctAnswer;
                    } else if (question.type === 'multi_choice') {
                      const correctAnswers = Array.isArray(question.correctAnswer) ? question.correctAnswer : [];
                      const userAnswersArray = Array.isArray(userAnswer) ? userAnswer : [];
                      isCorrect = correctAnswers.length === userAnswersArray.length && 
                                 correctAnswers.every(a => userAnswersArray.includes(a));
                    } else if (question.type === 'text') {
                      isTextQuestion = true;
                    }
                    
                    if (isTextQuestion) {
                      return (
                        <div style={{
                          marginTop: '24px',
                          padding: '16px',
                          borderRadius: '12px',
                          background: '#dbeafe',
                          border: '2px solid #3b82f6',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px'
                        }}>
                          <AlertCircle size={24} style={{ color: '#1e40af' }} />
                          <div>
                            <p style={{ 
                              margin: 0, 
                              fontSize: '16px', 
                              fontWeight: '600',
                              color: '#1e3a8a'
                            }}>
                              📝 Answer Submitted
                            </p>
                            <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#1e40af' }}>
                              Text answers require manual review. Compare your answer with the expected answer above.
                            </p>
                          </div>
                        </div>
                      );
                    }
                    
                    return (
                      <div style={{
                        marginTop: '24px',
                        padding: '16px',
                        borderRadius: '12px',
                        background: isCorrect ? '#d1fae5' : '#fee2e2',
                        border: `2px solid ${isCorrect ? '#10b981' : '#ef4444'}`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px'
                      }}>
                        {isCorrect ? (
                          <CheckCircle size={24} style={{ color: '#10b981' }} />
                        ) : (
                          <XCircle size={24} style={{ color: '#ef4444' }} />
                        )}
                        <div>
                          <p style={{ 
                            margin: 0, 
                            fontSize: '16px', 
                            fontWeight: '600',
                            color: isCorrect ? '#065f46' : '#991b1b'
                          }}>
                            {isCorrect ? '🎉 Correct!' : '❌ Incorrect'}
                          </p>
                          {!isCorrect && (
                            <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#991b1b' }}>
                              {question.type === 'single_choice' 
                                ? `Correct answer: ${question.correctAnswer}`
                                : `Correct answers: ${(question.correctAnswer as string[]).join(', ')}`
                              }
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Navigation */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '32px',
                    paddingTop: '24px',
                    borderTop: '2px solid #e5e7eb'
                  }}>
                    <button
                      onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                      disabled={currentQuestionIndex === 0}
                      style={{
                        padding: '12px 24px',
                        borderRadius: '12px',
                        border: 'none',
                        background: currentQuestionIndex === 0 ? '#f3f4f6' : '#e5e7eb',
                        color: currentQuestionIndex === 0 ? '#9ca3af' : '#1f2937',
                        cursor: currentQuestionIndex === 0 ? 'not-allowed' : 'pointer',
                        fontSize: '14px',
                        fontWeight: '500',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      ← Previous
                    </button>

                    <span style={{ fontSize: '14px', color: '#6b7280', fontWeight: '500' }}>
                      {currentQuestionIndex + 1} of {viewingQuiz.questions.length}
                    </span>

                    <button
                      onClick={() => setCurrentQuestionIndex(Math.min(viewingQuiz.questions.length - 1, currentQuestionIndex + 1))}
                      disabled={currentQuestionIndex === viewingQuiz.questions.length - 1}
                      style={{
                        padding: '12px 24px',
                        borderRadius: '12px',
                        border: 'none',
                        background: currentQuestionIndex === viewingQuiz.questions.length - 1 ? '#f3f4f6' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: currentQuestionIndex === viewingQuiz.questions.length - 1 ? '#9ca3af' : 'white',
                        cursor: currentQuestionIndex === viewingQuiz.questions.length - 1 ? 'not-allowed' : 'pointer',
                        fontSize: '14px',
                        fontWeight: '500',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      Next →
                    </button>
                  </div>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                  <BookOpen size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
                  <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>No Questions</h3>
                  <p>This quiz doesn't have any questions yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractiveQuiz;