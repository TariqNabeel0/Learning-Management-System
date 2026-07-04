import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, Search, Edit, Trash2, Eye, 
  BookOpen, Users, Clock, Star, TrendingUp, 
  Video, CheckCircle, Play, Grid3X3, List,
  Tag
} from 'lucide-react';
import courseService, { Course as CourseType, CourseFilter } from '../../services/courseService';

const Course: React.FC = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<CourseType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCourses, setTotalCourses] = useState(0);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewType, setViewType] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    fetchCourses();
  }, [currentPage, filterLevel, filterStatus, searchTerm]);

  const fetchCourses = async () => {
    try {
      setIsLoading(true);
      const filter: CourseFilter = {
        page: currentPage,
        page_size: 9,
        status: filterStatus !== 'all' ? filterStatus : undefined,
        level: filterLevel !== 'all' ? filterLevel : undefined,
        search: searchTerm || undefined
      };

      const response = await courseService.getCourses(filter);
      if (response && response.data) {
        setCourses(response.data);
        setTotalCourses(response.total || 0);
        setTotalPages(response.total_pages || 1);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
      // Show actual error instead of fallback data
      setCourses([]);
      // You can add an error state here to show a user-friendly message
      alert(`Failed to load courses: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(false);
    }
  };


  // No need for client-side filtering since we're using backend filtering
  const filteredCourses = courses;

  const stats = {
    totalCourses: totalCourses || (courses ? courses.length : 0),
    publishedCourses: courses ? courses.filter(c => c.status === 'published').length : 0,
    totalStudents: courses ? courses.reduce((sum, c) => sum + (c.students || 0), 0) : 0,
    averageRating: courses && courses.length > 0 ? (courses.reduce((sum, c) => sum + (c.rating || 0), 0) / courses.length).toFixed(1) : '0.0'
  };

  if (isLoading) {
    return (
      <div style={{ 
        padding: '2rem', 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '400px' 
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '40px',
            height: '40px',
            border: '3px solid #f3f4f6',
            borderTop: '3px solid #667eea',
            borderRadius: '50%',
            margin: '0 auto 1rem',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p style={{ color: '#6b7280' }}>Loading courses...</p>
        </div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem' }}>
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
          Course Management
        </h1>
        <p style={{ color: '#6b7280' }}>Create and manage your online courses</p>
      </div>

      {/* Stats Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          padding: '1.5rem',
          borderRadius: '1rem',
          color: 'white',
          boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{ fontSize: '0.875rem', opacity: 0.9 }}>Total Courses</p>
              <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.totalCourses}</p>
            </div>
            <BookOpen size={40} style={{ opacity: 0.8 }} />
          </div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          padding: '1.5rem',
          borderRadius: '1rem',
          color: 'white',
          boxShadow: '0 10px 30px rgba(16, 185, 129, 0.3)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{ fontSize: '0.875rem', opacity: 0.9 }}>Published</p>
              <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.publishedCourses}</p>
            </div>
            <CheckCircle size={40} style={{ opacity: 0.8 }} />
          </div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
          padding: '1.5rem',
          borderRadius: '1rem',
          color: 'white',
          boxShadow: '0 10px 30px rgba(245, 158, 11, 0.3)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{ fontSize: '0.875rem', opacity: 0.9 }}>Total Students</p>
              <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.totalStudents.toLocaleString()}</p>
            </div>
            <Users size={40} style={{ opacity: 0.8 }} />
          </div>
        </div>

        <div style={{
          background: 'linear-gradient(135deg, #ec4899 0%, #be185d 100%)',
          padding: '1.5rem',
          borderRadius: '1rem',
          color: 'white',
          boxShadow: '0 10px 30px rgba(236, 72, 153, 0.3)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{ fontSize: '0.875rem', opacity: 0.9 }}>Average Rating</p>
              <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>⭐ {stats.averageRating}</p>
            </div>
            <Star size={40} style={{ opacity: 0.8 }} />
          </div>
        </div>
      </div>

      {/* Actions Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flex: 1 }}>
          {/* Search */}
          <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
            <Search size={20} style={{ 
              position: 'absolute', 
              left: '12px', 
              top: '50%', 
              transform: 'translateY(-50%)',
              color: '#6b7280' 
            }} />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem 0.75rem 2.5rem',
                borderRadius: '0.75rem',
                border: '2px solid #e5e7eb',
                fontSize: '0.875rem',
                outline: 'none',
                transition: 'all 0.3s ease'
              }}
            />
          </div>

          {/* Filters */}
          <select
            value={filterLevel}
            onChange={(e) => setFilterLevel(e.target.value)}
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '0.75rem',
              border: '2px solid #e5e7eb',
              fontSize: '0.875rem',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="all">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{
              padding: '0.75rem 1rem',
              borderRadius: '0.75rem',
              border: '2px solid #e5e7eb',
              fontSize: '0.875rem',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>

          {/* View Toggle */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setViewType('grid')}
              style={{
                padding: '0.5rem',
                borderRadius: '0.5rem',
                border: 'none',
                background: viewType === 'grid' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#f3f4f6',
                color: viewType === 'grid' ? 'white' : '#6b7280',
                cursor: 'pointer'
              }}
            >
              <Grid3X3 size={20} />
            </button>
            <button
              onClick={() => setViewType('list')}
              style={{
                padding: '0.5rem',
                borderRadius: '0.5rem',
                border: 'none',
                background: viewType === 'list' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#f3f4f6',
                color: viewType === 'list' ? 'white' : '#6b7280',
                cursor: 'pointer'
              }}
            >
              <List size={20} />
            </button>
          </div>
        </div>

        <button
          onClick={() => navigate('/course/create')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.5rem',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            border: 'none',
            borderRadius: '0.75rem',
            fontSize: '0.875rem',
            fontWeight: '500',
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
            transition: 'all 0.3s ease'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.4)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.3)';
          }}
        >
          <Plus size={20} />
          Create Course
        </button>
      </div>

      {/* Courses Grid/List */}
      {viewType === 'grid' ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
          gap: '1.5rem'
        }}>
          {filteredCourses && filteredCourses.map((course) => (
            <div
              key={course.id}
              style={{
                background: 'white',
                borderRadius: '1rem',
                overflow: 'hidden',
                boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
                transition: 'all 0.3s ease',
                cursor: 'pointer'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-5px)';
                e.currentTarget.style.boxShadow = '0 15px 40px rgba(0, 0, 0, 0.15)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.1)';
              }}
            >
              {/* Thumbnail */}
              <div style={{
                height: '200px',
                background: `linear-gradient(135deg, ${course.categoryColor}22 0%, ${course.categoryColor}44 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <span style={{ fontSize: '4rem' }}>{course.thumbnailUrl || '📚'}</span>
                
                {/* Featured Badge */}
                {course.featured && (
                  <div style={{
                    position: 'absolute',
                    top: '1rem',
                    right: '1rem',
                    background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                    color: 'white',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '2rem',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem'
                  }}>
                    <TrendingUp size={12} />
                    Featured
                  </div>
                )}

                {/* Price */}
                <div style={{
                  position: 'absolute',
                  bottom: '1rem',
                  left: '1rem',
                  background: 'rgba(0, 0, 0, 0.8)',
                  color: 'white',
                  padding: '0.5rem 1rem',
                  borderRadius: '0.5rem',
                  backdropFilter: 'blur(10px)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                    <span style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>${course.price}</span>
                    <span style={{ 
                      fontSize: '0.875rem', 
                      textDecoration: 'line-through',
                      opacity: 0.7
                    }}>${course.originalPrice}</span>
                  </div>
                </div>

                {/* Play button overlay */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'rgba(0, 0, 0, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: 0,
                  transition: 'opacity 0.3s ease'
                }}
                onMouseOver={(e) => { e.currentTarget.style.opacity = '1'; }}
                onMouseOut={(e) => { e.currentTarget.style.opacity = '0'; }}
                >
                  <div style={{
                    background: 'white',
                    borderRadius: '50%',
                    width: '60px',
                    height: '60px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)'
                  }}>
                    <Play size={24} style={{ marginLeft: '4px' }} fill="#667eea" color="#667eea" />
                  </div>
                </div>
              </div>

              {/* Content */}
              <div style={{ padding: '1.5rem' }}>
                {/* Category & Level */}
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.5rem',
                  marginBottom: '0.75rem'
                }}>
                  <span style={{
                    background: `${course.categoryColor}20`,
                    color: course.categoryColor,
                    padding: '0.25rem 0.75rem',
                    borderRadius: '0.5rem',
                    fontSize: '0.75rem',
                    fontWeight: '600'
                  }}>
                    {course.category}
                  </span>
                  <span style={{
                    background: '#f3f4f6',
                    color: '#6b7280',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '0.5rem',
                    fontSize: '0.75rem',
                    fontWeight: '500'
                  }}>
                    {course.level}
                  </span>
                  {course.status === 'draft' && (
                    <span style={{
                      background: '#fef3c7',
                      color: '#d97706',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '0.5rem',
                      fontSize: '0.75rem',
                      fontWeight: '500'
                    }}>
                      Draft
                    </span>
                  )}
                </div>

                {/* Title */}
                <h3 style={{
                  fontSize: '1.125rem',
                  fontWeight: '600',
                  marginBottom: '0.5rem',
                  color: '#111827',
                  lineHeight: '1.4'
                }}>
                  {course.title}
                </h3>

                {/* Description */}
                <p style={{
                  fontSize: '0.875rem',
                  color: '#6b7280',
                  marginBottom: '1rem',
                  lineHeight: '1.5',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  {course.description}
                </p>

                {/* Instructor */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginBottom: '1rem',
                  paddingBottom: '1rem',
                  borderBottom: '1px solid #f3f4f6'
                }}>
                  <span style={{ fontSize: '1.5rem' }}>{course.instructorAvatar}</span>
                  <div>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>Instructor</p>
                    <p style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>
                      {course.instructor}
                    </p>
                  </div>
                </div>

                {/* Stats */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '0.75rem',
                  marginBottom: '1rem'
                }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
                      <Clock size={14} color="#6b7280" />
                      <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#111827' }}>
                        {course.duration}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>Duration</p>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
                      <Video size={14} color="#6b7280" />
                      <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#111827' }}>
                        {course.lessons}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>Lessons</p>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
                      <Users size={14} color="#6b7280" />
                      <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#111827' }}>
                        {(course.students || 0).toLocaleString()}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>Students</p>
                  </div>
                </div>

                {/* Rating */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', gap: '0.125rem' }}>
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          size={16} 
                          fill={i < Math.floor(course.rating || 0) ? '#f59e0b' : '#e5e7eb'}
                          color={i < Math.floor(course.rating || 0) ? '#f59e0b' : '#e5e7eb'}
                        />
                      ))}
                    </div>
                    <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>{course.rating}</span>
                    <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                      ({(course.reviews || 0).toLocaleString()} reviews)
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    marginBottom: '0.5rem'
                  }}>
                    <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Completion Rate</span>
                    <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#111827' }}>
                      {course.completionRate}%
                    </span>
                  </div>
                  <div style={{
                    height: '6px',
                    background: '#f3f4f6',
                    borderRadius: '3px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${course.completionRate}%`,
                      background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                      transition: 'width 0.5s ease'
                    }} />
                  </div>
                </div>

                {/* Tags */}
                <div style={{ 
                  display: 'flex', 
                  flexWrap: 'wrap', 
                  gap: '0.5rem',
                  marginBottom: '1rem'
                }}>
                  {course.tags.map((tag, index) => (
                    <span
                      key={index}
                      style={{
                        background: '#f3f4f6',
                        color: '#6b7280',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '0.375rem',
                        fontSize: '0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}
                    >
                      <Tag size={10} />
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Episodes Preview */}
                {/* Commented out episodes section - to be implemented later
                {course.episodes && course.episodes.length > 0 && (
                  <div style={{
                    marginBottom: '1rem',
                    padding: '0.75rem',
                    background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)',
                    borderRadius: '0.5rem',
                    border: '1px solid #e5e7eb'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '0.5rem'
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        color: '#374151'
                      }}>
                        <Layers size={14} />
                        Course Episodes
                      </div>
                      <span style={{
                        fontSize: '0.75rem',
                        color: '#6b7280'
                      }}>
                        {course.episodes.length} episodes
                      </span>
                    </div>
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem',
                      maxHeight: '100px',
                      overflowY: 'auto'
                    }}>
                      {course.episodes.slice(0, 3).map((episode, idx) => (
                        <div
                          key={episode.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '0.375rem 0.5rem',
                            background: 'white',
                            borderRadius: '0.375rem',
                            fontSize: '0.75rem'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{
                              width: '20px',
                              height: '20px',
                              background: '#667eea',
                              color: 'white',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.625rem',
                              fontWeight: 'bold'
                            }}>
                              {idx + 1}
                            </span>
                            <span style={{ color: '#374151', fontWeight: '500' }}>
                              {episode.title}
                            </span>
                            {episode.isFree && (
                              <span style={{
                                background: '#d1fae5',
                                color: '#065f46',
                                padding: '0.125rem 0.375rem',
                                borderRadius: '0.25rem',
                                fontSize: '0.625rem',
                                fontWeight: '600'
                              }}>
                                FREE
                              </span>
                            )}
                            {episode.isLocked && (
                              <Lock size={12} color="#f59e0b" />
                            )}
                          </div>
                          <span style={{ color: '#6b7280', fontSize: '0.625rem' }}>
                            {episode.duration}
                          </span>
                        </div>
                      ))}
                      {course.episodes.length > 3 && (
                        <div style={{
                          textAlign: 'center',
                          padding: '0.25rem',
                          color: '#667eea',
                          fontSize: '0.75rem',
                          fontWeight: '500'
                        }}>
                          +{course.episodes.length - 3} more episodes
                        </div>
                      )}
                    </div>
                  </div>
                )}
                */}

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/course/preview/${course.id}`);
                    }}
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      background: '#f3f4f6',
                      border: 'none',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.background = '#e5e7eb';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.background = '#f3f4f6';
                    }}
                  >
                    <Eye size={16} />
                    Preview
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/course/edit/${course.id}`);
                    }}
                    style={{
                      flex: 1,
                      padding: '0.75rem',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.transform = 'scale(1.05)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  >
                    <Edit size={16} />
                    Edit
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm('Are you sure you want to delete this course?')) {
                        setCourses(courses.filter(c => c.id !== course.id));
                      }
                    }}
                    style={{
                      padding: '0.75rem',
                      background: '#fee2e2',
                      color: '#dc2626',
                      border: 'none',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.3s ease'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.background = '#fecaca';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.background = '#fee2e2';
                    }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        // List View
        <div style={{ background: 'white', borderRadius: '1rem', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'linear-gradient(135deg, #f9fafb 0%, #f3f4f6 100%)' }}>
                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Course</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Category</th>
                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Instructor</th>
                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Price</th>
                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Students</th>
                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Rating</th>
                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Status</th>
                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCourses && filteredCourses.map((course) => (
                <tr key={course.id} style={{ borderBottom: '1px solid #f3f4f6', transition: 'background 0.2s ease' }}
                  onMouseOver={(e) => { e.currentTarget.style.background = '#f9fafb'; }}
                  onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; }}
                >
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{ fontSize: '2rem' }}>{course.thumbnailUrl || '📚'}</span>
                      <div>
                        <h4 style={{ fontSize: '0.875rem', fontWeight: '600', marginBottom: '0.25rem' }}>{course.title}</h4>
                        <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>{course.duration} • {course.lessons} lessons</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{
                      background: `${course.categoryColor}20`,
                      color: course.categoryColor,
                      padding: '0.25rem 0.75rem',
                      borderRadius: '0.5rem',
                      fontSize: '0.75rem',
                      fontWeight: '600'
                    }}>
                      {course.category}
                    </span>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span>{course.instructorAvatar}</span>
                      <span style={{ fontSize: '0.875rem' }}>{course.instructor}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <div>
                      <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>${course.price}</span>
                      <span style={{ fontSize: '0.75rem', color: '#6b7280', textDecoration: 'line-through', marginLeft: '0.25rem' }}>
                        ${course.originalPrice}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.875rem' }}>{(course.students || 0).toLocaleString()}</span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
                      <Star size={14} fill="#f59e0b" color="#f59e0b" />
                      <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>{course.rating}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    <span style={{
                      background: course.status === 'published' ? '#d1fae5' : course.status === 'draft' ? '#fef3c7' : '#f3f4f6',
                      color: course.status === 'published' ? '#065f46' : course.status === 'draft' ? '#d97706' : '#6b7280',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '0.5rem',
                      fontSize: '0.75rem',
                      fontWeight: '500'
                    }}>
                      {course.status.charAt(0).toUpperCase() + course.status.slice(1)}
                    </span>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                      <button
                        onClick={() => navigate(`/course/preview/${course.id}`)}
                        style={{
                          padding: '0.5rem',
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#6b7280',
                          borderRadius: '0.375rem',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.background = '#f3f4f6';
                          e.currentTarget.style.color = '#111827';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.background = 'transparent';
                          e.currentTarget.style.color = '#6b7280';
                        }}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => navigate(`/course/edit/${course.id}`)}
                        style={{
                          padding: '0.5rem',
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#667eea',
                          borderRadius: '0.375rem',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.background = '#ede9fe';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.background = 'transparent';
                        }}
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this course?')) {
                            setCourses(courses.filter(c => c.id !== course.id));
                          }
                        }}
                        style={{
                          padding: '0.5rem',
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#dc2626',
                          borderRadius: '0.375rem',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.background = '#fee2e2';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.background = 'transparent';
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Course;

