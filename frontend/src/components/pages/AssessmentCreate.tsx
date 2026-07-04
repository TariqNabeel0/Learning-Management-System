import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Save, FileText, Clock, Award, Shield, 
  Calendar, Users, AlertCircle, Loader, X, Plus,
  Hash, BookOpen, Target, Timer, CheckCircle,
  HelpCircle, Type, ListChecks, ToggleLeft, Eye,
  Power
} from 'lucide-react';
import RichTextEditor from '../common/RichTextEditor';
import { useTheme } from '../../context/ThemeContext';
import assessmentService, { AssessmentCreateRequest, AssessmentQuestion } from '../../services/assessmentService';
import courseService, { Course } from '../../services/courseService';

// Use the AssessmentQuestion type from the service
type Question = AssessmentQuestion & { id: string };

const AssessmentCreate: React.FC = () => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    courseId: '',
    type: 'Module Test' as 'Mid-term' | 'Final' | 'Module Test' | 'Certification',
    totalMarks: 100,
    passingMarks: 60,
    duration: 60,
    attempts: 3,
    instructions: '',
    proctoring: false,
    shuffleQuestions: true,
    showResults: true,
    tags: [] as string[],
    questions: [] as Question[]
  });

  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({});
  const [isSaving, setIsSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<'basic' | 'settings' | 'questions'>('basic');
  const [currentTag, setCurrentTag] = useState('');
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question>({
    id: '',
    question: '',
    type: 'single-choice',
    options: ['', '', '', ''],
    correctAnswer: '',
    difficulty: 3,
    active: true
  });
  const [showAnswers, setShowAnswers] = useState<{ [key: string]: boolean }>({});
  const [courses, setCourses] = useState<Course[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Fetch courses on component mount
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoadingCourses(true);
        const response = await courseService.getCourses({ status: 'published' });
        setCourses(response.data || []);
      } catch (error) {
        console.error('Error fetching courses:', error);
        setSaveError('Failed to load courses. Please try again.');
      } finally {
        setLoadingCourses(false);
      }
    };

    fetchCourses();
  }, []);

  const styles = {
    page: {
      animation: 'fadeIn 0.5s ease-out',
      minHeight: '100vh',
      background: theme === 'dark' ? '#0f172a' : '#f8fafc'
    },
    header: {
      background: theme === 'dark' ? '#1e293b' : 'white',
      padding: '1.5rem 2rem',
      borderBottom: theme === 'dark' ? '1px solid #334155' : '1px solid #e5e7eb',
      marginBottom: '0',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      position: 'sticky' as 'sticky',
      top: 0,
      zIndex: 10,
      boxShadow: theme === 'dark' ? '0 1px 3px rgba(0, 0, 0, 0.3)' : '0 1px 3px rgba(0, 0, 0, 0.1)'
    },
    headerLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem'
    },
    backButton: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.5rem 1rem',
      background: theme === 'dark' ? '#334155' : '#f3f4f6',
      border: 'none',
      borderRadius: '0.5rem',
      color: theme === 'dark' ? '#e2e8f0' : '#4b5563',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      fontSize: '0.875rem',
      fontWeight: '500'
    },
    title: {
      fontSize: '1.5rem',
      fontWeight: '700',
      color: theme === 'dark' ? '#f1f5f9' : '#1a202c'
    },
    headerActions: {
      display: 'flex',
      gap: '1rem',
      alignItems: 'center'
    },
    saveButton: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      padding: '0.75rem 1.5rem',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '0.5rem',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      fontSize: '0.875rem'
    },
    container: {
      width: '100%',
      padding: '0'
    },
    sectionTabs: {
      display: 'flex',
      gap: '0.5rem',
      marginBottom: '0',
      borderBottom: theme === 'dark' ? '2px solid #334155' : '2px solid #e5e7eb',
      background: theme === 'dark' ? '#1e293b' : 'white',
      padding: '0.5rem 2rem',
      borderRadius: '0'
    },
    sectionTab: {
      padding: '0.75rem 1.5rem',
      background: 'transparent',
      border: 'none',
      borderRadius: '0.5rem',
      color: theme === 'dark' ? '#94a3b8' : '#6b7280',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      fontWeight: '500',
      fontSize: '0.875rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem'
    },
    sectionTabActive: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white'
    },
    formSection: {
      background: theme === 'dark' ? '#1e293b' : 'white',
      borderRadius: '0',
      padding: '2rem',
      boxShadow: 'none',
      marginBottom: '0',
      minHeight: 'calc(100vh - 140px)'
    },
    formGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '1.5rem'
    },
    formGroup: {
      marginBottom: '1.5rem'
    },
    label: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      marginBottom: '0.5rem',
      fontSize: '0.875rem',
      fontWeight: '600',
      color: theme === 'dark' ? '#e2e8f0' : '#374151'
    },
    input: {
      width: '100%',
      padding: '0.75rem',
      border: theme === 'dark' ? '2px solid #334155' : '2px solid #e5e7eb',
      borderRadius: '0.5rem',
      fontSize: '0.875rem',
      transition: 'all 0.3s ease',
      outline: 'none',
      background: theme === 'dark' ? '#0f172a' : 'white',
      color: theme === 'dark' ? '#e2e8f0' : '#1a202c'
    },
    select: {
      width: '100%',
      padding: '0.75rem',
      border: theme === 'dark' ? '2px solid #334155' : '2px solid #e5e7eb',
      borderRadius: '0.5rem',
      fontSize: '0.875rem',
      transition: 'all 0.3s ease',
      outline: 'none',
      cursor: 'pointer',
      background: theme === 'dark' ? '#0f172a' : 'white',
      color: theme === 'dark' ? '#e2e8f0' : '#1a202c'
    },
    textarea: {
      width: '100%',
      padding: '0.75rem',
      border: theme === 'dark' ? '2px solid #334155' : '2px solid #e5e7eb',
      borderRadius: '0.5rem',
      fontSize: '0.875rem',
      transition: 'all 0.3s ease',
      outline: 'none',
      minHeight: '100px',
      resize: 'vertical' as 'vertical',
      background: theme === 'dark' ? '#0f172a' : 'white',
      color: theme === 'dark' ? '#e2e8f0' : '#1a202c'
    },
    error: {
      color: '#dc2626',
      fontSize: '0.75rem',
      marginTop: '0.25rem',
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem'
    },
    toggleGroup: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      padding: '1rem',
      background: theme === 'dark' ? '#0f172a' : '#f9fafb',
      borderRadius: '0.5rem',
      marginBottom: '1rem'
    },
    toggle: {
      position: 'relative' as 'relative',
      width: '3rem',
      height: '1.5rem',
      background: theme === 'dark' ? '#334155' : '#e5e7eb',
      borderRadius: '9999px',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    toggleActive: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    toggleKnob: {
      position: 'absolute' as 'absolute',
      top: '0.125rem',
      left: '0.125rem',
      width: '1.25rem',
      height: '1.25rem',
      background: 'white',
      borderRadius: '50%',
      transition: 'all 0.3s ease',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
    },
    toggleKnobActive: {
      transform: 'translateX(1.5rem)'
    },
    tagsContainer: {
      display: 'flex',
      flexWrap: 'wrap' as 'wrap',
      gap: '0.5rem',
      marginTop: '0.5rem'
    },
    tag: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.25rem',
      padding: '0.25rem 0.75rem',
      background: '#e0e7ff',
      color: '#4338ca',
      borderRadius: '9999px',
      fontSize: '0.75rem',
      fontWeight: '500'
    },
    tagInput: {
      display: 'flex',
      gap: '0.5rem',
      marginTop: '0.5rem'
    },
    addButton: {
      padding: '0.5rem 1rem',
      background: theme === 'dark' ? '#334155' : '#f3f4f6',
      border: 'none',
      borderRadius: '0.5rem',
      color: theme === 'dark' ? '#e2e8f0' : '#4b5563',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      fontSize: '0.875rem',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem'
    },
    questionsSection: {
      marginTop: '2rem'
    },
    questionsList: {
      marginTop: '1rem'
    },
    questionCard: {
      background: theme === 'dark' ? '#0f172a' : '#f9fafb',
      padding: '1rem',
      borderRadius: '0.5rem',
      marginBottom: '1rem',
      border: '2px solid transparent',
      transition: 'all 0.3s ease',
      color: theme === 'dark' ? '#e2e8f0' : '#1a202c'
    },
    modal: {
      position: 'fixed' as 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    },
    modalContent: {
      background: theme === 'dark' ? '#1e293b' : 'white',
      borderRadius: '1rem',
      width: '90%',
      maxWidth: '800px',
      maxHeight: '90vh',
      overflow: 'auto',
      boxShadow: theme === 'dark' ? '0 20px 50px rgba(0, 0, 0, 0.5)' : '0 20px 50px rgba(0, 0, 0, 0.3)'
    },
    modalHeader: {
      padding: '1.5rem',
      borderBottom: theme === 'dark' ? '1px solid #334155' : '1px solid #e5e7eb',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      color: theme === 'dark' ? '#f1f5f9' : '#1a202c'
    },
    modalBody: {
      padding: '1.5rem'
    },
    modalFooter: {
      padding: '1.5rem',
      borderTop: theme === 'dark' ? '1px solid #334155' : '1px solid #e5e7eb',
      display: 'flex',
      justifyContent: 'flex-end',
      gap: '1rem'
    },
    optionInput: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      marginBottom: '0.5rem'
    }
  };

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};

    if (!formData.title.trim()) {
      errors.title = 'Title is required';
    }
    if (!formData.description.trim()) {
      errors.description = 'Description is required';
    }
    if (!formData.courseId) {
      errors.courseId = 'Course selection is required';
    }
    if (formData.passingMarks > formData.totalMarks) {
      errors.passingMarks = 'Passing marks cannot exceed total marks';
    }
    if (formData.duration < 10) {
      errors.duration = 'Duration must be at least 10 minutes';
    }
    if (formData.questions.length === 0) {
      errors.questions = 'At least one question is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSaving(true);
    setSaveError(null);
    
    try {
      // Prepare the assessment data
      const assessmentData: AssessmentCreateRequest = {
        title: formData.title,
        description: formData.description,
        courseId: formData.courseId,
        type: formData.type,
        totalMarks: formData.totalMarks,
        passingMarks: formData.passingMarks,
        duration: formData.duration,
        attempts: formData.attempts,
        instructions: formData.instructions,
        proctoring: formData.proctoring,
        shuffleQuestions: formData.shuffleQuestions,
        showResults: formData.showResults,
        tags: formData.tags,
        questions: formData.questions.map(q => ({
          question: q.question,
          type: q.type,
          options: q.options,
          correctAnswer: q.correctAnswer,
          difficulty: q.difficulty,
          active: q.active
        }))
      };

      // Create the assessment
      await assessmentService.createAssessment(assessmentData);
      
      setSaveSuccess(true);
      setIsSaving(false);
      
      // Navigate to the assessment list page after a short delay
      setTimeout(() => {
        navigate('/assessment-quiz');
      }, 1500);
    } catch (error) {
      console.error('Error creating assessment:', error);
      setSaveError('Failed to create assessment. Please try again.');
      setIsSaving(false);
    }
  };

  const addTag = () => {
    if (currentTag.trim() && !formData.tags.includes(currentTag.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, currentTag.trim()]
      });
      setCurrentTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  const handleQuestionSave = () => {
    if (!currentQuestion.question.trim()) {
      alert('Question text is required');
      return;
    }

    // Convert index-based answers back to actual option values
    let finalQuestion = { ...currentQuestion };
    if (currentQuestion.type === 'single-choice' && currentQuestion.options) {
      const answerIndex = parseInt(currentQuestion.correctAnswer as string);
      finalQuestion.correctAnswer = currentQuestion.options[answerIndex] || '';
    } else if (currentQuestion.type === 'multiple-choice' && currentQuestion.options) {
      const answerIndices = currentQuestion.correctAnswer as string[];
      finalQuestion.correctAnswer = answerIndices.map(idx => 
        currentQuestion.options![parseInt(idx)] || ''
      ).filter(opt => opt !== '');
    }

    if (editingQuestion) {
      // Update existing question
      setFormData({
        ...formData,
        questions: formData.questions.map(q => 
          q.id === editingQuestion.id ? finalQuestion : q
        )
      });
    } else {
      // Add new question
      const newQuestion = {
        ...finalQuestion,
        id: Date.now().toString()
      };
      setFormData({
        ...formData,
        questions: [...formData.questions, newQuestion]
      });
    }

    // Reset modal
    setShowQuestionModal(false);
    setEditingQuestion(null);
    setCurrentQuestion({
      id: '',
      question: '',
      type: 'single-choice',
      options: ['', '', '', ''],
      correctAnswer: '',
      difficulty: 3,
      active: true
    });
  };

  const deleteQuestion = (id: string) => {
    setFormData({
      ...formData,
      questions: formData.questions.filter(q => q.id !== id)
    });
  };

  const editQuestion = (question: Question) => {
    // Convert option values to indices for editing
    let questionToEdit = { ...question };
    
    if (question.type === 'single-choice' && question.options) {
      const answerIndex = question.options.findIndex(opt => opt === question.correctAnswer);
      questionToEdit.correctAnswer = answerIndex >= 0 ? answerIndex.toString() : '';
    } else if (question.type === 'multiple-choice' && question.options) {
      const correctAnswers = Array.isArray(question.correctAnswer) ? question.correctAnswer : [];
      const answerIndices = correctAnswers.map(answer => {
        const index = question.options!.findIndex(opt => opt === answer);
        return index >= 0 ? index.toString() : '';
      }).filter(idx => idx !== '');
      questionToEdit.correctAnswer = answerIndices;
    }
    
    setCurrentQuestion(questionToEdit);
    setEditingQuestion(question);
    setShowQuestionModal(true);
  };


  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <button 
            style={styles.backButton}
            onClick={() => navigate('/assessment-quiz')}
            onMouseOver={(e) => {
              e.currentTarget.style.background = theme === 'dark' ? '#475569' : '#e5e7eb';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = theme === 'dark' ? '#334155' : '#f3f4f6';
            }}
          >
            <ArrowLeft size={18} />
            Back
          </button>
          <h1 style={styles.title}>Create Assessment</h1>
        </div>
        <div style={styles.headerActions}>
          {formData.questions.length > 0 && (
            <div style={{ 
              padding: '0.5rem 1rem', 
              background: theme === 'dark' ? '#334155' : '#f3f4f6', 
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              fontWeight: '500',
              color: theme === 'dark' ? '#e2e8f0' : '#4b5563'
            }}>
              {formData.questions.filter(q => q.active).length} Active / {formData.questions.length} Total Questions
            </div>
          )}
          {saveError && (
            <div style={{
              color: '#ef4444',
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <AlertCircle size={16} />
              {saveError}
            </div>
          )}
          {saveSuccess && (
            <div style={{
              color: '#10b981',
              fontSize: '0.875rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <CheckCircle size={16} />
              Assessment created successfully!
            </div>
          )}
          <button 
            style={{
              ...styles.saveButton,
              opacity: isSaving ? 0.7 : 1,
              cursor: isSaving ? 'not-allowed' : 'pointer'
            }}
            onClick={handleSubmit}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <Loader size={18} style={{ animation: 'spin 1s linear infinite' }} />
                Saving...
              </>
            ) : (
              <>
                <Save size={18} />
                Save Assessment
              </>
            )}
          </button>
        </div>
      </div>

      <div style={styles.container}>
        {/* Section Tabs */}
        <div style={styles.sectionTabs}>
          <button 
            style={{
              ...styles.sectionTab,
              ...(activeSection === 'basic' ? styles.sectionTabActive : {})
            }}
            onClick={() => setActiveSection('basic')}
          >
            <FileText size={16} />
            Basic Information
          </button>
          <button 
            style={{
              ...styles.sectionTab,
              ...(activeSection === 'settings' ? styles.sectionTabActive : {})
            }}
            onClick={() => setActiveSection('settings')}
          >
            <Shield size={16} />
            Settings & Rules
          </button>
          <button 
            style={{
              ...styles.sectionTab,
              ...(activeSection === 'questions' ? styles.sectionTabActive : {})
            }}
            onClick={() => setActiveSection('questions')}
          >
            <ListChecks size={16} />
            Questions ({formData.questions.length})
          </button>
        </div>

        {/* Basic Information Section */}
        {activeSection === 'basic' && (
          <div style={styles.formSection}>
            <div style={styles.formGroup}>
              <label style={styles.label}>
                <BookOpen size={16} />
                Assessment Title
              </label>
              <input
                type="text"
                style={styles.input}
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter assessment title"
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#667eea';
                  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = theme === 'dark' ? '#334155' : '#e5e7eb';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
              {formErrors.title && (
                <div style={styles.error}>
                  <AlertCircle size={12} />
                  {formErrors.title}
                </div>
              )}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                <Type size={16} />
                Description
              </label>
              <textarea
                style={styles.textarea}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe what this assessment covers"
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = '#667eea';
                  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = theme === 'dark' ? '#334155' : '#e5e7eb';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
              {formErrors.description && (
                <div style={styles.error}>
                  <AlertCircle size={12} />
                  {formErrors.description}
                </div>
              )}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                <BookOpen size={16} />
                Select Course
              </label>
              {loadingCourses ? (
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'center', 
                  alignItems: 'center', 
                  padding: '3rem',
                  color: theme === 'dark' ? '#94a3b8' : '#6b7280'
                }}>
                  <Loader size={24} style={{ animation: 'spin 1s linear infinite', marginRight: '0.5rem' }} />
                  Loading courses...
                </div>
              ) : courses.length === 0 ? (
                <div style={{ 
                  padding: '2rem',
                  textAlign: 'center',
                  color: theme === 'dark' ? '#94a3b8' : '#6b7280'
                }}>
                  No courses available. Please create a course first.
                </div>
              ) : (
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
                  gap: '1rem',
                  marginTop: '0.5rem'
                }}>
                  {courses.map((course, index) => {
                    const colors = ['#667eea', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
                    const color = colors[index % colors.length];
                    return (
                      <button
                        key={course.id}
                        type="button"
                        style={{
                          padding: '1.25rem',
                          border: `2px solid ${formData.courseId === course.id ? color : theme === 'dark' ? '#334155' : '#e5e7eb'}`,
                          borderRadius: '0.75rem',
                          background: formData.courseId === course.id 
                            ? theme === 'dark' ? `${color}15` : `${color}08`
                            : theme === 'dark' ? '#0f172a' : 'white',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          textAlign: 'left',
                          position: 'relative',
                          overflow: 'hidden'
                        }}
                        onClick={() => setFormData({ ...formData, courseId: course.id || '' })}
                        onMouseOver={(e) => {
                          if (formData.courseId !== course.id) {
                            e.currentTarget.style.borderColor = color;
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = `0 4px 12px ${color}25`;
                          }
                        }}
                        onMouseOut={(e) => {
                          if (formData.courseId !== course.id) {
                            e.currentTarget.style.borderColor = theme === 'dark' ? '#334155' : '#e5e7eb';
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = 'none';
                          }
                        }}
                      >
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: '0.75rem'
                    }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '0.5rem',
                        background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        flexShrink: 0
                      }}>
                        <BookOpen size={24} />
                      </div>
                      {formData.courseId === course.id && (
                        <div style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          background: color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white'
                        }}>
                          <CheckCircle size={14} />
                        </div>
                      )}
                    </div>
                    <div style={{ 
                      fontWeight: '600', 
                      color: formData.courseId === course.id ? color : theme === 'dark' ? '#e2e8f0' : '#1a202c',
                      fontSize: '1rem',
                      marginBottom: '0.5rem',
                      lineHeight: 1.3
                    }}>
                      {course.title}
                    </div>
                    <div style={{ 
                      display: 'flex',
                      gap: '1.5rem',
                      fontSize: '0.75rem', 
                      color: theme === 'dark' ? '#94a3b8' : '#6b7280'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Users size={14} />
                        <span>{course.students || 0} students</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <BookOpen size={14} />
                        <span>{course.lessons || 0} lessons</span>
                      </div>
                    </div>
                  </button>
                );
                })}
              </div>
              )}
              {formErrors.courseId && (
                <div style={styles.error}>
                  <AlertCircle size={12} />
                  {formErrors.courseId}
                </div>
              )}
            </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <FileText size={16} />
                  Assessment Type
                </label>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                  gap: '1rem',
                  marginTop: '0.5rem'
                }}>
                  <button
                    type="button"
                    style={{
                      padding: '1rem',
                      border: `2px solid ${formData.type === 'Module Test' ? '#667eea' : theme === 'dark' ? '#334155' : '#e5e7eb'}`,
                      borderRadius: '0.75rem',
                      background: formData.type === 'Module Test' 
                        ? theme === 'dark' ? 'rgba(102, 126, 234, 0.1)' : 'rgba(102, 126, 234, 0.05)'
                        : theme === 'dark' ? '#0f172a' : 'white',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      textAlign: 'left',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                    onClick={() => setFormData({ ...formData, type: 'Module Test' })}
                    onMouseOver={(e) => {
                      if (formData.type !== 'Module Test') {
                        e.currentTarget.style.borderColor = '#667eea';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.15)';
                      }
                    }}
                    onMouseOut={(e) => {
                      if (formData.type !== 'Module Test') {
                        e.currentTarget.style.borderColor = theme === 'dark' ? '#334155' : '#e5e7eb';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }
                    }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center',
                      gap: '0.75rem',
                      marginBottom: '0.5rem'
                    }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '0.5rem',
                        background: formData.type === 'Module Test' 
                          ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                          : theme === 'dark' ? '#334155' : '#e5e7eb',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: formData.type === 'Module Test' ? 'white' : theme === 'dark' ? '#94a3b8' : '#6b7280'
                      }}>
                        <BookOpen size={20} />
                      </div>
                      <div>
                        <div style={{ 
                          fontWeight: '600', 
                          color: formData.type === 'Module Test' ? '#667eea' : theme === 'dark' ? '#e2e8f0' : '#1a202c',
                          fontSize: '0.9375rem'
                        }}>
                          Module Test
                        </div>
                        <div style={{ 
                          fontSize: '0.75rem', 
                          color: theme === 'dark' ? '#94a3b8' : '#6b7280',
                          marginTop: '0.125rem'
                        }}>
                          Chapter-wise assessment
                        </div>
                      </div>
                    </div>
                    {formData.type === 'Module Test' && (
                      <div style={{
                        position: 'absolute',
                        top: '0.5rem',
                        right: '0.5rem',
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: '#667eea',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white'
                      }}>
                        <CheckCircle size={12} />
                      </div>
                    )}
                  </button>

                  <button
                    type="button"
                    style={{
                      padding: '1rem',
                      border: `2px solid ${formData.type === 'Mid-term' ? '#667eea' : theme === 'dark' ? '#334155' : '#e5e7eb'}`,
                      borderRadius: '0.75rem',
                      background: formData.type === 'Mid-term' 
                        ? theme === 'dark' ? 'rgba(102, 126, 234, 0.1)' : 'rgba(102, 126, 234, 0.05)'
                        : theme === 'dark' ? '#0f172a' : 'white',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      textAlign: 'left',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                    onClick={() => setFormData({ ...formData, type: 'Mid-term' })}
                    onMouseOver={(e) => {
                      if (formData.type !== 'Mid-term') {
                        e.currentTarget.style.borderColor = '#667eea';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.15)';
                      }
                    }}
                    onMouseOut={(e) => {
                      if (formData.type !== 'Mid-term') {
                        e.currentTarget.style.borderColor = theme === 'dark' ? '#334155' : '#e5e7eb';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }
                    }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center',
                      gap: '0.75rem',
                      marginBottom: '0.5rem'
                    }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '0.5rem',
                        background: formData.type === 'Mid-term' 
                          ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
                          : theme === 'dark' ? '#334155' : '#e5e7eb',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: formData.type === 'Mid-term' ? 'white' : theme === 'dark' ? '#94a3b8' : '#6b7280'
                      }}>
                        <Clock size={20} />
                      </div>
                      <div>
                        <div style={{ 
                          fontWeight: '600', 
                          color: formData.type === 'Mid-term' ? '#667eea' : theme === 'dark' ? '#e2e8f0' : '#1a202c',
                          fontSize: '0.9375rem'
                        }}>
                          Mid-term
                        </div>
                        <div style={{ 
                          fontSize: '0.75rem', 
                          color: theme === 'dark' ? '#94a3b8' : '#6b7280',
                          marginTop: '0.125rem'
                        }}>
                          Semester midpoint exam
                        </div>
                      </div>
                    </div>
                    {formData.type === 'Mid-term' && (
                      <div style={{
                        position: 'absolute',
                        top: '0.5rem',
                        right: '0.5rem',
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: '#667eea',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white'
                      }}>
                        <CheckCircle size={12} />
                      </div>
                    )}
                  </button>

                  <button
                    type="button"
                    style={{
                      padding: '1rem',
                      border: `2px solid ${formData.type === 'Final' ? '#667eea' : theme === 'dark' ? '#334155' : '#e5e7eb'}`,
                      borderRadius: '0.75rem',
                      background: formData.type === 'Final' 
                        ? theme === 'dark' ? 'rgba(102, 126, 234, 0.1)' : 'rgba(102, 126, 234, 0.05)'
                        : theme === 'dark' ? '#0f172a' : 'white',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      textAlign: 'left',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                    onClick={() => setFormData({ ...formData, type: 'Final' })}
                    onMouseOver={(e) => {
                      if (formData.type !== 'Final') {
                        e.currentTarget.style.borderColor = '#667eea';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.15)';
                      }
                    }}
                    onMouseOut={(e) => {
                      if (formData.type !== 'Final') {
                        e.currentTarget.style.borderColor = theme === 'dark' ? '#334155' : '#e5e7eb';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }
                    }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center',
                      gap: '0.75rem',
                      marginBottom: '0.5rem'
                    }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '0.5rem',
                        background: formData.type === 'Final' 
                          ? 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)'
                          : theme === 'dark' ? '#334155' : '#e5e7eb',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: formData.type === 'Final' ? 'white' : theme === 'dark' ? '#94a3b8' : '#6b7280'
                      }}>
                        <Target size={20} />
                      </div>
                      <div>
                        <div style={{ 
                          fontWeight: '600', 
                          color: formData.type === 'Final' ? '#667eea' : theme === 'dark' ? '#e2e8f0' : '#1a202c',
                          fontSize: '0.9375rem'
                        }}>
                          Final
                        </div>
                        <div style={{ 
                          fontSize: '0.75rem', 
                          color: theme === 'dark' ? '#94a3b8' : '#6b7280',
                          marginTop: '0.125rem'
                        }}>
                          End of course exam
                        </div>
                      </div>
                    </div>
                    {formData.type === 'Final' && (
                      <div style={{
                        position: 'absolute',
                        top: '0.5rem',
                        right: '0.5rem',
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: '#667eea',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white'
                      }}>
                        <CheckCircle size={12} />
                      </div>
                    )}
                  </button>

                  <button
                    type="button"
                    style={{
                      padding: '1rem',
                      border: `2px solid ${formData.type === 'Certification' ? '#667eea' : theme === 'dark' ? '#334155' : '#e5e7eb'}`,
                      borderRadius: '0.75rem',
                      background: formData.type === 'Certification' 
                        ? theme === 'dark' ? 'rgba(102, 126, 234, 0.1)' : 'rgba(102, 126, 234, 0.05)'
                        : theme === 'dark' ? '#0f172a' : 'white',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      textAlign: 'left',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                    onClick={() => setFormData({ ...formData, type: 'Certification' })}
                    onMouseOver={(e) => {
                      if (formData.type !== 'Certification') {
                        e.currentTarget.style.borderColor = '#667eea';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.15)';
                      }
                    }}
                    onMouseOut={(e) => {
                      if (formData.type !== 'Certification') {
                        e.currentTarget.style.borderColor = theme === 'dark' ? '#334155' : '#e5e7eb';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }
                    }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center',
                      gap: '0.75rem',
                      marginBottom: '0.5rem'
                    }}>
                      <div style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '0.5rem',
                        background: formData.type === 'Certification' 
                          ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
                          : theme === 'dark' ? '#334155' : '#e5e7eb',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: formData.type === 'Certification' ? 'white' : theme === 'dark' ? '#94a3b8' : '#6b7280'
                      }}>
                        <Award size={20} />
                      </div>
                      <div>
                        <div style={{ 
                          fontWeight: '600', 
                          color: formData.type === 'Certification' ? '#667eea' : theme === 'dark' ? '#e2e8f0' : '#1a202c',
                          fontSize: '0.9375rem'
                        }}>
                          Certification
                        </div>
                        <div style={{ 
                          fontSize: '0.75rem', 
                          color: theme === 'dark' ? '#94a3b8' : '#6b7280',
                          marginTop: '0.125rem'
                        }}>
                          Professional certification
                        </div>
                      </div>
                    </div>
                    {formData.type === 'Certification' && (
                      <div style={{
                        position: 'absolute',
                        top: '0.5rem',
                        right: '0.5rem',
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: '#667eea',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white'
                      }}>
                        <CheckCircle size={12} />
                      </div>
                    )}
                  </button>
                </div>
              </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                <HelpCircle size={16} />
                Instructions
              </label>
              <RichTextEditor
                value={formData.instructions}
                onChange={(value) => setFormData({ ...formData, instructions: value })}
                placeholder="Enter assessment instructions and guidelines"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                <Hash size={16} />
                Tags
              </label>
              <div style={styles.tagInput}>
                <input
                  type="text"
                  style={{ ...styles.input, flex: 1 }}
                  value={currentTag}
                  onChange={(e) => setCurrentTag(e.target.value)}
                  placeholder="Add a tag"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTag();
                    }
                  }}
                />
                <button 
                  style={styles.addButton}
                  onClick={addTag}
                  onMouseOver={(e) => {
                    e.currentTarget.style.background = '#e5e7eb';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.background = '#f3f4f6';
                  }}
                >
                  <Plus size={16} />
                  Add
                </button>
              </div>
              <div style={styles.tagsContainer}>
                {formData.tags.map((tag, index) => (
                  <span key={index} style={styles.tag}>
                    {tag}
                    <X 
                      size={14} 
                      style={{ cursor: 'pointer' }}
                      onClick={() => removeTag(tag)}
                    />
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Settings Section */}
        {activeSection === 'settings' && (
          <div style={styles.formSection}>
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <Target size={16} />
                  Total Marks
                </label>
                <input
                  type="number"
                  style={styles.input}
                  value={formData.totalMarks}
                  onChange={(e) => setFormData({ ...formData, totalMarks: parseInt(e.target.value) || 0 })}
                  min="10"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <Award size={16} />
                  Passing Marks
                </label>
                <input
                  type="number"
                  style={styles.input}
                  value={formData.passingMarks}
                  onChange={(e) => setFormData({ ...formData, passingMarks: parseInt(e.target.value) || 0 })}
                  min="0"
                />
                {formErrors.passingMarks && (
                  <div style={styles.error}>
                    <AlertCircle size={12} />
                    {formErrors.passingMarks}
                  </div>
                )}
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <Timer size={16} />
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  style={styles.input}
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 0 })}
                  min="10"
                />
                {formErrors.duration && (
                  <div style={styles.error}>
                    <AlertCircle size={12} />
                    {formErrors.duration}
                  </div>
                )}
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <Users size={16} />
                  Maximum Attempts
                </label>
                <input
                  type="number"
                  style={styles.input}
                  value={formData.attempts}
                  onChange={(e) => setFormData({ ...formData, attempts: parseInt(e.target.value) || 1 })}
                  min="1"
                  max="10"
                />
              </div>
            </div>

            <div style={styles.toggleGroup}>
              <div 
                style={{
                  ...styles.toggle,
                  ...(formData.proctoring ? styles.toggleActive : {})
                }}
                onClick={() => setFormData({ ...formData, proctoring: !formData.proctoring })}
              >
                <div style={{
                  ...styles.toggleKnob,
                  ...(formData.proctoring ? styles.toggleKnobActive : {})
                }} />
              </div>
              <div>
                <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
                  <Shield size={16} style={{ display: 'inline-block', marginRight: '0.5rem' }} />
                  Enable Proctoring
                </div>
                <div style={{ fontSize: '0.75rem', color: theme === 'dark' ? '#94a3b8' : '#6b7280' }}>
                  Monitor students during the assessment with webcam and screen recording
                </div>
              </div>
            </div>

            <div style={styles.toggleGroup}>
              <div 
                style={{
                  ...styles.toggle,
                  ...(formData.shuffleQuestions ? styles.toggleActive : {})
                }}
                onClick={() => setFormData({ ...formData, shuffleQuestions: !formData.shuffleQuestions })}
              >
                <div style={{
                  ...styles.toggleKnob,
                  ...(formData.shuffleQuestions ? styles.toggleKnobActive : {})
                }} />
              </div>
              <div>
                <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
                  Shuffle Questions
                </div>
                <div style={{ fontSize: '0.75rem', color: theme === 'dark' ? '#94a3b8' : '#6b7280' }}>
                  Randomize question order for each student
                </div>
              </div>
            </div>

            <div style={styles.toggleGroup}>
              <div 
                style={{
                  ...styles.toggle,
                  ...(formData.showResults ? styles.toggleActive : {})
                }}
                onClick={() => setFormData({ ...formData, showResults: !formData.showResults })}
              >
                <div style={{
                  ...styles.toggleKnob,
                  ...(formData.showResults ? styles.toggleKnobActive : {})
                }} />
              </div>
              <div>
                <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>
                  Show Results Immediately
                </div>
                <div style={{ fontSize: '0.75rem', color: theme === 'dark' ? '#94a3b8' : '#6b7280' }}>
                  Display scores and correct answers after submission
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Questions Section */}
        {activeSection === 'questions' && (
          <div style={styles.formSection}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: theme === 'dark' ? '#f1f5f9' : '#1a202c' }}>Assessment Questions</h3>
              <button 
                style={{
                  ...styles.addButton,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white'
                }}
                onClick={() => setShowQuestionModal(true)}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.3)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <Plus size={16} />
                Add Question
              </button>
            </div>

            {formErrors.questions && (
              <div style={styles.error}>
                <AlertCircle size={12} />
                {formErrors.questions}
              </div>
            )}

            <div style={styles.questionsList}>
              {formData.questions.map((question, index) => (
                <div 
                  key={question.id} 
                  style={{
                    ...styles.questionCard,
                    opacity: question.active ? 1 : 0.6,
                    background: question.active 
                      ? theme === 'dark' ? '#0f172a' : '#f9fafb'
                      : theme === 'dark' ? '#1e293b' : '#e5e7eb',
                    padding: '1.5rem'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.borderColor = '#667eea';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.borderColor = 'transparent';
                  }}
                >
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'flex-start',
                    marginBottom: '1rem' 
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '1rem',
                        marginBottom: '0.75rem'
                      }}>
                        <span style={{ 
                          fontWeight: '700', 
                          fontSize: '1rem',
                          color: theme === 'dark' ? '#667eea' : '#667eea',
                          minWidth: '2.5rem'
                        }}>
                          Q{index + 1}
                        </span>
                        <span style={{
                          padding: '0.25rem 0.75rem',
                          background: '#e0e7ff',
                          color: '#4338ca',
                          borderRadius: '0.375rem',
                          fontSize: '0.75rem',
                          fontWeight: '600',
                          textTransform: 'capitalize'
                        }}>
                          {question.type.replace('-', ' ')}
                        </span>
                        <div style={{ display: 'flex', gap: '0.125rem' }}>
                          {[...Array(5)].map((_, i) => (
                            <span key={i} style={{ 
                              color: i < question.difficulty ? '#f59e0b' : theme === 'dark' ? '#334155' : '#e5e7eb',
                              fontSize: '0.875rem'
                            }}>★</span>
                          ))}
                        </div>
                      </div>
                      <p style={{ 
                        marginBottom: '1rem',
                        fontSize: '0.9375rem',
                        fontWeight: '500',
                        color: theme === 'dark' ? '#e2e8f0' : '#1a202c',
                        lineHeight: 1.5,
                        paddingLeft: '3.5rem'
                      }}>
                        {question.question}
                      </p>
                      {(question.type === 'single-choice' || question.type === 'multiple-choice') && question.options && (
                        <div style={{ 
                          paddingLeft: '3.5rem',
                          fontSize: '0.875rem', 
                          color: theme === 'dark' ? '#94a3b8' : '#6b7280' 
                        }}>
                          {question.options.filter(opt => opt).map((option, i) => (
                            <div key={i} style={{ 
                              marginBottom: '0.5rem',
                              padding: showAnswers[question.id] && 
                                       ((question.type === 'single-choice' && option === question.correctAnswer) ||
                                        (question.type === 'multiple-choice' && Array.isArray(question.correctAnswer) && question.correctAnswer.includes(option))) 
                                       ? '0.375rem 0.75rem' : '0.375rem 0',
                              background: showAnswers[question.id] && 
                                          ((question.type === 'single-choice' && option === question.correctAnswer) ||
                                           (question.type === 'multiple-choice' && Array.isArray(question.correctAnswer) && question.correctAnswer.includes(option))) 
                                          ? theme === 'dark' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(16, 185, 129, 0.1)' : 'transparent',
                              borderRadius: '0.375rem',
                              transition: 'all 0.3s ease',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.5rem'
                            }}>
                              <span style={{ 
                                fontWeight: '600',
                                minWidth: '1.5rem',
                                color: theme === 'dark' ? '#e2e8f0' : '#374151'
                              }}>
                                {String.fromCharCode(65 + i)}.
                              </span>
                              <span style={{ flex: 1 }}>{option}</span>
                              {showAnswers[question.id] && 
                               ((question.type === 'single-choice' && option === question.correctAnswer) ||
                                (question.type === 'multiple-choice' && Array.isArray(question.correctAnswer) && question.correctAnswer.includes(option))) && (
                                <CheckCircle size={16} style={{ color: '#10b981', flexShrink: 0 }} />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div style={{ 
                      display: 'flex', 
                      gap: '0.5rem',
                      marginLeft: '1rem',
                      flexShrink: 0
                    }}>
                      <button
                        style={{
                          padding: '0.375rem 0.75rem',
                          background: question.active 
                            ? '#10b981'
                            : '#ef4444',
                          border: 'none',
                          borderRadius: '0.375rem',
                          color: 'white',
                          cursor: 'pointer',
                          fontSize: '0.75rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.375rem',
                          transition: 'all 0.3s ease',
                          fontWeight: '600',
                          whiteSpace: 'nowrap'
                        }}
                        onClick={() => {
                          setFormData({
                            ...formData,
                            questions: formData.questions.map(q => 
                              q.id === question.id ? { ...q, active: !q.active } : q
                            )
                          });
                        }}
                      >
                        <Power size={14} />
                        {question.active ? 'Active' : 'Inactive'}
                      </button>
                      {(question.type === 'single-choice' || question.type === 'multiple-choice') && (
                        <button
                          style={{
                            padding: '0.375rem 0.75rem',
                            background: showAnswers[question.id] ? '#10b981' : theme === 'dark' ? '#334155' : '#f3f4f6',
                            border: 'none',
                            borderRadius: '0.375rem',
                            color: showAnswers[question.id] ? 'white' : theme === 'dark' ? '#e2e8f0' : '#4b5563',
                            cursor: 'pointer',
                            fontSize: '0.75rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.375rem',
                            fontWeight: '500',
                            whiteSpace: 'nowrap'
                          }}
                          onClick={() => setShowAnswers(prev => ({ ...prev, [question.id]: !prev[question.id] }))}
                        >
                          <Eye size={14} />
                          {showAnswers[question.id] ? 'Hide' : 'Show'}
                        </button>
                      )}
                      <button
                        style={{
                          padding: '0.375rem 0.75rem',
                          background: theme === 'dark' ? '#334155' : '#f3f4f6',
                          border: 'none',
                          borderRadius: '0.375rem',
                          color: theme === 'dark' ? '#e2e8f0' : '#4b5563',
                          cursor: 'pointer',
                          fontSize: '0.75rem',
                          fontWeight: '500',
                          whiteSpace: 'nowrap'
                        }}
                        onClick={() => editQuestion(question)}
                      >
                        Edit
                      </button>
                      <button
                        style={{
                          padding: '0.375rem 0.75rem',
                          background: '#fee2e2',
                          border: 'none',
                          borderRadius: '0.375rem',
                          color: '#dc2626',
                          cursor: 'pointer',
                          fontSize: '0.75rem',
                          fontWeight: '500',
                          whiteSpace: 'nowrap'
                        }}
                        onClick={() => deleteQuestion(question.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Question Modal */}
      {showQuestionModal && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600' }}>
                {editingQuestion ? 'Edit Question' : 'Add New Question'}
              </h3>
              <button
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: theme === 'dark' ? '#94a3b8' : '#6b7280'
                }}
                onClick={() => {
                  setShowQuestionModal(false);
                  setEditingQuestion(null);
                  setCurrentQuestion({
                    id: '',
                    question: '',
                    type: 'single-choice',
                    options: ['', '', '', ''],
                    correctAnswer: '',
                    difficulty: 3,
                    active: true
                  });
                }}
              >
                <X size={20} />
              </button>
            </div>
            
            <div style={styles.modalBody}>
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <Type size={16} />
                  Question Type
                </label>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(3, 1fr)', 
                  gap: '1rem',
                  marginTop: '0.5rem'
                }}>
                  <button
                    type="button"
                    style={{
                      padding: '1rem',
                      border: `2px solid ${currentQuestion.type === 'single-choice' ? '#667eea' : theme === 'dark' ? '#334155' : '#e5e7eb'}`,
                      borderRadius: '0.75rem',
                      background: currentQuestion.type === 'single-choice' 
                        ? theme === 'dark' ? 'rgba(102, 126, 234, 0.1)' : 'rgba(102, 126, 234, 0.05)'
                        : theme === 'dark' ? '#0f172a' : 'white',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      textAlign: 'center'
                    }}
                    onClick={() => setCurrentQuestion({ 
                      ...currentQuestion, 
                      type: 'single-choice',
                      options: ['', '', '', ''],
                      correctAnswer: ''
                    })}
                    onMouseOver={(e) => {
                      if (currentQuestion.type !== 'single-choice') {
                        e.currentTarget.style.borderColor = '#667eea';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }
                    }}
                    onMouseOut={(e) => {
                      if (currentQuestion.type !== 'single-choice') {
                        e.currentTarget.style.borderColor = theme === 'dark' ? '#334155' : '#e5e7eb';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }
                    }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'center', 
                      marginBottom: '0.5rem',
                      color: currentQuestion.type === 'single-choice' ? '#667eea' : theme === 'dark' ? '#94a3b8' : '#6b7280'
                    }}>
                      <div style={{ position: 'relative' }}>
                        <input type="radio" checked={currentQuestion.type === 'single-choice'} readOnly style={{ marginRight: '0.5rem' }} />
                        <input type="radio" readOnly style={{ marginRight: '0.5rem' }} />
                      </div>
                    </div>
                    <div style={{ 
                      fontWeight: '600', 
                      color: currentQuestion.type === 'single-choice' ? '#667eea' : theme === 'dark' ? '#e2e8f0' : '#1a202c',
                      marginBottom: '0.25rem'
                    }}>
                      Single Choice
                    </div>
                    <div style={{ 
                      fontSize: '0.75rem', 
                      color: theme === 'dark' ? '#94a3b8' : '#6b7280' 
                    }}>
                      One correct answer
                    </div>
                  </button>

                  <button
                    type="button"
                    style={{
                      padding: '1rem',
                      border: `2px solid ${currentQuestion.type === 'multiple-choice' ? '#667eea' : theme === 'dark' ? '#334155' : '#e5e7eb'}`,
                      borderRadius: '0.75rem',
                      background: currentQuestion.type === 'multiple-choice' 
                        ? theme === 'dark' ? 'rgba(102, 126, 234, 0.1)' : 'rgba(102, 126, 234, 0.05)'
                        : theme === 'dark' ? '#0f172a' : 'white',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      textAlign: 'center'
                    }}
                    onClick={() => setCurrentQuestion({ 
                      ...currentQuestion, 
                      type: 'multiple-choice',
                      options: ['', '', '', ''],
                      correctAnswer: []
                    })}
                    onMouseOver={(e) => {
                      if (currentQuestion.type !== 'multiple-choice') {
                        e.currentTarget.style.borderColor = '#667eea';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }
                    }}
                    onMouseOut={(e) => {
                      if (currentQuestion.type !== 'multiple-choice') {
                        e.currentTarget.style.borderColor = theme === 'dark' ? '#334155' : '#e5e7eb';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }
                    }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'center', 
                      marginBottom: '0.5rem',
                      color: currentQuestion.type === 'multiple-choice' ? '#667eea' : theme === 'dark' ? '#94a3b8' : '#6b7280'
                    }}>
                      <div style={{ position: 'relative' }}>
                        <input type="checkbox" checked={currentQuestion.type === 'multiple-choice'} readOnly style={{ marginRight: '0.5rem' }} />
                        <input type="checkbox" readOnly style={{ marginRight: '0.5rem' }} />
                      </div>
                    </div>
                    <div style={{ 
                      fontWeight: '600', 
                      color: currentQuestion.type === 'multiple-choice' ? '#667eea' : theme === 'dark' ? '#e2e8f0' : '#1a202c',
                      marginBottom: '0.25rem'
                    }}>
                      Multiple Choice
                    </div>
                    <div style={{ 
                      fontSize: '0.75rem', 
                      color: theme === 'dark' ? '#94a3b8' : '#6b7280' 
                    }}>
                      Multiple correct answers
                    </div>
                  </button>

                  <button
                    type="button"
                    style={{
                      padding: '1rem',
                      border: `2px solid ${currentQuestion.type === 'description' ? '#667eea' : theme === 'dark' ? '#334155' : '#e5e7eb'}`,
                      borderRadius: '0.75rem',
                      background: currentQuestion.type === 'description' 
                        ? theme === 'dark' ? 'rgba(102, 126, 234, 0.1)' : 'rgba(102, 126, 234, 0.05)'
                        : theme === 'dark' ? '#0f172a' : 'white',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      textAlign: 'center'
                    }}
                    onClick={() => setCurrentQuestion({ 
                      ...currentQuestion, 
                      type: 'description',
                      options: undefined,
                      correctAnswer: ''
                    })}
                    onMouseOver={(e) => {
                      if (currentQuestion.type !== 'description') {
                        e.currentTarget.style.borderColor = '#667eea';
                        e.currentTarget.style.transform = 'translateY(-2px)';
                      }
                    }}
                    onMouseOut={(e) => {
                      if (currentQuestion.type !== 'description') {
                        e.currentTarget.style.borderColor = theme === 'dark' ? '#334155' : '#e5e7eb';
                        e.currentTarget.style.transform = 'translateY(0)';
                      }
                    }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'center', 
                      marginBottom: '0.5rem',
                      color: currentQuestion.type === 'description' ? '#667eea' : theme === 'dark' ? '#94a3b8' : '#6b7280'
                    }}>
                      <Type size={24} />
                    </div>
                    <div style={{ 
                      fontWeight: '600', 
                      color: currentQuestion.type === 'description' ? '#667eea' : theme === 'dark' ? '#e2e8f0' : '#1a202c',
                      marginBottom: '0.25rem'
                    }}>
                      Description
                    </div>
                    <div style={{ 
                      fontSize: '0.75rem', 
                      color: theme === 'dark' ? '#94a3b8' : '#6b7280' 
                    }}>
                      Text answer only
                    </div>
                  </button>
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <HelpCircle size={16} />
                  Question
                </label>
                <textarea
                  style={styles.textarea}
                  value={currentQuestion.question}
                  onChange={(e) => setCurrentQuestion({ ...currentQuestion, question: e.target.value })}
                  placeholder="Enter your question here"
                  rows={3}
                />
              </div>

              {(currentQuestion.type === 'single-choice' || currentQuestion.type === 'multiple-choice') && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    <ListChecks size={16} />
                    Options
                  </label>
                  {currentQuestion.options?.map((option, index) => (
                    <div key={index} style={{
                      ...styles.optionInput,
                      marginBottom: '0.75rem',
                      padding: '0.5rem',
                      background: theme === 'dark' ? '#0f172a' : '#f9fafb',
                      borderRadius: '0.5rem'
                    }}>
                      <span style={{ 
                        fontWeight: '600', 
                        marginRight: '0.5rem', 
                        color: theme === 'dark' ? '#e2e8f0' : '#1a202c',
                        minWidth: '1.5rem'
                      }}>
                        {String.fromCharCode(65 + index)}.
                      </span>
                      <input
                        type="text"
                        style={{ ...styles.input, flex: 1, marginBottom: 0 }}
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...(currentQuestion.options || [])];
                          newOptions[index] = e.target.value;
                          setCurrentQuestion({ ...currentQuestion, options: newOptions });
                        }}
                        placeholder={`Option ${String.fromCharCode(65 + index)}`}
                      />
                      {currentQuestion.type === 'single-choice' ? (
                        <input
                          type="radio"
                          name="correctAnswer"
                          style={{ width: '1.25rem', height: '1.25rem', cursor: 'pointer' }}
                          checked={currentQuestion.correctAnswer === index.toString()}
                          onChange={() => setCurrentQuestion({ ...currentQuestion, correctAnswer: index.toString() })}
                        />
                      ) : (
                        <input
                          type="checkbox"
                          style={{ width: '1.25rem', height: '1.25rem', cursor: 'pointer' }}
                          checked={Array.isArray(currentQuestion.correctAnswer) && currentQuestion.correctAnswer.includes(index.toString())}
                          onChange={(e) => {
                            const currentAnswers = Array.isArray(currentQuestion.correctAnswer) 
                              ? currentQuestion.correctAnswer 
                              : [];
                            
                            if (e.target.checked) {
                              setCurrentQuestion({ 
                                ...currentQuestion, 
                                correctAnswer: [...currentAnswers, index.toString()]
                              });
                            } else {
                              setCurrentQuestion({ 
                                ...currentQuestion, 
                                correctAnswer: currentAnswers.filter(a => a !== index.toString())
                              });
                            }
                          }}
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <Award size={16} />
                  Difficulty Level
                </label>
                <div style={{ 
                  display: 'flex', 
                  gap: '0.5rem', 
                  alignItems: 'center',
                  padding: '0.75rem',
                  background: theme === 'dark' ? '#0f172a' : '#f9fafb',
                  borderRadius: '0.5rem'
                }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '1.5rem',
                        color: star <= currentQuestion.difficulty ? '#f59e0b' : theme === 'dark' ? '#334155' : '#e5e7eb',
                        transition: 'all 0.2s ease'
                      }}
                      onClick={() => setCurrentQuestion({ ...currentQuestion, difficulty: star })}
                      onMouseOver={(e) => {
                        e.currentTarget.style.transform = 'scale(1.2)';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.transform = 'scale(1)';
                      }}
                    >
                      ★
                    </button>
                  ))}
                  <span style={{ 
                    marginLeft: '1rem', 
                    fontSize: '0.875rem', 
                    color: theme === 'dark' ? '#94a3b8' : '#6b7280' 
                  }}>
                    {currentQuestion.difficulty === 1 && 'Very Easy'}
                    {currentQuestion.difficulty === 2 && 'Easy'}
                    {currentQuestion.difficulty === 3 && 'Medium'}
                    {currentQuestion.difficulty === 4 && 'Hard'}
                    {currentQuestion.difficulty === 5 && 'Very Hard'}
                  </span>
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  <Power size={16} />
                  Question Status
                </label>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '0.75rem',
                  background: theme === 'dark' ? '#0f172a' : '#f9fafb',
                  borderRadius: '0.5rem'
                }}>
                  <div 
                    style={{
                      ...styles.toggle,
                      ...(currentQuestion.active ? styles.toggleActive : {}),
                      background: currentQuestion.active 
                        ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                        : theme === 'dark' ? '#ef4444' : '#ef4444'
                    }}
                    onClick={() => setCurrentQuestion({ ...currentQuestion, active: !currentQuestion.active })}
                  >
                    <div style={{
                      ...styles.toggleKnob,
                      ...(currentQuestion.active ? styles.toggleKnobActive : {})
                    }} />
                  </div>
                  <span style={{ 
                    fontSize: '0.875rem', 
                    fontWeight: '600',
                    color: currentQuestion.active 
                      ? '#10b981' 
                      : '#ef4444'
                  }}>
                    {currentQuestion.active ? 'Active' : 'Inactive'}
                  </span>
                  <span style={{ 
                    fontSize: '0.75rem', 
                    color: theme === 'dark' ? '#94a3b8' : '#6b7280' 
                  }}>
                    - {currentQuestion.active ? 'This question will be included in the assessment' : 'This question will be excluded from the assessment'}
                  </span>
                </div>
              </div>
            </div>

            <div style={styles.modalFooter}>
              <button
                style={styles.addButton}
                onClick={() => {
                  setShowQuestionModal(false);
                  setEditingQuestion(null);
                  setCurrentQuestion({
                    id: '',
                    question: '',
                    type: 'single-choice',
                    options: ['', '', '', ''],
                    correctAnswer: '',
                    difficulty: 3,
                    active: true
                  });
                }}
              >
                Cancel
              </button>
              <button
                style={{
                  ...styles.saveButton,
                  padding: '0.5rem 1rem'
                }}
                onClick={handleQuestionSave}
              >
                {editingQuestion ? 'Update Question' : 'Add Question'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>
        {`
          @keyframes fadeIn {
            from {
              opacity: 0;
              transform: translateY(10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          @keyframes spin {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }
        `}
      </style>
    </div>
  );
};

export default AssessmentCreate;