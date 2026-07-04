import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Add modal animations and page-specific input styling
const modalStyles = `
  @keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  
  @keyframes modalSlideIn {
    from { 
      opacity: 0; 
      transform: scale(0.9) translateY(-20px); 
    }
    to { 
      opacity: 1; 
      transform: scale(1) translateY(0); 
    }
  }

  /* Ensure input text is visible (black) within InteractiveQuizzes page */
  #interactive-quizzes input,
  #interactive-quizzes select,
  #interactive-quizzes textarea {
    color: #111827 !important; /* gray-900 */
    caret-color: #111827;
  }

  #interactive-quizzes input::placeholder,
  #interactive-quizzes textarea::placeholder {
    color: #6b7280; /* gray-500 */
    opacity: 1;
  }
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = modalStyles;
  document.head.appendChild(styleSheet);
}
import { 
  ArrowLeft, Plus, Edit, Trash2, Save, 
  BookOpen, Globe, Shuffle, Clock, Star,
  Circle, Square, MessageSquare, Smile,
  ChevronUp, ChevronDown, Eye, EyeOff,
  Sparkles
} from 'lucide-react';
import {
  ShowAlert,
  GetCourses,
  GetLanguages
} from '../../../wailsjs/go/main/App';
import { models } from '../../../wailsjs/go/models';
import quizService from '../../services/quizService';

interface Course {
  id: string;
  title: string;
  category: string;
}

interface Language {
  id: string;
  name: string;
  code: string;
  flag: string;
}

interface QuizQuestion {
  id: string;
  type: 'text' | 'single_choice' | 'multi_choice' | 'star' | 'emoji';
  timestamp: string;
  // Multi-language content
  content: {
    [languageCode: string]: {
      question: string;
      description: string;
      options?: string[];
      emojis?: string[];
    };
  };
  correctAnswer?: string | string[];
  rating?: number;
  selectedEmoji?: string;
}

interface Quiz {
  id?: string;
  title: string;
  courseId: string;
  languages: string[];
  defaultLanguage: string;
  shuffleQuiz: boolean;
  questions: QuizQuestion[];
}

const InteractiveQuizzes: React.FC = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [editingQuestionIndex, setEditingQuestionIndex] = useState<number | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [activeLanguage, setActiveLanguage] = useState<string>('en');
  
  const [quiz, setQuiz] = useState<Quiz>({
    title: '',
    courseId: '',
    languages: [],
    defaultLanguage: 'en',
    shuffleQuiz: false,
    questions: []
  });

  const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion>({
    id: Date.now().toString(),
    type: 'single_choice',
    timestamp: '',
    content: {},
    correctAnswer: ''
  });

  // Fetch courses and languages on mount
  useEffect(() => {
    fetchCourses();
    fetchLanguages();
  }, []);

  // Auto-generate questions when languages change
  useEffect(() => {
    if (quiz.languages.length > 0) {
      // Set default language to first selected if not set
      if (!quiz.defaultLanguage || !quiz.languages.includes(quiz.defaultLanguage)) {
        setQuiz(prev => ({ ...prev, defaultLanguage: quiz.languages[0] }));
        setActiveLanguage(quiz.languages[0]);
      }

      const newQuestions: QuizQuestion[] = quiz.languages.map((langCode, index) => {
        const language = languages.find(lang => lang.code === langCode);
        const existingQuestion = quiz.questions[index];
        
        if (existingQuestion) {
          // Update existing question to have content for all selected languages
          const updatedContent = { ...existingQuestion.content };
          quiz.languages.forEach(lang => {
            if (!updatedContent[lang]) {
              const langName = languages.find(l => l.code === lang)?.name || lang;
              updatedContent[lang] = {
                question: `Sample question in ${langName}`,
                description: `This is a sample description in ${langName}`,
                options: ['Option 1', 'Option 2']
              };
            }
          });
          return { ...existingQuestion, content: updatedContent };
        }

        // Create new question with content for all selected languages
        const content: { [key: string]: any } = {};
        quiz.languages.forEach(lang => {
          const langName = languages.find(l => l.code === lang)?.name || lang;
          content[lang] = {
            question: `Sample question in ${langName}`,
            description: `This is a sample description in ${langName}`,
            options: ['Option 1', 'Option 2']
          };
        });

        return {
          id: `${Date.now()}-${index}`,
          type: 'single_choice',
          timestamp: `0${Math.floor(index / 2)}:${(index % 2) * 30}`.padStart(4, '0'),
          content,
          correctAnswer: ''
        };
      });

      // Remove extra questions if languages decreased
      const trimmedQuestions = newQuestions.slice(0, quiz.languages.length);
      
      if (JSON.stringify(trimmedQuestions) !== JSON.stringify(quiz.questions)) {
        setQuiz(prev => ({ ...prev, questions: trimmedQuestions }));
      }
    } else {
      // Clear questions if no languages selected
      if (quiz.questions.length > 0) {
        setQuiz(prev => ({ ...prev, questions: [] }));
      }
    }
  }, [quiz.languages, languages]);

  const fetchCourses = async () => {
    try {
      const filter: models.CourseFilter = {
        status: 'published',
        page: 1,
        page_size: 100,
        search: '',
        category: '',
        level: '',
        languages: [],
        order_by: 'created_at',
        order: 'desc'
      };
      
      const response = await GetCourses(filter);
      if (response && response.data) {
        const mappedCourses = response.data.map((course: any) => ({
          id: course.id,
          title: course.title,
          category: course.category || 'Uncategorized'
        }));
        setCourses(mappedCourses);
      }
    } catch (error) {
      console.error("Failed to fetch courses:", error);
      ShowAlert("Error", "Failed to load courses");
    }
  };

  const fetchLanguages = async () => {
    try {
      const filter: models.LanguageFilter = {
        status: 'active',
        page: 1,
        page_size: 100,
        search: '',
        order_by: 'name',
        order: 'asc'
      };
      
      const response = await GetLanguages(filter);
      if (response && response.data) {
        setLanguages(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch languages:", error);
      ShowAlert("Error", "Failed to load languages");
    }
  };

  const handleAddQuestion = () => {
    const content: { [key: string]: any } = {};
    
    // Initialize content for all selected languages, or at least the active language
    const languagesToInitialize = quiz.languages.length > 0 ? quiz.languages : [activeLanguage];
    
    languagesToInitialize.forEach(lang => {
      content[lang] = {
        question: '',
        description: '',
        options: ['', '']
      };
    });
    
    setCurrentQuestion({
      id: Date.now().toString(),
      type: 'single_choice',
      timestamp: '',
      content,
      correctAnswer: ''
    });
    setEditingQuestionIndex(null);
    setShowQuestionForm(true);
  };

  const handleEditQuestion = (index: number) => {
    setCurrentQuestion({ ...quiz.questions[index] });
    setEditingQuestionIndex(index);
    setShowQuestionForm(true);
  };

  const handleDeleteQuestion = (index: number) => {
    const newQuestions = quiz.questions.filter((_, i) => i !== index);
    setQuiz({ ...quiz, questions: newQuestions });
  };

  const handleSaveQuestion = () => {
    if (!currentQuestion.timestamp.trim()) {
      ShowAlert("Error", "Timestamp is required");
      return;
    }

    // Validate that at least one language has content
    const hasContent = Object.keys(currentQuestion.content).some(lang => 
      currentQuestion.content[lang]?.question?.trim()
    );
    
    if (!hasContent) {
      ShowAlert("Error", "Question text is required for at least one language");
      return;
    }

    // Validate based on question type
    if (currentQuestion.type === 'single_choice' || currentQuestion.type === 'multi_choice') {
      const hasValidOptions = Object.keys(currentQuestion.content).some(lang => {
        const options = currentQuestion.content[lang]?.options?.filter((opt: string) => opt.trim()) || [];
        return options.length >= 2;
      });
      
      if (!hasValidOptions) {
        ShowAlert("Error", "At least 2 options are required for at least one language");
        return;
      }
    }

    const newQuestions = [...quiz.questions];
    if (editingQuestionIndex !== null) {
      newQuestions[editingQuestionIndex] = currentQuestion;
    } else {
      newQuestions.push(currentQuestion);
    }
    
    setQuiz({ ...quiz, questions: newQuestions });
    setShowQuestionForm(false);
    setCurrentQuestion({
      id: Date.now().toString(),
      type: 'single_choice',
      timestamp: '',
      content: {},
      correctAnswer: ''
    });
  };

  const handleQuestionTypeChange = (type: QuizQuestion['type']) => {
    const newQuestion: QuizQuestion = {
      ...currentQuestion,
      type
    };

    // Update content for all languages based on type
    const updatedContent = { ...currentQuestion.content };
    Object.keys(updatedContent).forEach(lang => {
      switch (type) {
        case 'text':
          // Text questions don't need options or emojis
          if (updatedContent[lang]) {
            delete updatedContent[lang].options;
            delete updatedContent[lang].emojis;
          }
          break;
        case 'single_choice':
        case 'multi_choice':
          if (updatedContent[lang]) {
            updatedContent[lang].options = updatedContent[lang].options || ['Option 1', 'Option 2'];
            delete updatedContent[lang].emojis;
          }
          break;
        case 'star':
          // Star questions don't need options or emojis
          if (updatedContent[lang]) {
            delete updatedContent[lang].options;
            delete updatedContent[lang].emojis;
          }
          break;
        case 'emoji':
          if (updatedContent[lang]) {
            delete updatedContent[lang].options;
            updatedContent[lang].emojis = ['😀', '😊', '😐', '😕', '😢'];
          }
          break;
      }
    });

    newQuestion.content = updatedContent;

    // Reset other type-specific fields
    switch (type) {
      case 'text':
      case 'star':
      case 'emoji':
        delete newQuestion.correctAnswer;
        break;
      case 'single_choice':
        newQuestion.correctAnswer = '';
        break;
      case 'multi_choice':
        newQuestion.correctAnswer = [];
        break;
    }

    if (type === 'star') {
      newQuestion.rating = 0;
    } else {
      delete newQuestion.rating;
    }

    setCurrentQuestion(newQuestion);
  };

  const handleAddOption = (languageCode: string) => {
    const updatedContent = { ...currentQuestion.content };
    
    // Initialize language content if it doesn't exist
    if (!updatedContent[languageCode]) {
      updatedContent[languageCode] = {
        question: '',
        description: '',
        options: []
      };
    }
    
    const currentOptions = updatedContent[languageCode].options || [];
    updatedContent[languageCode].options = [...currentOptions, ''];
    setCurrentQuestion({ ...currentQuestion, content: updatedContent });
  };

  const handleRemoveOption = (languageCode: string, index: number) => {
    const updatedContent = { ...currentQuestion.content };
    
    // Initialize language content if it doesn't exist
    if (!updatedContent[languageCode]) {
      updatedContent[languageCode] = {
        question: '',
        description: '',
        options: []
      };
    }
    
    if (updatedContent[languageCode].options && updatedContent[languageCode].options!.length > 1) {
      updatedContent[languageCode].options = updatedContent[languageCode].options!.filter((_, i) => i !== index);
      setCurrentQuestion({ ...currentQuestion, content: updatedContent });
    }
  };

  const handleSaveQuiz = async () => {
    if (!quiz.title.trim()) {
      ShowAlert("Error", "Quiz title is required");
      return;
    }
    if (!quiz.courseId) {
      ShowAlert("Error", "Please select a course");
      return;
    }
    if (quiz.languages.length === 0) {
      ShowAlert("Error", "Please select at least one language");
      return;
    }
    if (quiz.questions.length === 0) {
      ShowAlert("Error", "Please add at least one question");
      return;
    }

    try {
      const saved = await quizService.createQuiz(quiz);
      console.log('Saved quiz:', saved);
      ShowAlert('Success', 'Quiz saved successfully!');
      // Navigate to the quizzes list to show the newly created quiz
      navigate('/interactive-quiz');
    } catch (err) {
      console.error('Failed to save quiz', err);
      ShowAlert('Error', 'Failed to save quiz');
    }
  };

  const moveQuestion = (index: number, direction: 'up' | 'down') => {
    const newQuestions = [...quiz.questions];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (targetIndex >= 0 && targetIndex < newQuestions.length) {
      [newQuestions[index], newQuestions[targetIndex]] = [newQuestions[targetIndex], newQuestions[index]];
      setQuiz({ ...quiz, questions: newQuestions });
    }
  };

  const renderQuestionTypeIcon = (type: QuizQuestion['type']) => {
    switch (type) {
      case 'text':
        return <MessageSquare size={16} />;
      case 'single_choice':
        return <Circle size={16} />;
      case 'multi_choice':
        return <Square size={16} />;
      case 'star':
        return <Star size={16} />;
      case 'emoji':
        return <Smile size={16} />;
    }
  };

  return (
    <div id="interactive-quizzes" style={{
      padding: '1rem',
      maxWidth: '100%',
      height: '100vh',
      overflow: 'auto'
    }}>
      {/* Floating Action Buttons */}
      <div style={{
        position: 'fixed',
        top: '1rem',
        right: '1rem',
        display: 'flex',
        gap: '0.75rem',
        zIndex: 40
      }}>
        <button
          onClick={() => setPreviewMode(!previewMode)}
          style={{
            padding: '0.75rem 1rem',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '1rem',
            fontSize: '0.875rem',
            fontWeight: '500',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)',
            transition: 'all 0.3s ease',
            color: '#374151'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 12px 35px rgba(0, 0, 0, 0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
          }}
        >
          {previewMode ? <EyeOff size={16} /> : <Eye size={16} />}
          {previewMode ? 'Edit' : 'Preview'}
        </button>
        <button
          onClick={handleSaveQuiz}
          style={{
            padding: '0.75rem 1.5rem',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '1rem',
            fontSize: '0.875rem',
            fontWeight: '600',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            boxShadow: '0 8px 25px rgba(102, 126, 234, 0.4)',
            transition: 'all 0.3s ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 12px 35px rgba(102, 126, 234, 0.5)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.4)';
          }}
        >
          <Save size={16} />
          Save Quiz
        </button>
      </div>

      {!previewMode ? (
        <>
          {/* Quiz Settings */}
          <div style={{
            background: 'white',
            borderRadius: '0.75rem',
            padding: '2rem',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
            border: '1px solid #e5e7eb',
            marginBottom: '2rem'
          }}>
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: '600',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <BookOpen size={24} color="#667eea" />
              Quiz Settings
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              {/* Title */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  marginBottom: '0.5rem',
                  color: '#374151'
                }}>
                  Quiz Title <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="text"
                  value={quiz.title}
                  onChange={(e) => setQuiz({ ...quiz, title: e.target.value })}
                  placeholder="Enter quiz title"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.375rem',
                    fontSize: '1rem',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Course */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  marginBottom: '0.5rem',
                  color: '#374151'
                }}>
                  Course <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <select
                  value={quiz.courseId}
                  onChange={(e) => setQuiz({ ...quiz, courseId: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.375rem',
                    fontSize: '1rem',
                    outline: 'none',
                    background: 'white',
                    cursor: 'pointer'
                  }}
                >
                  <option value="">Select a course</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Languages */}
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  marginBottom: '0.5rem',
                  color: '#374151'
                }}>
                  <Globe size={16} style={{ display: 'inline', marginRight: '0.25rem' }} />
                  Languages <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  padding: '1rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.375rem',
                  background: '#f9fafb'
                }}>
                  {languages.map(lang => (
                    <label
                      key={lang.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.5rem 1rem',
                        background: quiz.languages.includes(lang.code) ? '#ddd6fe' : 'white',
                        border: `1px solid ${quiz.languages.includes(lang.code) ? '#a78bfa' : '#e5e7eb'}`,
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={quiz.languages.includes(lang.code)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setQuiz({ ...quiz, languages: [...quiz.languages, lang.code] });
                          } else {
                            setQuiz({ ...quiz, languages: quiz.languages.filter(l => l !== lang.code) });
                          }
                        }}
                        style={{ display: 'none' }}
                      />
                      <span style={{ fontSize: '1.25rem' }}>{lang.flag}</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>{lang.name}</span>
                    </label>
                  ))}
                </div>
                
                {/* Language Selection Info */}
                {quiz.languages.length > 0 && (
                  <div style={{
                    marginTop: '1rem',
                    padding: '1rem',
                    background: '#f0f9ff',
                    border: '1px solid #bae6fd',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    color: '#0369a1'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <Sparkles size={16} />
                      <span style={{ fontWeight: '600' }}>Multi-Language Quiz</span>
                    </div>
                    <p style={{ margin: 0 }}>
                      {quiz.languages.length} {quiz.languages.length === 1 ? 'language' : 'languages'} selected → Questions will have content in each language
                    </p>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', opacity: 0.8 }}>
                      Selected: {quiz.languages.map(code => languages.find(lang => lang.code === code)?.name || code).join(', ')}
                    </div>
                  </div>
                )}

                {/* Default Language Selection */}
                {quiz.languages.length > 1 && (
                  <div style={{ marginTop: '1rem' }}>
                    <label style={{
                      display: 'block',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      Default Language (shown first to learners)
                    </label>
                    <select
                      value={quiz.defaultLanguage}
                      onChange={(e) => {
                        setQuiz({ ...quiz, defaultLanguage: e.target.value });
                        setActiveLanguage(e.target.value);
                      }}
                      style={{
                        width: '300px',
                        padding: '0.5rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '0.375rem',
                        fontSize: '0.875rem',
                        outline: 'none',
                        background: 'white',
                        cursor: 'pointer'
                      }}
                    >
                      {quiz.languages.map(langCode => {
                        const lang = languages.find(l => l.code === langCode);
                        return (
                          <option key={langCode} value={langCode}>
                            {lang?.flag} {lang?.name || langCode}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}
              </div>

              {/* Shuffle Quiz Toggle */}
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '1rem',
                  background: quiz.shuffleQuiz ? '#ede9fe' : '#f9fafb',
                  border: `1px solid ${quiz.shuffleQuiz ? '#a78bfa' : '#e5e7eb'}`,
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}>
                  <input
                    type="checkbox"
                    checked={quiz.shuffleQuiz}
                    onChange={(e) => setQuiz({ ...quiz, shuffleQuiz: e.target.checked })}
                    style={{
                      width: '20px',
                      height: '20px',
                      cursor: 'pointer'
                    }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                    <Shuffle size={20} color="#667eea" />
                    <div>
                      <p style={{ margin: 0, fontWeight: '500', color: '#111827' }}>
                        Shuffle Questions
                      </p>
                      <p style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: '#6b7280' }}>
                        Randomize question order for each student
                      </p>
                    </div>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Language Tabs */}
          {quiz.languages.length > 1 && (
            <div style={{
              background: 'white',
              borderRadius: '0.75rem',
              padding: '1rem 2rem 0',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
              border: '1px solid #e5e7eb',
              marginBottom: '1rem'
            }}>
              <div style={{
                display: 'flex',
                gap: '0.5rem',
                borderBottom: '1px solid #e5e7eb'
              }}>
                {quiz.languages.map(langCode => {
                  const lang = languages.find(l => l.code === langCode);
                  const isActive = activeLanguage === langCode;
                  const isDefault = quiz.defaultLanguage === langCode;
                  
                  return (
                    <button
                      key={langCode}
                      onClick={() => setActiveLanguage(langCode)}
                      style={{
                        padding: '0.75rem 1.5rem',
                        border: 'none',
                        background: 'transparent',
                        borderBottom: `3px solid ${isActive ? '#667eea' : 'transparent'}`,
                        color: isActive ? '#667eea' : '#6b7280',
                        fontWeight: isActive ? '600' : '500',
                        fontSize: '0.875rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        transition: 'all 0.2s ease',
                        position: 'relative'
                      }}
                    >
                      <span style={{ fontSize: '1.25rem' }}>{lang?.flag}</span>
                      <span>{lang?.name || langCode}</span>
                      {isDefault && (
                        <span style={{
                          fontSize: '0.75rem',
                          padding: '0.125rem 0.375rem',
                          background: '#dcfce7',
                          color: '#166534',
                          borderRadius: '0.25rem',
                          fontWeight: '500'
                        }}>
                          Default
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Questions List */}
          <div style={{
            background: 'white',
            borderRadius: '0.75rem',
            padding: '2rem',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
            border: '1px solid #e5e7eb'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.5rem'
            }}>
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: '600',
                margin: 0
              }}>
                Questions ({quiz.questions.length})
              </h2>
              <button
                onClick={handleAddQuestion}
                style={{
                  padding: '0.5rem 1rem',
                  background: '#ede9fe',
                  border: '1px solid #ddd6fe',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: '#667eea',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
              >
                <Plus size={16} />
                Add Question
              </button>
            </div>

            {quiz.questions.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '3rem',
                color: '#6b7280'
              }}>
                <MessageSquare size={48} style={{ margin: '0 auto 1rem', opacity: 0.3 }} />
                <p>
                  {quiz.languages.length === 0 
                    ? 'Select languages above to auto-generate questions, or click "Add Question" to create manually.'
                    : 'Questions will appear here automatically based on selected languages.'
                  }
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {quiz.questions.map((question, index) => (
                  <div
                    key={question.id}
                    style={{
                      padding: '1.5rem',
                      background: '#f9fafb',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                          <span style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            padding: '0.25rem 0.5rem',
                            background: '#ddd6fe',
                            borderRadius: '0.25rem',
                            fontSize: '0.75rem',
                            fontWeight: '500'
                          }}>
                            {renderQuestionTypeIcon(question.type)}
                            {question.type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </span>
                          <span style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            padding: '0.25rem 0.5rem',
                            background: '#e0e7ff',
                            borderRadius: '0.25rem',
                            fontSize: '0.75rem',
                            color: '#4338ca'
                          }}>
                            <Clock size={14} />
                            {question.timestamp}
                          </span>
                          {quiz.languages[index] && (
                            <span style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.25rem',
                              padding: '0.25rem 0.5rem',
                              background: '#dcfce7',
                              borderRadius: '0.25rem',
                              fontSize: '0.75rem',
                              color: '#166534'
                            }}>
                              <Globe size={14} />
                              {languages.find(lang => lang.code === quiz.languages[index])?.name || quiz.languages[index]}
                            </span>
                          )}
                        </div>
                        <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.125rem', fontWeight: '600' }}>
                          {question.content[activeLanguage]?.question || `Question ${index + 1}`}
                        </h3>
                        {question.content[activeLanguage]?.description && (
                          <p style={{ margin: '0 0 0.75rem', color: '#6b7280', fontSize: '0.875rem' }}>
                            {question.content[activeLanguage].description}
                          </p>
                        )}
                        
                        {/* Display options for choice questions */}
                        {(question.type === 'single_choice' || question.type === 'multi_choice') && question.content[activeLanguage]?.options && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                            {question.content[activeLanguage].options.map((option: string, optIndex: number) => (
                              <span
                                key={optIndex}
                                style={{
                                  padding: '0.25rem 0.75rem',
                                  background: 'white',
                                  border: '1px solid #e5e7eb',
                                  borderRadius: '0.375rem',
                                  fontSize: '0.875rem'
                                }}
                              >
                                {option}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Display star rating */}
                        {question.type === 'star' && (
                          <div style={{ display: 'flex', gap: '0.25rem' }}>
                            {[1, 2, 3, 4, 5].map(star => (
                              <Star
                                key={star}
                                size={20}
                                fill="#fbbf24"
                                color="#fbbf24"
                              />
                            ))}
                          </div>
                        )}

                        {/* Display emojis */}
                        {question.type === 'emoji' && question.content[activeLanguage]?.emojis && (
                          <div style={{ display: 'flex', gap: '0.5rem', fontSize: '1.5rem' }}>
                            {question.content[activeLanguage].emojis.map((emoji: string, emojiIndex: number) => (
                              <span key={emojiIndex}>{emoji}</span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '1rem' }}>
                        {index > 0 && (
                          <button
                            onClick={() => moveQuestion(index, 'up')}
                            style={{
                              padding: '0.5rem',
                              background: 'white',
                              border: '1px solid #e5e7eb',
                              borderRadius: '0.375rem',
                              cursor: 'pointer'
                            }}
                          >
                            <ChevronUp size={16} />
                          </button>
                        )}
                        {index < quiz.questions.length - 1 && (
                          <button
                            onClick={() => moveQuestion(index, 'down')}
                            style={{
                              padding: '0.5rem',
                              background: 'white',
                              border: '1px solid #e5e7eb',
                              borderRadius: '0.375rem',
                              cursor: 'pointer'
                            }}
                          >
                            <ChevronDown size={16} />
                          </button>
                        )}
                        <button
                          onClick={() => handleEditQuestion(index)}
                          style={{
                            padding: '0.5rem',
                            background: 'white',
                            border: '1px solid #e5e7eb',
                            borderRadius: '0.375rem',
                            cursor: 'pointer'
                          }}
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteQuestion(index)}
                          style={{
                            padding: '0.5rem',
                            background: '#fee2e2',
                            border: '1px solid #fecaca',
                            borderRadius: '0.375rem',
                            cursor: 'pointer'
                          }}
                        >
                          <Trash2 size={16} color="#dc2626" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        /* Preview Mode */
        <div style={{
          background: 'white',
          borderRadius: '0.75rem',
          padding: '2rem',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
          border: '1px solid #e5e7eb'
        }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '2rem' }}>
            {quiz.title || 'Untitled Quiz'}
          </h2>
          {quiz.questions.map((question, index) => (
            <div key={question.id} style={{ marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                Question {index + 1} 
                {quiz.languages.length > 1 && (
                  <span style={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: '400' }}>
                    ({languages.find(l => l.code === activeLanguage)?.name})
                  </span>
                )}
              </h3>
              <p style={{ marginBottom: '1rem' }}>
                {question.content[activeLanguage]?.question || `Question ${index + 1}`}
              </p>
              {question.content[activeLanguage]?.description && (
                <p style={{ marginBottom: '1rem', color: '#6b7280', fontSize: '0.875rem' }}>
                  {question.content[activeLanguage].description}
                </p>
              )}
              
              {/* Render different question types */}
              {question.type === 'text' && (
                <textarea
                  placeholder="Type your answer here..."
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.375rem',
                    resize: 'vertical'
                  }}
                />
              )}
              
              {question.type === 'single_choice' && question.content[activeLanguage]?.options && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {question.content[activeLanguage].options.map((option: string, optIndex: number) => (
                    <label
                      key={optIndex}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.75rem',
                        background: '#f9fafb',
                        border: '1px solid #e5e7eb',
                        borderRadius: '0.375rem',
                        cursor: 'pointer'
                      }}
                    >
                      <input type="radio" name={`question-${index}`} />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              )}

              {question.type === 'multi_choice' && question.content[activeLanguage]?.options && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {question.content[activeLanguage].options.map((option: string, optIndex: number) => (
                    <label
                      key={optIndex}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.75rem',
                        background: '#f9fafb',
                        border: '1px solid #e5e7eb',
                        borderRadius: '0.375rem',
                        cursor: 'pointer'
                      }}
                    >
                      <input type="checkbox" />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              )}

              {question.type === 'star' && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star
                      key={star}
                      size={32}
                      style={{ cursor: 'pointer' }}
                      fill="none"
                      color="#fbbf24"
                    />
                  ))}
                </div>
              )}

              {question.type === 'emoji' && question.content[activeLanguage]?.emojis && (
                <div style={{ display: 'flex', gap: '1rem' }}>
                  {question.content[activeLanguage].emojis.map((emoji: string, emojiIndex: number) => (
                    <button
                      key={emojiIndex}
                      style={{
                        fontSize: '2rem',
                        background: 'none',
                        border: '2px solid transparent',
                        borderRadius: '0.5rem',
                        padding: '0.5rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Question Form Modal */}
      {showQuestionForm && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 50,
          animation: 'fadeIn 0.3s ease-out'
        }}>
          <div style={{
            background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
            borderRadius: '1.5rem',
            padding: '0',
            maxWidth: '900px',
            width: '95%',
            maxHeight: '95vh',
            overflowY: 'auto',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.2)',
            border: '1px solid rgba(255, 255, 255, 0.8)',
            transform: 'scale(0.95)',
            animation: 'modalSlideIn 0.3s ease-out forwards'
          }}>
            {/* Header */}
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              padding: '2rem 2.5rem',
              borderRadius: '1.5rem 1.5rem 0 0',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Decorative elements */}
              <div style={{
                position: 'absolute',
                top: '-50%',
                right: '-10%',
                width: '200px',
                height: '200px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.1)',
                filter: 'blur(40px)'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '-30%',
                left: '-5%',
                width: '150px',
                height: '150px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.05)',
                filter: 'blur(30px)'
              }} />
              
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                position: 'relative',
                zIndex: 1
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    borderRadius: '1rem',
                    padding: '0.75rem',
                    backdropFilter: 'blur(10px)'
                  }}>
                    <Plus size={24} color="white" />
                  </div>
                  <div>
                    <h3 style={{ 
                      fontSize: '1.75rem', 
                      fontWeight: '700', 
                      margin: 0,
                      color: 'white',
                      textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                    }}>
                      {editingQuestionIndex !== null ? 'Edit Question' : 'Add New Question'}
                    </h3>
                    <p style={{
                      margin: '0.5rem 0 0',
                      color: 'rgba(255, 255, 255, 0.8)',
                      fontSize: '1rem'
                    }}>
                      Create an engaging question for your quiz
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowQuestionForm(false)}
                  style={{
                    padding: '0.75rem',
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: 'none',
                    cursor: 'pointer',
                    borderRadius: '0.75rem',
                    color: 'white',
                    fontSize: '1.25rem',
                    transition: 'all 0.2s ease',
                    backdropFilter: 'blur(10px)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
                    e.currentTarget.style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Content */}
            <div style={{ padding: '2.5rem' }}>

            {/* Question Type */}
            <div style={{ marginBottom: '2rem' }}>
              <label style={{ 
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '1rem', 
                fontWeight: '700',
                fontSize: '1.125rem',
                color: '#1f2937'
              }}>
                <div style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: '0.75rem',
                  padding: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <MessageSquare size={20} color="white" />
                </div>
                Question Type
              </label>
              
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem'
              }}>
                {[
                  { value: 'text', icon: '📝', label: 'Text Answer', color: '#10b981' },
                  { value: 'single_choice', icon: '⚪', label: 'Single Choice', color: '#3b82f6' },
                  { value: 'multi_choice', icon: '☑️', label: 'Multiple Choice', color: '#8b5cf6' },
                  { value: 'star', icon: '⭐', label: 'Star Rating', color: '#f59e0b' },
                  { value: 'emoji', icon: '😊', label: 'Emoji Rating', color: '#ef4444' }
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleQuestionTypeChange(option.value as any)}
                    style={{
                      padding: '1rem 1.25rem',
                      border: `2px solid ${currentQuestion.type === option.value ? option.color : '#e5e7eb'}`,
                      borderRadius: '1rem',
                      background: currentQuestion.type === option.value 
                        ? `linear-gradient(135deg, ${option.color}15 0%, ${option.color}25 100%)`
                        : 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      fontSize: '1rem',
                      fontWeight: '500',
                      color: currentQuestion.type === option.value ? option.color : '#374151',
                      outline: 'none',
                      boxShadow: currentQuestion.type === option.value 
                        ? `0 4px 15px ${option.color}30`
                        : '0 2px 4px rgba(0, 0, 0, 0.05)',
                      transform: currentQuestion.type === option.value ? 'translateY(-1px)' : 'translateY(0)'
                    }}
                    onMouseEnter={(e) => {
                      if (currentQuestion.type !== option.value) {
                        e.currentTarget.style.borderColor = option.color;
                        e.currentTarget.style.transform = 'translateY(-1px)';
                        e.currentTarget.style.boxShadow = `0 4px 12px ${option.color}20`;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentQuestion.type !== option.value) {
                        e.currentTarget.style.borderColor = '#e5e7eb';
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.05)';
                      }
                    }}
                  >
                    <span style={{ fontSize: '1.5rem' }}>{option.icon}</span>
                    <span>{option.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Timestamp */}
            <div style={{ marginBottom: '2rem' }}>
              <label style={{ 
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '0.75rem', 
                fontWeight: '600',
                fontSize: '1rem',
                color: '#374151'
              }}>
                <Clock size={18} color="#667eea" />
                Timestamp (Duration)
              </label>
              <input
                type="text"
                value={currentQuestion.timestamp}
                onChange={(e) => setCurrentQuestion({ ...currentQuestion, timestamp: e.target.value })}
                placeholder="e.g., 30 seconds, 2 minutes"
                style={{
                  width: '100%',
                  padding: '1rem 1.25rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '1rem',
                  fontSize: '1rem',
                  background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
                  transition: 'all 0.3s ease',
                  outline: 'none'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#667eea';
                  e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e5e7eb';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>

            {/* Language Tabs for Content */}
            {quiz.languages.length > 1 && (
              <div style={{ marginBottom: '2rem' }}>
                <label style={{ 
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '0.75rem', 
                  fontWeight: '600',
                  fontSize: '1rem',
                  color: '#374151'
                }}>
                  <Globe size={18} color="#667eea" />
                  Language Content
                </label>
                <div style={{
                  display: 'flex',
                  gap: '0.5rem',
                  marginBottom: '1rem',
                  background: '#f8fafc',
                  padding: '0.5rem',
                  borderRadius: '1rem',
                  border: '1px solid #e5e7eb'
                }}>
                  {quiz.languages.map(langCode => {
                    const lang = languages.find(l => l.code === langCode);
                    const isActive = activeLanguage === langCode;
                    
                    return (
                      <button
                        key={langCode}
                        onClick={() => setActiveLanguage(langCode)}
                        style={{
                          padding: '0.75rem 1.25rem',
                          border: 'none',
                          background: isActive ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
                          borderRadius: '0.75rem',
                          color: isActive ? 'white' : '#6b7280',
                          fontWeight: isActive ? '600' : '500',
                          fontSize: '0.875rem',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          boxShadow: isActive ? '0 4px 12px rgba(102, 126, 234, 0.3)' : 'none'
                        }}
                      >
                        <span style={{ fontSize: '1.1rem' }}>{lang?.flag}</span>
                        <span>{lang?.name || langCode}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Question Content for Active Language */}
            <div style={{ marginBottom: '2rem' }}>
              <label style={{ 
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '0.75rem', 
                fontWeight: '600',
                fontSize: '1rem',
                color: '#374151'
              }}>
                <MessageSquare size={18} color="#667eea" />
                Question Text {quiz.languages.length > 1 && (
                  <span style={{
                    fontSize: '0.875rem',
                    color: '#667eea',
                    background: 'rgba(102, 126, 234, 0.1)',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '0.5rem',
                    fontWeight: '500'
                  }}>
                    {languages.find(l => l.code === activeLanguage)?.flag} {languages.find(l => l.code === activeLanguage)?.name}
                  </span>
                )}
              </label>
              <textarea
                value={currentQuestion.content[activeLanguage]?.question || ''}
                onChange={(e) => setCurrentQuestion({
                  ...currentQuestion,
                  content: {
                    ...currentQuestion.content,
                    [activeLanguage]: {
                      ...currentQuestion.content[activeLanguage],
                      question: e.target.value
                    }
                  }
                })}
                placeholder="Enter your question here..."
                rows={3}
                style={{
                  width: '100%',
                  padding: '1rem 1.25rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '1rem',
                  fontSize: '1rem',
                  background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
                  transition: 'all 0.3s ease',
                  outline: 'none',
                  resize: 'vertical',
                  fontFamily: 'inherit'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#667eea';
                  e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e5e7eb';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>


            {/* Options for Choice Questions */}
            {(currentQuestion.type === 'single_choice' || currentQuestion.type === 'multi_choice') && (
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  Options {quiz.languages.length > 1 && `(${languages.find(l => l.code === activeLanguage)?.name})`}
                  <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>
                    (Click checkbox/radio to mark correct answer)
                  </span>
                </label>
                {(currentQuestion.content[activeLanguage]?.options || []).map((option: string, index: number) => (
                  <div key={index} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                    {/* Correct Answer Selector */}
                    {currentQuestion.type === 'single_choice' ? (
                      <input
                        type="radio"
                        name="correctAnswer"
                        checked={currentQuestion.correctAnswer === option}
                        onChange={() => {
                          setCurrentQuestion({
                            ...currentQuestion,
                            correctAnswer: option
                          });
                        }}
                        style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                        title="Mark as correct answer"
                      />
                    ) : (
                      <input
                        type="checkbox"
                        checked={Array.isArray(currentQuestion.correctAnswer) && currentQuestion.correctAnswer.includes(option)}
                        onChange={(e) => {
                          const currentAnswers = Array.isArray(currentQuestion.correctAnswer) ? currentQuestion.correctAnswer : [];
                          const newAnswers = e.target.checked
                            ? [...currentAnswers, option]
                            : currentAnswers.filter(a => a !== option);
                          setCurrentQuestion({
                            ...currentQuestion,
                            correctAnswer: newAnswers
                          });
                        }}
                        style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                        title="Mark as correct answer"
                      />
                    )}
                    
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => {
                        const newOptions = [...(currentQuestion.content[activeLanguage]?.options || [])];
                        const oldOption = newOptions[index];
                        newOptions[index] = e.target.value;
                        
                        // Update correctAnswer if this option was marked correct
                        let newCorrectAnswer = currentQuestion.correctAnswer;
                        if (currentQuestion.type === 'single_choice' && currentQuestion.correctAnswer === oldOption) {
                          newCorrectAnswer = e.target.value;
                        } else if (currentQuestion.type === 'multi_choice' && Array.isArray(currentQuestion.correctAnswer)) {
                          newCorrectAnswer = currentQuestion.correctAnswer.map(a => a === oldOption ? e.target.value : a);
                        }
                        
                        setCurrentQuestion({
                          ...currentQuestion,
                          correctAnswer: newCorrectAnswer,
                          content: {
                            ...currentQuestion.content,
                            [activeLanguage]: {
                              ...currentQuestion.content[activeLanguage],
                              options: newOptions
                            }
                          }
                        });
                      }}
                      placeholder={`Option ${index + 1}`}
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '0.375rem',
                        fontSize: '0.875rem'
                      }}
                    />
                    <button
                      onClick={() => handleRemoveOption(activeLanguage, index)}
                      style={{
                        padding: '0.5rem',
                        background: '#fee2e2',
                        border: '1px solid #fecaca',
                        borderRadius: '0.375rem',
                        cursor: 'pointer'
                      }}
                    >
                      <Trash2 size={16} color="#dc2626" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => handleAddOption(activeLanguage)}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#f3f4f6',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.375rem',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <Plus size={16} />
                  Add Option
                </button>
              </div>
            )}

            {/* Expected Answer for Text Questions */}
            {currentQuestion.type === 'text' && (
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                  Expected Answer / Model Answer
                  <span style={{ marginLeft: '0.5rem', fontSize: '0.75rem', color: '#6b7280', fontWeight: 'normal' }}>
                    (Optional - for reference or grading)
                  </span>
                </label>
                <textarea
                  value={currentQuestion.correctAnswer as string || ''}
                  onChange={(e) => setCurrentQuestion({
                    ...currentQuestion,
                    correctAnswer: e.target.value
                  })}
                  placeholder="Enter the expected answer or leave blank for open-ended questions..."
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '2px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    background: '#fef3c7',
                    outline: 'none',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                />
                <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.5rem', marginBottom: 0 }}>
                  💡 This will be shown as "Expected Answer" when students view the quiz results.
                </p>
              </div>
            )}

            {/* Emoji Options */}
            {currentQuestion.type === 'emoji' && (
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>
                  Emoji Options {quiz.languages.length > 1 && `(${languages.find(l => l.code === activeLanguage)?.name})`}
                </label>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {['😊', '😐', '😢', '😡', '😍', '🤔', '👍', '👎'].map((emoji, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        const currentEmojis = currentQuestion.content[activeLanguage]?.emojis || [];
                        const newEmojis = currentEmojis.includes(emoji)
                          ? currentEmojis.filter(e => e !== emoji)
                          : [...currentEmojis, emoji];
                        setCurrentQuestion({
                          ...currentQuestion,
                          content: {
                            ...currentQuestion.content,
                            [activeLanguage]: {
                              ...currentQuestion.content[activeLanguage],
                              emojis: newEmojis
                            }
                          }
                        });
                      }}
                      style={{
                        fontSize: '1.5rem',
                        padding: '0.5rem',
                        background: (currentQuestion.content[activeLanguage]?.emojis || []).includes(emoji) ? '#e0e7ff' : '#f9fafb',
                        border: `1px solid ${(currentQuestion.content[activeLanguage]?.emojis || []).includes(emoji) ? '#c7d2fe' : '#e5e7eb'}`,
                        borderRadius: '0.375rem',
                        cursor: 'pointer'
                      }}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Form Actions */}
            <div style={{ 
              display: 'flex', 
              gap: '1rem', 
              justifyContent: 'flex-end',
              paddingTop: '2rem',
              borderTop: '1px solid #e5e7eb',
              marginTop: '2rem'
            }}>
              <button
                onClick={() => setShowQuestionForm(false)}
                style={{
                  padding: '1rem 2rem',
                  background: 'linear-gradient(145deg, #f8fafc 0%, #e2e8f0 100%)',
                  border: '2px solid #e5e7eb',
                  borderRadius: '1rem',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '500',
                  color: '#64748b',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(145deg, #e2e8f0 0%, #cbd5e1 100%)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(145deg, #f8fafc 0%, #e2e8f0 100%)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveQuestion}
                style={{
                  padding: '1rem 2rem',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '1rem',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '600',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, #5a67d8 0%, #667eea 100%)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.5)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
                }}
              >
                <Save size={18} />
                {editingQuestionIndex !== null ? 'Update Question' : 'Add Question'}
              </button>
            </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractiveQuizzes;