import React, { useState, useRef, useEffect } from 'react';
import {
  Save, Eye, ArrowLeft, GripVertical, Lock, Unlock, 
  Clock, Users, BookOpen, BarChart, Plus,
  Trash2, ChevronDown, CheckCircle,
  Upload, Info,
  Link2, Unlink, HelpCircle, Globe, X
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import RichTextEditor from '../common/RichTextEditor';
import courseService from '../../services/courseService';

interface Episode {
  id: string;
  title: string;
  description: string;
  duration: string;
  order: number;
  isLocked: boolean;
  isCompleted: boolean;
  thumbnail: string;
  videoUrl?: string;
  hasSequentialDependency: boolean;
  uploadedFileName?: string;
}

interface CourseData {
  id: string;
  title: string;
  description: string;
  totalDuration: string;
  totalEpisodes: number;
  completionRate: number;
  enrolledStudents: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  category: string;
  languages: string[];
  episodes: Episode[];
}

const CourseEdit: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);
  const languageDropdownRef = useRef<HTMLDivElement>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [draggedEpisode, setDraggedEpisode] = useState<string | null>(null);
  const [expandedEpisodes, setExpandedEpisodes] = useState<Set<string>>(new Set());
  const [isSaving, setIsSaving] = useState(false);

  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false);
  
  const availableLanguages = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'es', name: 'Spanish', flag: '🇪🇸' },
    { code: 'fr', name: 'French', flag: '🇫🇷' },
    { code: 'de', name: 'German', flag: '🇩🇪' },
    { code: 'it', name: 'Italian', flag: '🇮🇹' },
    { code: 'pt', name: 'Portuguese', flag: '🇵🇹' },
    { code: 'ru', name: 'Russian', flag: '🇷🇺' },
    { code: 'zh', name: 'Chinese', flag: '🇨🇳' },
    { code: 'ja', name: 'Japanese', flag: '🇯🇵' },
    { code: 'ko', name: 'Korean', flag: '🇰🇷' },
    { code: 'ar', name: 'Arabic', flag: '🇸🇦' },
    { code: 'hi', name: 'Hindi', flag: '🇮🇳' }
  ];

  const [courseData, setCourseData] = useState<CourseData>({
    id: id || '1',
    title: 'Complete Web Development Bootcamp 2024',
    description: 'Learn modern web development from scratch with hands-on projects',
    totalDuration: '42h 30m',
    totalEpisodes: 8,
    completionRate: 78,
    enrolledStudents: 1542,
    difficulty: 'Beginner',
    category: 'Web Development',
    languages: ['en', 'es'],
    episodes: [
      {
        id: '1',
        title: 'Course Introduction & Setup',
        description: 'Welcome to the course! Learn what you\'ll build and set up your development environment.',
        duration: '12:45',
        order: 1,
        isLocked: false,
        isCompleted: true,
        thumbnail: '🎬',
        videoUrl: 'intro-video.mp4',
        hasSequentialDependency: false,
        uploadedFileName: 'intro-video.mp4'
      },
      {
        id: '2',
        title: 'HTML Fundamentals',
        description: 'Master the building blocks of web pages with semantic HTML5.',
        duration: '45:20',
        order: 2,
        isLocked: true,
        isCompleted: false,
        thumbnail: '📄',
        hasSequentialDependency: true
      },
      {
        id: '3',
        title: 'CSS Styling & Layouts',
        description: 'Create beautiful, responsive layouts with modern CSS techniques.',
        duration: '38:15',
        order: 3,
        isLocked: true,
        isCompleted: false,
        thumbnail: '🎨',
        hasSequentialDependency: true
      },
      {
        id: '4',
        title: 'JavaScript Basics',
        description: 'Start your programming journey with JavaScript fundamentals.',
        duration: '52:30',
        order: 4,
        isLocked: true,
        isCompleted: false,
        thumbnail: '⚡',
        hasSequentialDependency: true
      }
    ]
  });

  // Click outside handler for language dropdown
  useEffect(() => {
    console.log({id})
    const handleClickOutside = (event: MouseEvent) => {
      if (languageDropdownRef.current && !languageDropdownRef.current.contains(event.target as Node)) {
        setShowLanguageDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    dragItem.current = index;
    setDraggedEpisode(courseData.episodes[index].id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnter = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    dragOverItem.current = index;
  };

  const handleDragEnd = () => {
    if (dragItem.current !== null && dragOverItem.current !== null) {
      const updatedEpisodes = [...courseData.episodes];
      const draggedItemContent = updatedEpisodes[dragItem.current];
      
      updatedEpisodes.splice(dragItem.current, 1);
      updatedEpisodes.splice(dragOverItem.current, 0, draggedItemContent);
      
      const reorderedEpisodes = updatedEpisodes.map((episode, index) => ({
        ...episode,
        order: index + 1,
        isLocked: index === 0 ? false : episode.isLocked
      }));

      setCourseData({ ...courseData, episodes: reorderedEpisodes });
    }
    
    dragItem.current = null;
    dragOverItem.current = null;
    setDraggedEpisode(null);
  };

  const updateEpisode = (episodeId: string, updates: Partial<Episode>) => {
    setCourseData({
      ...courseData,
      episodes: courseData.episodes.map(ep => 
        ep.id === episodeId ? { ...ep, ...updates } : ep
      )
    });
  };

  const toggleEpisodeExpanded = (episodeId: string) => {
    const newExpanded = new Set(expandedEpisodes);
    if (newExpanded.has(episodeId)) {
      newExpanded.delete(episodeId);
    } else {
      newExpanded.add(episodeId);
    }
    setExpandedEpisodes(newExpanded);
  };

  const addNewEpisode = () => {
    const newEpisode: Episode = {
      id: Date.now().toString(),
      title: 'New Episode',
      description: 'Add episode description here...',
      duration: '0:00',
      order: courseData.episodes.length + 1,
      isLocked: true,
      isCompleted: false,
      thumbnail: '📹',
      hasSequentialDependency: true
    };

    setCourseData({
      ...courseData,
      episodes: [...courseData.episodes, newEpisode],
      totalEpisodes: courseData.totalEpisodes + 1
    });
    
    setExpandedEpisodes(new Set([...expandedEpisodes, newEpisode.id]));
  };

  const deleteEpisode = (episodeId: string) => {
    const updatedEpisodes = courseData.episodes
      .filter(ep => ep.id !== episodeId)
      .map((episode, index) => ({ 
        ...episode, 
        order: index + 1,
        isLocked: index === 0 ? false : episode.isLocked
      }));

    setCourseData({
      ...courseData,
      episodes: updatedEpisodes,
      totalEpisodes: updatedEpisodes.length
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    // Simulate save operation
    setTimeout(() => {
      setIsSaving(false);
      console.log('Course saved:', courseData);
    }, 1500);
  };

  const handleFileUpload = (episodeId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      updateEpisode(episodeId, { 
        uploadedFileName: file.name,
        videoUrl: URL.createObjectURL(file)
      });
    }
  };


  useEffect(()=>{
     courseService.getCourseById(id as string).then((data)=>{
       console.log({data},"getCourseById")
     })
  },[id])

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#f8fafc',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        background: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '1rem 2rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 10,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={() => navigate('/course')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              background: 'transparent',
              border: '1px solid #e5e7eb',
              color: '#6b7280',
              cursor: 'pointer',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => { 
              e.currentTarget.style.background = '#f9fafb';
              e.currentTarget.style.borderColor = '#d1d5db';
            }}
            onMouseOut={(e) => { 
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.borderColor = '#e5e7eb';
            }}
          >
            <ArrowLeft size={16} />
            Back
          </button>
          
          <div>
            <h1 style={{ 
              fontSize: '1.5rem', 
              fontWeight: '600',
              color: '#111827',
              margin: 0
            }}>
              Edit Course
            </h1>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {/* Preview Toggle */}
          <button
            onClick={() => setIsPreviewMode(!isPreviewMode)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              background: isPreviewMode ? '#eff6ff' : 'transparent',
              border: `1px solid ${isPreviewMode ? '#3b82f6' : '#e5e7eb'}`,
              color: isPreviewMode ? '#3b82f6' : '#6b7280',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <Eye size={16} />
            Preview Mode
          </button>

          {/* Save Button */}
          <button 
            onClick={handleSave}
            disabled={isSaving}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.625rem 1.25rem',
              background: isSaving ? '#9ca3af' : '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              fontWeight: '500',
              cursor: isSaving ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
            }}
            onMouseOver={(e) => { 
              if (!isSaving) {
                e.currentTarget.style.background = '#2563eb';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
              }
            }}
            onMouseOut={(e) => { 
              if (!isSaving) {
                e.currentTarget.style.background = '#3b82f6';
                e.currentTarget.style.boxShadow = '0 1px 2px rgba(0, 0, 0, 0.05)';
              }
            }}
          >
            <Save size={16} />
            {isSaving ? 'Saving...' : 'Save Course'}
          </button>
        </div>
      </div>

      <div style={{ 
        padding: '2rem',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        {/* Course Info */}
        <div style={{
          background: 'white',
          borderRadius: '0.75rem',
          padding: '1.5rem',
          marginBottom: '1.5rem',
          border: '1px solid #e5e7eb',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
        }}>
          <div style={{ marginBottom: '1rem' }}>
            <input
              type="text"
              value={courseData.title}
              onChange={(e) => setCourseData({ ...courseData, title: e.target.value })}
              style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                color: '#111827',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                width: '100%',
                padding: '0.25rem 0'
              }}
              placeholder="Course Title"
            />
          </div>
          <div style={{ marginTop: '0.5rem', textAlign: 'left' }}>
            <RichTextEditor
              value={courseData.description}
              onChange={(value) => setCourseData({ ...courseData, description: value })}
              placeholder="Enter course description..."
              minHeight="120px"
            />
          </div>
          
          {/* Language Multi-Select */}
          <div ref={languageDropdownRef} style={{ marginTop: '1rem', position: 'relative' }}>
            <label style={{
              display: 'block',
              fontSize: '0.8125rem',
              fontWeight: '500',
              color: '#374151',
              marginBottom: '0.5rem'
            }}>
              Available Languages
            </label>
            <div 
              onClick={() => setShowLanguageDropdown(!showLanguageDropdown)}
              style={{
                padding: '0.75rem',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
                background: 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                minHeight: '42px',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ 
                display: 'flex', 
                gap: '0.5rem', 
                flexWrap: 'wrap',
                flex: 1
              }}>
                {courseData.languages.length > 0 ? (
                  courseData.languages.map(langCode => {
                    const lang = availableLanguages.find(l => l.code === langCode);
                    return lang ? (
                      <span
                        key={langCode}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          padding: '0.25rem 0.5rem',
                          background: '#eff6ff',
                          borderRadius: '0.375rem',
                          fontSize: '0.8125rem',
                          color: '#3b82f6',
                          border: '1px solid #dbeafe'
                        }}
                      >
                        <span>{lang.flag}</span>
                        <span>{lang.name}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setCourseData({
                              ...courseData,
                              languages: courseData.languages.filter(l => l !== langCode)
                            });
                          }}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#3b82f6',
                            cursor: 'pointer',
                            padding: '0',
                            marginLeft: '0.25rem',
                            display: 'flex',
                            alignItems: 'center'
                          }}
                        >
                          <X size={14} />
                        </button>
                      </span>
                    ) : null;
                  })
                ) : (
                  <span style={{ color: '#9ca3af', fontSize: '0.875rem' }}>
                    Select languages...
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Globe size={16} color="#6b7280" />
                <ChevronDown 
                  size={16} 
                  color="#6b7280"
                  style={{
                    transform: showLanguageDropdown ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.2s ease'
                  }}
                />
              </div>
            </div>

            {/* Dropdown */}
            {showLanguageDropdown && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                marginTop: '0.25rem',
                background: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                zIndex: 10,
                maxHeight: '300px',
                overflowY: 'auto'
              }}>
                {availableLanguages.map(lang => {
                  const isSelected = courseData.languages.includes(lang.code);
                  return (
                    <div
                      key={lang.code}
                      onClick={() => {
                        if (isSelected) {
                          setCourseData({
                            ...courseData,
                            languages: courseData.languages.filter(l => l !== lang.code)
                          });
                        } else {
                          setCourseData({
                            ...courseData,
                            languages: [...courseData.languages, lang.code]
                          });
                        }
                      }}
                      style={{
                        padding: '0.75rem 1rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        cursor: 'pointer',
                        transition: 'background 0.2s ease',
                        borderBottom: '1px solid #f3f4f6'
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.background = '#f9fafb';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.background = 'white';
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        style={{
                          width: '16px',
                          height: '16px',
                          cursor: 'pointer'
                        }}
                      />
                      <span style={{ fontSize: '1.25rem' }}>{lang.flag}</span>
                      <span style={{ 
                        fontSize: '0.875rem', 
                        color: '#374151',
                        flex: 1 
                      }}>
                        {lang.name}
                      </span>
                      {isSelected && (
                        <CheckCircle size={16} color="#3b82f6" />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          
          {/* Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
            gap: '1rem',
            marginTop: '1.5rem'
          }}>
            <div style={{
              background: '#f9fafb',
              borderRadius: '0.5rem',
              padding: '0.75rem',
              textAlign: 'center'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '0.25rem',
                color: '#3b82f6'
              }}>
                <BookOpen size={16} />
              </div>
              <div style={{
                fontSize: '1rem',
                fontWeight: '600',
                color: '#111827'
              }}>
                {courseData.totalEpisodes}
              </div>
              <div style={{
                fontSize: '0.75rem',
                color: '#6b7280'
              }}>
                Episodes
              </div>
            </div>

            <div style={{
              background: '#f9fafb',
              borderRadius: '0.5rem',
              padding: '0.75rem',
              textAlign: 'center'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '0.25rem',
                color: '#10b981'
              }}>
                <Clock size={16} />
              </div>
              <div style={{
                fontSize: '1rem',
                fontWeight: '600',
                color: '#111827'
              }}>
                {courseData.totalDuration}
              </div>
              <div style={{
                fontSize: '0.75rem',
                color: '#6b7280'
              }}>
                Duration
              </div>
            </div>

            <div style={{
              background: '#f9fafb',
              borderRadius: '0.5rem',
              padding: '0.75rem',
              textAlign: 'center'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '0.25rem',
                color: '#f59e0b'
              }}>
                <Users size={16} />
              </div>
              <div style={{
                fontSize: '1rem',
                fontWeight: '600',
                color: '#111827'
              }}>
                {courseData.enrolledStudents.toLocaleString()}
              </div>
              <div style={{
                fontSize: '0.75rem',
                color: '#6b7280'
              }}>
                Students
              </div>
            </div>

            <div style={{
              background: '#f9fafb',
              borderRadius: '0.5rem',
              padding: '0.75rem',
              textAlign: 'center'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '0.25rem',
                color: '#8b5cf6'
              }}>
                <BarChart size={16} />
              </div>
              <div style={{
                fontSize: '1rem',
                fontWeight: '600',
                color: '#111827'
              }}>
                {courseData.completionRate}%
              </div>
              <div style={{
                fontSize: '0.75rem',
                color: '#6b7280'
              }}>
                Completion
              </div>
            </div>
          </div>
        </div>

        {/* Episodes Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.5rem'
        }}>
          <div>
            <h2 style={{
              fontSize: '1.125rem',
              fontWeight: '600',
              color: '#111827',
              margin: 0,
              marginBottom: '0.25rem'
            }}>
              Course Episodes
            </h2>
            <p style={{
              color: '#6b7280',
              fontSize: '0.875rem',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <Info size={14} />
              Drag to reorder • First episode is always unlocked
            </p>
          </div>

          <button
            onClick={addNewEpisode}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 1rem',
              background: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => { 
              e.currentTarget.style.background = '#059669';
            }}
            onMouseOut={(e) => { 
              e.currentTarget.style.background = '#10b981';
            }}
          >
            <Plus size={16} />
            Add Episode
          </button>
        </div>

        {/* Episodes List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {courseData.episodes.map((episode, index) => (
            <div
              key={episode.id}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragEnter={(e) => handleDragEnter(e, index)}
              onDragEnd={handleDragEnd}
              onDragOver={(e) => e.preventDefault()}
              style={{
                background: 'white',
                border: `1px solid ${draggedEpisode === episode.id ? '#3b82f6' : '#e5e7eb'}`,
                borderRadius: '0.75rem',
                cursor: 'grab',
                transition: 'all 0.2s ease',
                transform: draggedEpisode === episode.id ? 'scale(1.01)' : 'scale(1)',
                boxShadow: draggedEpisode === episode.id 
                  ? '0 4px 12px rgba(59, 130, 246, 0.15)' 
                  : '0 1px 3px rgba(0, 0, 0, 0.05)',
                opacity: draggedEpisode === episode.id ? 0.9 : 1
              }}
            >
              <div style={{
                padding: '1.25rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                {/* Drag Handle */}
                <div style={{
                  color: '#d1d5db',
                  cursor: 'grab',
                  padding: '0.25rem'
                }}>
                  <GripVertical size={20} />
                </div>

                {/* Episode Number & Lock Status */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    background: index === 0 ? '#dcfce7' : '#f3f4f6',
                    borderRadius: '0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1rem',
                    fontWeight: '600',
                    color: index === 0 ? '#16a34a' : '#6b7280',
                    position: 'relative'
                  }}>
                    {index === 0 ? (
                      <Unlock size={20} />
                    ) : (
                      episode.isLocked ? <Lock size={20} /> : <Unlock size={20} />
                    )}
                  </div>
                  {index > 0 && episode.hasSequentialDependency && (
                    <div style={{
                      fontSize: '0.625rem',
                      color: '#9ca3af',
                      textAlign: 'center',
                      whiteSpace: 'nowrap'
                    }}>
                      Sequential
                    </div>
                  )}
                </div>

                {/* Episode Info */}
                <div style={{ flex: 1 }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    marginBottom: '0.5rem'
                  }}>
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: '500',
                      color: '#6b7280',
                      background: '#f3f4f6',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '0.25rem'
                    }}>
                      Episode {episode.order}
                    </span>
                    <input
                      type="text"
                      value={episode.title}
                      onChange={(e) => updateEpisode(episode.id, { title: e.target.value })}
                      style={{
                        flex: 1,
                        fontSize: '1rem',
                        fontWeight: '500',
                        color: '#111827',
                        background: 'transparent',
                        border: 'none',
                        outline: 'none'
                      }}
                      placeholder="Episode Title"
                    />
                  </div>
                  
                  {index === 0 ? (
                    <div style={{
                      fontSize: '0.8125rem',
                      color: '#16a34a',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      <CheckCircle size={14} />
                      Always unlocked - This is the first episode
                    </div>
                  ) : (
                    <div style={{
                      fontSize: '0.8125rem',
                      color: episode.hasSequentialDependency ? '#6b7280' : '#3b82f6',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      {episode.hasSequentialDependency ? (
                        <>
                          <Link2 size={14} />
                          Unlocks after watching previous episode
                        </>
                      ) : (
                        <>
                          <Unlink size={14} />
                          No dependency - Always accessible
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {/* Sequential Dependency Toggle */}
                  {index > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <label style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        cursor: 'pointer',
                        fontSize: '0.8125rem',
                        color: '#6b7280'
                      }}>
                        <input
                          type="checkbox"
                          checked={episode.hasSequentialDependency}
                          onChange={(e) => updateEpisode(episode.id, { 
                            hasSequentialDependency: e.target.checked,
                            isLocked: e.target.checked 
                          })}
                          style={{
                            width: '16px',
                            height: '16px',
                            cursor: 'pointer'
                          }}
                        />
                        Sequential unlock
                      </label>
                      <div
                        style={{
                          position: 'relative',
                          display: 'inline-flex',
                          alignItems: 'center',
                          cursor: 'help'
                        }}
                      >
                        <HelpCircle size={14} color="#9ca3af" />
                        <div style={{
                          position: 'absolute',
                          bottom: '100%',
                          right: 0,
                          marginBottom: '0.5rem',
                          padding: '0.5rem',
                          background: '#1f2937',
                          color: 'white',
                          fontSize: '0.75rem',
                          borderRadius: '0.375rem',
                          whiteSpace: 'nowrap',
                          opacity: 0,
                          pointerEvents: 'none',
                          transition: 'opacity 0.2s ease',
                          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.opacity = '1'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.opacity = '0'; }}
                        >
                          When enabled, students must complete<br />
                          the previous episode to unlock this one
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Expand/Collapse */}
                  <button
                    onClick={() => toggleEpisodeExpanded(episode.id)}
                    style={{
                      padding: '0.5rem',
                      background: expandedEpisodes.has(episode.id) ? '#eff6ff' : '#f9fafb',
                      border: 'none',
                      borderRadius: '0.375rem',
                      color: expandedEpisodes.has(episode.id) ? '#3b82f6' : '#6b7280',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <ChevronDown 
                      size={16} 
                      style={{
                        transform: expandedEpisodes.has(episode.id) ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease'
                      }}
                    />
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => deleteEpisode(episode.id)}
                    style={{
                      padding: '0.5rem',
                      background: '#fef2f2',
                      border: 'none',
                      borderRadius: '0.375rem',
                      color: '#ef4444',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseOver={(e) => { 
                      e.currentTarget.style.background = '#fee2e2';
                    }}
                    onMouseOut={(e) => { 
                      e.currentTarget.style.background = '#fef2f2';
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Expanded Content */}
              {expandedEpisodes.has(episode.id) && (
                <div style={{
                  padding: '0 1.25rem 1.25rem 1.25rem',
                  borderTop: '1px solid #f3f4f6'
                }}>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '1rem',
                    marginTop: '1rem'
                  }}>
                    {/* Description */}
                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '0.8125rem',
                        fontWeight: '500',
                        color: '#374151',
                        marginBottom: '0.5rem'
                      }}>
                        Description
                      </label>
                      <textarea
                        value={episode.description}
                        onChange={(e) => updateEpisode(episode.id, { description: e.target.value })}
                        style={{
                          width: '100%',
                          minHeight: '80px',
                          padding: '0.5rem',
                          border: '1px solid #e5e7eb',
                          borderRadius: '0.375rem',
                          fontSize: '0.875rem',
                          outline: 'none',
                          resize: 'vertical',
                          fontFamily: 'inherit'
                        }}
                        placeholder="What will students learn in this episode?"
                      />
                    </div>

                    {/* Video Upload */}
                    <div>
                      <label style={{
                        display: 'block',
                        fontSize: '0.8125rem',
                        fontWeight: '500',
                        color: '#374151',
                        marginBottom: '0.5rem'
                      }}>
                        Video File
                      </label>
                      <div style={{
                        border: '2px dashed #e5e7eb',
                        borderRadius: '0.375rem',
                        padding: '1rem',
                        textAlign: 'center',
                        position: 'relative',
                        background: '#fafafa'
                      }}>
                        <input
                          type="file"
                          accept="video/*"
                          onChange={(e) => handleFileUpload(episode.id, e)}
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            opacity: 0,
                            cursor: 'pointer'
                          }}
                        />
                        <Upload size={20} color="#9ca3af" style={{ margin: '0 auto 0.5rem' }} />
                        <div style={{
                          fontSize: '0.8125rem',
                          color: '#6b7280'
                        }}>
                          {episode.uploadedFileName || 'Click to upload video'}
                        </div>
                        {episode.uploadedFileName && (
                          <div style={{
                            fontSize: '0.75rem',
                            color: '#10b981',
                            marginTop: '0.25rem'
                          }}>
                            ✓ File uploaded
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Duration */}
                  <div style={{
                    marginTop: '1rem',
                    display: 'flex',
                    gap: '1rem',
                    alignItems: 'flex-end'
                  }}>
                    <div style={{ flex: 1 }}>
                      <label style={{
                        display: 'block',
                        fontSize: '0.8125rem',
                        fontWeight: '500',
                        color: '#374151',
                        marginBottom: '0.5rem'
                      }}>
                        Duration
                      </label>
                      <input
                        type="text"
                        value={episode.duration}
                        onChange={(e) => updateEpisode(episode.id, { duration: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '0.5rem',
                          border: '1px solid #e5e7eb',
                          borderRadius: '0.375rem',
                          fontSize: '0.875rem',
                          outline: 'none'
                        }}
                        placeholder="e.g., 15:30"
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      <label style={{
                        display: 'block',
                        fontSize: '0.8125rem',
                        fontWeight: '500',
                        color: '#374151',
                        marginBottom: '0.5rem'
                      }}>
                        Thumbnail
                      </label>
                      <input
                        type="text"
                        value={episode.thumbnail}
                        onChange={(e) => updateEpisode(episode.id, { thumbnail: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '0.5rem',
                          border: '1px solid #e5e7eb',
                          borderRadius: '0.375rem',
                          fontSize: '0.875rem',
                          outline: 'none'
                        }}
                        placeholder="Emoji or URL"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Help Text */}
        <div style={{
          marginTop: '2rem',
          padding: '1rem',
          background: '#eff6ff',
          borderRadius: '0.5rem',
          border: '1px solid #dbeafe'
        }}>
          <div style={{
            display: 'flex',
            gap: '0.75rem',
            alignItems: 'flex-start'
          }}>
            <Info size={16} color="#3b82f6" style={{ marginTop: '0.125rem' }} />
            <div style={{ fontSize: '0.875rem', color: '#1e40af' }}>
              <strong>Episode Dependencies:</strong> Enable "Sequential unlock" to require students to complete episodes in order. 
              The first episode is always accessible. Disabled dependencies allow students to access episodes in any order.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseEdit;