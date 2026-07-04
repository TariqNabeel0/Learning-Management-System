import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Play, Clock, BookOpen, Users, Star, Globe, 
  CheckCircle, Lock, DollarSign, Calendar, Award, 
  Video, Radio, User, Tag, TrendingUp, Share2, Heart, ChevronDown
} from 'lucide-react';
import courseService, { Course as CourseType } from '../../services/courseService';

const CoursePreview: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [course, setCourse] = useState<CourseType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'curriculum' | 'instructor' | 'reviews'>('overview');

  useEffect(() => {
    fetchCourse();
  }, [id]);

  const fetchCourse = async () => {
    try {
      setIsLoading(true);
      // Simulating course data for now
      setCourse({
        id: id || '1',
        title: 'Complete Web Development Bootcamp 2024',
        slug: 'complete-web-development-bootcamp-2024',
        description: `<p>Welcome to the most comprehensive web development course on the internet! This course is designed to take you from a complete beginner to a professional web developer.</p>
        <p><strong>What you'll learn:</strong></p>
        <ul>
          <li>HTML5, CSS3, and modern JavaScript (ES6+)</li>
          <li>React.js with Hooks and Context API</li>
          <li>Node.js, Express.js, and MongoDB</li>
          <li>RESTful API design and implementation</li>
          <li>Authentication and authorization</li>
          <li>Deployment to cloud platforms</li>
        </ul>
        <p>Join thousands of students who have transformed their careers with this course!</p>`,
        thumbnailUrl: '',
        category: 'Web Development',
        categoryColor: '#667eea',
        instructor: 'John Doe',
        instructorAvatar: '👨‍💻',
        price: 79.99,
        originalPrice: 199.99,
        duration: '40 hours',
        lessons: 150,
        students: 15420,
        rating: 4.8,
        reviews: 3240,
        level: 'Beginner',
        languages: ['en', 'es', 'fr'],
        status: 'published',
        featured: true,
        completionRate: 65,
        updatedAt: '2024-01-15',
        tags: ['React', 'Node.js', 'MongoDB', 'JavaScript', 'HTML', 'CSS'],
        courseType: 'recorded' as 'recorded'
      });
    } catch (error) {
      console.error('Error fetching course:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ 
        padding: '2rem', 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh' 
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
          <p style={{ color: '#6b7280' }}>Loading course...</p>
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

  if (!course) {
    return <div>Course not found</div>;
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
        color: 'white',
        padding: '2rem 0 4rem',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative background pattern */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          opacity: 0.5
        }} />
        
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 2rem',
          position: 'relative',
          zIndex: 1
        }}>
          {/* Back button */}
          <button
            onClick={() => navigate('/course')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '0.5rem',
              padding: '0.5rem 1rem',
              color: 'white',
              fontSize: '0.875rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              marginBottom: '2rem'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
            }}
          >
            <ArrowLeft size={16} />
            Back to Courses
          </button>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 400px',
            gap: '3rem',
            alignItems: 'start'
          }}>
            {/* Course Info */}
            <div>
              {/* Breadcrumb */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '0.875rem',
                marginBottom: '1rem',
                opacity: 0.8
              }}>
                <span>{course.category}</span>
                <span>›</span>
                <span>{course.level}</span>
              </div>

              <h1 style={{
                fontSize: '2.5rem',
                fontWeight: '700',
                marginBottom: '1rem',
                lineHeight: '1.2'
              }}>
                {course.title}
              </h1>

              <p style={{
                fontSize: '1.125rem',
                opacity: 0.9,
                marginBottom: '2rem',
                lineHeight: '1.6'
              }}>
                Master web development with this comprehensive course covering everything from basics to advanced topics.
              </p>

              {/* Course badges */}
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '1rem',
                marginBottom: '2rem'
              }}>
                {course.featured && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: 'rgba(245, 158, 11, 0.2)',
                    padding: '0.5rem 1rem',
                    borderRadius: '9999px',
                    fontSize: '0.875rem'
                  }}>
                    <TrendingUp size={16} />
                    Bestseller
                  </div>
                )}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: 'rgba(255, 255, 255, 0.1)',
                  padding: '0.5rem 1rem',
                  borderRadius: '9999px',
                  fontSize: '0.875rem'
                }}>
                  <Star size={16} fill="currentColor" />
                  {course.rating} ({(course.reviews || 0).toLocaleString()} reviews)
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: 'rgba(255, 255, 255, 0.1)',
                  padding: '0.5rem 1rem',
                  borderRadius: '9999px',
                  fontSize: '0.875rem'
                }}>
                  <Users size={16} />
                  {(course.students || 0).toLocaleString()} students
                </div>
              </div>

              {/* Instructor */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <div style={{
                  width: '48px',
                  height: '48px',
                  background: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem'
                }}>
                  {course.instructorAvatar}
                </div>
                <div>
                  <p style={{ fontSize: '0.875rem', opacity: 0.8 }}>Created by</p>
                  <p style={{ fontWeight: '600' }}>{course.instructor}</p>
                </div>
              </div>

              {/* Last updated */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '2rem',
                marginTop: '2rem',
                fontSize: '0.875rem',
                opacity: 0.8
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Calendar size={16} />
                  Last updated {course.updatedAt}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Globe size={16} />
                  {course.languages.join(', ').toUpperCase()}
                </div>
              </div>
            </div>

            {/* Sticky Course Card */}
            <div style={{
              background: 'white',
              borderRadius: '1rem',
              overflow: 'hidden',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
              position: 'sticky',
              top: '2rem'
            }}>
              {/* Video Preview */}
              <div style={{
                position: 'relative',
                paddingBottom: '56.25%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                cursor: 'pointer'
              }}>
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  textAlign: 'center'
                }}>
                  <div style={{
                    width: '80px',
                    height: '80px',
                    background: 'rgba(255, 255, 255, 0.9)',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1rem',
                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
                    transition: 'transform 0.3s ease'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'scale(1.1)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                  >
                    <Play size={32} fill="#667eea" color="#667eea" style={{ marginLeft: '4px' }} />
                  </div>
                  <p style={{ color: 'white', fontWeight: '600' }}>Preview this course</p>
                </div>
                
                {/* Course type badge */}
                <div style={{
                  position: 'absolute',
                  top: '1rem',
                  left: '1rem',
                  padding: '0.375rem 0.875rem',
                  background: course.courseType === 'live' ? 'rgba(239, 68, 68, 0.9)' : 'rgba(16, 185, 129, 0.9)',
                  color: 'white',
                  borderRadius: '9999px',
                  fontSize: '0.75rem',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  backdropFilter: 'blur(4px)'
                }}>
                  {course.courseType === 'live' ? <Radio size={12} /> : <Video size={12} />}
                  {course.courseType === 'live' ? 'LIVE' : 'RECORDED'}
                </div>
              </div>

              <div style={{ padding: '2rem' }}>
                {/* Price */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
                    <span style={{ fontSize: '2rem', fontWeight: '700' }}>${course.price}</span>
                    {course.originalPrice > course.price && (
                      <>
                        <span style={{ 
                          fontSize: '1.25rem', 
                          color: '#6b7280', 
                          textDecoration: 'line-through' 
                        }}>
                          ${course.originalPrice}
                        </span>
                        <span style={{
                          background: '#dc2626',
                          color: 'white',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '0.25rem',
                          fontSize: '0.75rem',
                          fontWeight: '600'
                        }}>
                          {Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)}% OFF
                        </span>
                      </>
                    )}
                  </div>
                  <p style={{ 
                    fontSize: '0.875rem', 
                    color: '#dc2626', 
                    marginTop: '0.5rem',
                    fontWeight: '500'
                  }}>
                    🔥 Limited time offer
                  </p>
                </div>

                {/* CTA Buttons */}
                <button style={{
                  width: '100%',
                  padding: '1rem',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  marginBottom: '1rem',
                  transition: 'transform 0.2s ease',
                  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
                >
                  Enroll Now
                </button>

                <button style={{
                  width: '100%',
                  padding: '1rem',
                  background: 'white',
                  color: '#374151',
                  border: '2px solid #e5e7eb',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = '#d1d5db';
                  e.currentTarget.style.background = '#f9fafb';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = '#e5e7eb';
                  e.currentTarget.style.background = 'white';
                }}
                >
                  <Heart size={20} />
                  Add to Wishlist
                </button>

                {/* Course includes */}
                <div>
                  <h4 style={{ 
                    fontSize: '1rem', 
                    fontWeight: '600', 
                    marginBottom: '1rem',
                    color: '#111827'
                  }}>
                    This course includes:
                  </h4>
                  <ul style={{ listStyle: 'none', padding: 0 }}>
                    <li style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.75rem',
                      marginBottom: '0.75rem',
                      color: '#4b5563'
                    }}>
                      <Video size={20} color="#667eea" />
                      <span>{course.duration} on-demand video</span>
                    </li>
                    <li style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.75rem',
                      marginBottom: '0.75rem',
                      color: '#4b5563'
                    }}>
                      <BookOpen size={20} color="#667eea" />
                      <span>{course.lessons} lessons</span>
                    </li>
                    <li style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.75rem',
                      marginBottom: '0.75rem',
                      color: '#4b5563'
                    }}>
                      <Award size={20} color="#667eea" />
                      <span>Certificate of completion</span>
                    </li>
                    <li style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.75rem',
                      marginBottom: '0.75rem',
                      color: '#4b5563'
                    }}>
                      <Clock size={20} color="#667eea" />
                      <span>Full lifetime access</span>
                    </li>
                  </ul>
                </div>

                {/* Share */}
                <div style={{
                  marginTop: '1.5rem',
                  paddingTop: '1.5rem',
                  borderTop: '1px solid #e5e7eb',
                  textAlign: 'center'
                }}>
                  <button style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#667eea',
                    background: 'transparent',
                    border: 'none',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}>
                    <Share2 size={16} />
                    Share this course
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Course Content */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem',
        display: 'grid',
        gridTemplateColumns: '1fr 400px',
        gap: '3rem'
      }}>
        <div>
          {/* Tabs */}
          <div style={{
            display: 'flex',
            gap: '2rem',
            borderBottom: '2px solid #e5e7eb',
            marginBottom: '2rem'
          }}>
            {(['overview', 'curriculum', 'instructor', 'reviews'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  padding: '1rem 0',
                  fontSize: '1rem',
                  fontWeight: '600',
                  color: activeTab === tab ? '#667eea' : '#6b7280',
                  borderBottom: activeTab === tab ? '2px solid #667eea' : '2px solid transparent',
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                  transition: 'all 0.2s ease'
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <div>
              <div style={{
                background: 'white',
                padding: '2rem',
                borderRadius: '1rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                marginBottom: '2rem'
              }}>
                <h2 style={{ 
                  fontSize: '1.5rem', 
                  fontWeight: '600', 
                  marginBottom: '1.5rem',
                  color: '#111827'
                }}>
                  Course Overview
                </h2>
                <div 
                  style={{ 
                    fontSize: '1rem', 
                    lineHeight: '1.8', 
                    color: '#4b5563' 
                  }}
                  dangerouslySetInnerHTML={{ __html: course.description }}
                />
              </div>

              {/* What you'll learn */}
              <div style={{
                background: 'white',
                padding: '2rem',
                borderRadius: '1rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                marginBottom: '2rem'
              }}>
                <h3 style={{
                  fontSize: '1.25rem',
                  fontWeight: '600',
                  marginBottom: '1.5rem',
                  color: '#111827'
                }}>
                  What you'll learn
                </h3>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: '1rem'
                }}>
                  {[
                    'Build 16 web development projects for your portfolio',
                    'Learn the latest technologies, including React and Node',
                    'Build fully-fledged websites and web apps',
                    'Master frontend development with React',
                    'Master backend development with Node',
                    'Learn professional developer best practices'
                  ].map((item, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      gap: '0.75rem'
                    }}>
                      <CheckCircle size={20} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
                      <span style={{ color: '#4b5563', fontSize: '0.875rem' }}>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Requirements */}
              <div style={{
                background: 'white',
                padding: '2rem',
                borderRadius: '1rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <h3 style={{
                  fontSize: '1.25rem',
                  fontWeight: '600',
                  marginBottom: '1.5rem',
                  color: '#111827'
                }}>
                  Requirements
                </h3>
                <ul style={{
                  listStyle: 'none',
                  padding: 0
                }}>
                  {[
                    'No programming experience needed - I\'ll teach you everything you need to know',
                    'A Mac or PC computer with access to the internet',
                    'No paid software required',
                    'I\'ll walk you through, step-by-step how to get all the software installed and set up'
                  ].map((req, index) => (
                    <li key={index} style={{
                      display: 'flex',
                      alignItems: 'start',
                      gap: '0.75rem',
                      marginBottom: '0.75rem',
                      color: '#4b5563',
                      fontSize: '0.875rem'
                    }}>
                      <span style={{ color: '#6b7280' }}>•</span>
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'curriculum' && (
            <div style={{
              background: 'white',
              padding: '2rem',
              borderRadius: '1rem',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: '600',
                marginBottom: '1.5rem',
                color: '#111827'
              }}>
                Course Curriculum
              </h2>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '1.5rem',
                fontSize: '0.875rem',
                color: '#6b7280'
              }}>
                <span>{course.lessons} lessons</span>
                <span>{course.duration} total length</span>
              </div>
              
              {/* Placeholder curriculum sections */}
              {[
                { title: 'Introduction to Web Development', lessons: 8, duration: '45 min' },
                { title: 'HTML5 Fundamentals', lessons: 12, duration: '1.5 hours' },
                { title: 'CSS3 and Responsive Design', lessons: 15, duration: '2 hours' },
                { title: 'JavaScript Basics', lessons: 20, duration: '3 hours' },
                { title: 'Advanced JavaScript', lessons: 18, duration: '2.5 hours' },
                { title: 'React.js Fundamentals', lessons: 25, duration: '4 hours' },
                { title: 'Node.js and Express', lessons: 22, duration: '3.5 hours' },
                { title: 'MongoDB and Mongoose', lessons: 15, duration: '2 hours' },
                { title: 'Authentication & Security', lessons: 10, duration: '1.5 hours' },
                { title: 'Deployment', lessons: 5, duration: '45 min' }
              ].map((section, index) => (
                <div key={index} style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.5rem',
                  marginBottom: '0.75rem',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    padding: '1rem 1.5rem',
                    background: '#f9fafb',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer'
                  }}>
                    <div>
                      <h4 style={{
                        fontWeight: '600',
                        color: '#111827',
                        marginBottom: '0.25rem'
                      }}>
                        Section {index + 1}: {section.title}
                      </h4>
                      <p style={{
                        fontSize: '0.875rem',
                        color: '#6b7280'
                      }}>
                        {section.lessons} lessons • {section.duration}
                      </p>
                    </div>
                    <ChevronDown size={20} color="#6b7280" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'instructor' && (
            <div style={{
              background: 'white',
              padding: '2rem',
              borderRadius: '1rem',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: '600',
                marginBottom: '1.5rem',
                color: '#111827'
              }}>
                About the Instructor
              </h2>
              <div style={{
                display: 'flex',
                gap: '2rem',
                alignItems: 'start'
              }}>
                <div style={{
                  width: '120px',
                  height: '120px',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '3rem',
                  flexShrink: 0
                }}>
                  {course.instructorAvatar}
                </div>
                <div>
                  <h3 style={{
                    fontSize: '1.25rem',
                    fontWeight: '600',
                    marginBottom: '0.5rem',
                    color: '#111827'
                  }}>
                    {course.instructor}
                  </h3>
                  <p style={{
                    color: '#6b7280',
                    marginBottom: '1rem'
                  }}>
                    Senior Web Developer & Educator
                  </p>
                  <div style={{
                    display: 'flex',
                    gap: '2rem',
                    marginBottom: '1.5rem',
                    fontSize: '0.875rem'
                  }}>
                    <div>
                      <Star size={16} color="#f59e0b" style={{ display: 'inline', marginRight: '0.25rem' }} />
                      <span style={{ fontWeight: '600' }}>4.7</span> Instructor Rating
                    </div>
                    <div>
                      <Users size={16} color="#6b7280" style={{ display: 'inline', marginRight: '0.25rem' }} />
                      <span style={{ fontWeight: '600' }}>245,432</span> Students
                    </div>
                    <div>
                      <BookOpen size={16} color="#6b7280" style={{ display: 'inline', marginRight: '0.25rem' }} />
                      <span style={{ fontWeight: '600' }}>15</span> Courses
                    </div>
                  </div>
                  <p style={{
                    color: '#4b5563',
                    lineHeight: '1.6'
                  }}>
                    Hi, I'm {course.instructor}! I've been teaching web development for over 10 years and have helped thousands of students launch their careers in tech. 
                    I'm passionate about making complex topics simple and accessible to everyone. 
                    My teaching style focuses on practical, hands-on projects that you can add to your portfolio.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div style={{
              background: 'white',
              padding: '2rem',
              borderRadius: '1rem',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <h2 style={{
                fontSize: '1.5rem',
                fontWeight: '600',
                marginBottom: '1.5rem',
                color: '#111827'
              }}>
                Student Reviews
              </h2>
              
              {/* Rating summary */}
              <div style={{
                display: 'flex',
                gap: '3rem',
                alignItems: 'center',
                marginBottom: '2rem',
                paddingBottom: '2rem',
                borderBottom: '1px solid #e5e7eb'
              }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{
                    fontSize: '3rem',
                    fontWeight: '700',
                    color: '#111827'
                  }}>
                    {course.rating}
                  </div>
                  <div style={{ display: 'flex', gap: '0.125rem', marginBottom: '0.5rem' }}>
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={20}
                        fill={i < Math.floor(course.rating || 0) ? '#f59e0b' : '#e5e7eb'}
                        color={i < Math.floor(course.rating || 0) ? '#f59e0b' : '#e5e7eb'}
                      />
                    ))}
                  </div>
                  <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    Course Rating
                  </p>
                </div>
                
                {/* Rating bars */}
                <div style={{ flex: 1 }}>
                  {[
                    { stars: 5, percentage: 75 },
                    { stars: 4, percentage: 15 },
                    { stars: 3, percentage: 7 },
                    { stars: 2, percentage: 2 },
                    { stars: 1, percentage: 1 }
                  ].map((rating) => (
                    <div key={rating.stars} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      marginBottom: '0.5rem'
                    }}>
                      <div style={{
                        display: 'flex',
                        gap: '0.125rem'
                      }}>
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            fill={i < rating.stars ? '#f59e0b' : '#e5e7eb'}
                            color={i < rating.stars ? '#f59e0b' : '#e5e7eb'}
                          />
                        ))}
                      </div>
                      <div style={{
                        flex: 1,
                        height: '8px',
                        background: '#e5e7eb',
                        borderRadius: '4px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${rating.percentage}%`,
                          height: '100%',
                          background: '#f59e0b'
                        }} />
                      </div>
                      <span style={{
                        fontSize: '0.875rem',
                        color: '#6b7280',
                        minWidth: '40px',
                        textAlign: 'right'
                      }}>
                        {rating.percentage}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sample reviews */}
              {[
                {
                  name: 'Sarah Johnson',
                  avatar: '👩',
                  rating: 5,
                  date: '2 weeks ago',
                  review: 'This course is absolutely amazing! The instructor explains everything clearly and the projects are really practical. I\'ve learned so much and feel confident building my own web applications now.'
                },
                {
                  name: 'Michael Chen',
                  avatar: '👨',
                  rating: 5,
                  date: '1 month ago',
                  review: 'Best web development course I\'ve taken. The curriculum is comprehensive and up-to-date. The instructor is very responsive to questions and the community is helpful.'
                },
                {
                  name: 'Emily Davis',
                  avatar: '👩‍💼',
                  rating: 4,
                  date: '2 months ago',
                  review: 'Great course overall. I would have liked more advanced React patterns covered, but it\'s perfect for beginners and intermediate developers.'
                }
              ].map((review, index) => (
                <div key={index} style={{
                  paddingBottom: '1.5rem',
                  marginBottom: '1.5rem',
                  borderBottom: index < 2 ? '1px solid #e5e7eb' : 'none'
                }}>
                  <div style={{
                    display: 'flex',
                    gap: '1rem',
                    marginBottom: '1rem'
                  }}>
                    <div style={{
                      width: '48px',
                      height: '48px',
                      background: '#f3f4f6',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.5rem'
                    }}>
                      {review.avatar}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'start',
                        marginBottom: '0.5rem'
                      }}>
                        <div>
                          <h4 style={{
                            fontWeight: '600',
                            color: '#111827'
                          }}>
                            {review.name}
                          </h4>
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            marginTop: '0.25rem'
                          }}>
                            <div style={{ display: 'flex', gap: '0.125rem' }}>
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  size={14}
                                  fill={i < review.rating ? '#f59e0b' : '#e5e7eb'}
                                  color={i < review.rating ? '#f59e0b' : '#e5e7eb'}
                                />
                              ))}
                            </div>
                            <span style={{
                              fontSize: '0.75rem',
                              color: '#6b7280'
                            }}>
                              {review.date}
                            </span>
                          </div>
                        </div>
                      </div>
                      <p style={{
                        color: '#4b5563',
                        lineHeight: '1.6',
                        fontSize: '0.875rem'
                      }}>
                        {review.review}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar space for sticky card */}
        <div></div>
      </div>
    </div>
  );
};

export default CoursePreview;