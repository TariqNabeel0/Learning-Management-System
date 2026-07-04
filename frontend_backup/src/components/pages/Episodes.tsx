import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, Edit, Trash2, Play, Clock, Eye, Download, 
  Search, Video, Lock, 
  CheckCircle, AlertCircle, Upload, BookOpen, MessageCircle, 
  ThumbsUp, Share2, Settings, Grid3X3, 
  List, FileVideo, Loader, BarChart, Zap, Languages,
  X, Cpu, ChevronLeft, ChevronRight, Filter, Calendar
} from 'lucide-react';
import {
  ShowAlert,
  GetEpisodes,
  DeleteEpisode,
  GetCourses
} from '../../../wailsjs/go/main/App';
import { models } from '../../../wailsjs/go/models';

interface Episode {
  id: string;
  title: string;
  description: string;
  courseId: string;
  courseName: string;
  categoryName: string;
  categoryColor: string;
  duration: string;
  videoUrl: string;
  thumbnail: string;
  views: number;
  likes: number;
  comments: number;
  downloadable: boolean;
  status: 'published' | 'draft' | 'processing' | 'scheduled';
  isLocked: boolean;
  isFree: boolean;
  order: number;
  uploadedAt: string;
  publishedAt?: string;
  instructor: string;
  instructorAvatar: string;
  tags: string[];
  attachments: number;
  completionRate: number;
  quality: '720p' | '1080p' | '4K';
  size: string;
  processingVideoId?: string;
  hlsUrl?: string;
}

interface Course {
  id: string;
  title: string;
  category: string;
}

const Episodes: React.FC = () => {
  const navigate = useNavigate();
  
  // Episode list states
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [totalPages, setTotalPages] = useState(1);
  const [totalEpisodes, setTotalEpisodes] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  
  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCourse, setFilterCourse] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewType, setViewType] = useState<'grid' | 'list'>('grid');
  const [searchDebounceTimer, setSearchDebounceTimer] = useState<ReturnType<typeof setTimeout> | null>(null);
  
  // Modal states
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [episodeToDelete, setEpisodeToDelete] = useState<Episode | null>(null);

  // Categories for filtering
  const categories = [
    { name: 'all', label: 'All Categories', color: '#6b7280' },
    { name: 'Web Development', label: 'Web Development', color: '#667eea' },
    { name: 'Data Science', label: 'Data Science', color: '#10b981' },
    { name: 'Design', label: 'Design', color: '#ec4899' }
  ];

  // Fetch episodes with pagination and filtering
  const fetchEpisodes = async () => {
    setIsLoading(true);
    try {
      const filter: models.EpisodeFilter = {
        courseId: filterCourse === 'all' ? '' : filterCourse,
        episodeType: 'video', // Default to video type
        search: searchTerm,
        page: currentPage,
        page_size: pageSize,
        order_by: 'order',
        order: 'asc'
      };
      
      // Add status filter
      if (filterStatus !== 'all') {
        if (filterStatus === 'published') {
          const isPublished = true;
          filter.isPublished = isPublished;
        } else if (filterStatus === 'draft') {
          const isPublished = false;
          filter.isPublished = isPublished;
        }
      }
      
      const response = await GetEpisodes(filter);
      
      if (response && response.data) {
        // Transform the data to match our Episode interface
        const transformedEpisodes = response.data.map((ep: any) => ({
          id: ep.id || ep._id,
          title: ep.title,
          description: ep.description,
          courseId: ep.courseId,
          courseName: ep.courseName || 'Unknown Course',
          categoryName: ep.categoryName || 'Uncategorized',
          categoryColor: ep.categoryColor || '#667eea',
          duration: formatDuration(ep.duration),
          videoUrl: ep.videoUrl || '#',
          thumbnail: ep.thumbnailUrl || '🎬',
          views: ep.views || 0,
          likes: ep.likes || 0,
          comments: ep.comments || 0,
          downloadable: ep.downloadable || false,
          status: ep.isPublished ? 'published' : 'draft',
          isLocked: ep.isLocked || false,
          isFree: ep.isFree || false,
          order: ep.order || 0,
          uploadedAt: formatDate(ep.created_at),
          publishedAt: ep.published_at ? formatDate(ep.published_at) : undefined,
          instructor: ep.instructor || 'Unknown',
          instructorAvatar: ep.instructorAvatar || '👤',
          tags: ep.tags || [],
          attachments: ep.resources?.length || 0,
          completionRate: ep.completionRate || 0,
          quality: ep.quality || '1080p',
          size: ep.size || '0 MB',
          processingVideoId: ep.processingVideoId,
          hlsUrl: ep.hlsUrl
        }));
        
        setEpisodes(transformedEpisodes);
        setTotalPages(response.total_pages || 1);
        setTotalEpisodes(response.total || 0);
      }
    } catch (error) {
      console.error('Failed to fetch episodes:', error);
      ShowAlert('Error', 'Failed to load episodes');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch courses for filtering
  const fetchCourses = async () => {
    try {
      const filter: models.CourseFilter = {
        page: 1,
        page_size: 100,
        search: '',
        category: '',
        status: 'published',
        level: '',
        languages: [],
        featured: undefined,
        order_by: 'created_at',
        order: 'desc'
      };
      
      const response = await GetCourses(filter);
      if (response && response.data) {
        setCourses(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    }
  };

  // Format duration from seconds to HH:MM:SS
  const formatDuration = (seconds: number): string => {
    if (!seconds) return '0:00';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  // Format date string
  const formatDate = (dateStr: string): string => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Debounced search
  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    
    // Clear existing timer
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer);
    }
    
    // Set new timer
    const timer = setTimeout(() => {
      setCurrentPage(1); // Reset to first page on search
      fetchEpisodes();
    }, 500);
    
    setSearchDebounceTimer(timer);
  };

  // Handle filter changes
  const handleFilterChange = (type: 'course' | 'status', value: string) => {
    if (type === 'course') {
      setFilterCourse(value);
    } else if (type === 'status') {
      setFilterStatus(value);
    }
    setCurrentPage(1); // Reset to first page on filter change
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Handle delete episode
  const handleDeleteEpisode = async (episode: Episode) => {
    setEpisodeToDelete(episode);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!episodeToDelete) return;
    
    try {
      await DeleteEpisode(episodeToDelete.id);
      ShowAlert('Success', 'Episode deleted successfully');
      setShowDeleteModal(false);
      setEpisodeToDelete(null);
      fetchEpisodes(); // Refresh list
    } catch (error) {
      console.error('Failed to delete episode:', error);
      ShowAlert('Error', 'Failed to delete episode');
    }
  };

  // Calculate stats
  const stats = {
    totalEpisodes: totalEpisodes,
    publishedEpisodes: episodes.filter(e => e.status === 'published').length,
    totalViews: episodes.reduce((sum, e) => sum + e.views, 0),
    totalDuration: episodes.reduce((sum, e) => {
      const parts = e.duration.split(':').map(Number);
      const seconds = parts.length === 3 
        ? parts[0] * 3600 + parts[1] * 60 + parts[2]
        : parts[0] * 60 + (parts[1] || 0);
      return sum + seconds / 60; // Return in minutes
    }, 0),
    totalLikes: episodes.reduce((sum, e) => sum + e.likes, 0),
    avgCompletionRate: episodes.length > 0 
      ? Math.round(episodes.reduce((sum, e) => sum + e.completionRate, 0) / episodes.length)
      : 0
  };

  // Load data on mount and when filters change
  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    fetchEpisodes();
  }, [currentPage, pageSize, filterCourse, filterStatus]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (searchDebounceTimer) {
        clearTimeout(searchDebounceTimer);
      }
    };
  }, [searchDebounceTimer]);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'published': return { bg: '#d1fae5', color: '#065f46', icon: CheckCircle, text: 'Published' };
      case 'draft': return { bg: '#fef3c7', color: '#d97706', icon: Edit, text: 'Draft' };
      case 'processing': return { bg: '#ddd6fe', color: '#5b21b6', icon: Loader, text: 'Processing' };
      case 'scheduled': return { bg: '#e0e7ff', color: '#3730a3', icon: Clock, text: 'Scheduled' };
      default: return { bg: '#f3f4f6', color: '#4b5563', icon: AlertCircle, text: 'Unknown' };
    }
  };

  const renderPagination = () => {
    const pages = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxPagesToShow - 1);
    
    if (endPage - startPage < maxPagesToShow - 1) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        marginTop: '2rem'
      }}>
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={{
            padding: '0.5rem',
            background: 'transparent',
            border: '1px solid #e5e7eb',
            borderRadius: '0.375rem',
            cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
            opacity: currentPage === 1 ? 0.5 : 1,
            transition: 'all 0.2s ease'
          }}
        >
          <ChevronLeft size={20} />
        </button>
        
        {startPage > 1 && (
          <>
            <button
              onClick={() => handlePageChange(1)}
              style={{
                padding: '0.5rem 0.75rem',
                background: 'transparent',
                border: '1px solid #e5e7eb',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                transition: 'all 0.2s ease'
              }}
            >
              1
            </button>
            {startPage > 2 && <span style={{ color: '#6b7280' }}>...</span>}
          </>
        )}
        
        {pages.map(page => (
          <button
            key={page}
            onClick={() => handlePageChange(page)}
            style={{
              padding: '0.5rem 0.75rem',
              background: page === currentPage ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
              color: page === currentPage ? 'white' : '#374151',
              border: `1px solid ${page === currentPage ? 'transparent' : '#e5e7eb'}`,
              borderRadius: '0.375rem',
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: page === currentPage ? '600' : '400',
              transition: 'all 0.2s ease'
            }}
          >
            {page}
          </button>
        ))}
        
        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && <span style={{ color: '#6b7280' }}>...</span>}
            <button
              onClick={() => handlePageChange(totalPages)}
              style={{
                padding: '0.5rem 0.75rem',
                background: 'transparent',
                border: '1px solid #e5e7eb',
                borderRadius: '0.375rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                transition: 'all 0.2s ease'
              }}
            >
              {totalPages}
            </button>
          </>
        )}
        
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={{
            padding: '0.5rem',
            background: 'transparent',
            border: '1px solid #e5e7eb',
            borderRadius: '0.375rem',
            cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
            opacity: currentPage === totalPages ? 0.5 : 1,
            transition: 'all 0.2s ease'
          }}
        >
          <ChevronRight size={20} />
        </button>
      </div>
    );
  };

  return (
    <div style={{ padding: '1rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: '700', marginBottom: '0.5rem' }}>Episodes</h1>
        <p style={{ color: '#6b7280' }}>Manage your course episodes and video content</p>
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>Total Episodes</span>
            <Video size={20} color="#667eea" />
          </div>
          <p style={{ fontSize: '1.5rem', fontWeight: '700' }}>{stats.totalEpisodes}</p>
          <p style={{ fontSize: '0.75rem', color: '#10b981', marginTop: '0.25rem' }}>
            {stats.publishedEpisodes} published
          </p>
        </div>

        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>Total Views</span>
            <Eye size={20} color="#667eea" />
          </div>
          <p style={{ fontSize: '1.5rem', fontWeight: '700' }}>{stats.totalViews.toLocaleString()}</p>
          <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
            Across all episodes
          </p>
        </div>

        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>Total Duration</span>
            <Clock size={20} color="#667eea" />
          </div>
          <p style={{ fontSize: '1.5rem', fontWeight: '700' }}>{Math.floor(stats.totalDuration)} min</p>
          <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
            Of video content
          </p>
        </div>

        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '0.75rem',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>Completion Rate</span>
            <BarChart size={20} color="#667eea" />
          </div>
          <p style={{ fontSize: '1.5rem', fontWeight: '700' }}>{stats.avgCompletionRate}%</p>
          <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
            Average completion
          </p>
        </div>
      </div>

      {/* Filters and Actions */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '1.5rem'
      }}>
        <div style={{ display: 'flex', gap: '1rem', flex: 1, flexWrap: 'wrap' }}>
          {/* Search */}
          <div style={{ position: 'relative', minWidth: '300px' }}>
            <Search size={20} style={{
              position: 'absolute',
              left: '0.75rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#6b7280'
            }} />
            <input
              type="text"
              placeholder="Search episodes..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem 0.75rem 2.5rem',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
                fontSize: '0.875rem',
                outline: 'none',
                transition: 'border-color 0.2s ease'
              }}
              onFocus={(e) => { e.target.style.borderColor = '#667eea'; }}
              onBlur={(e) => { e.target.style.borderColor = '#e5e7eb'; }}
            />
          </div>

          {/* Course Filter */}
          <select
            value={filterCourse}
            onChange={(e) => handleFilterChange('course', e.target.value)}
            style={{
              padding: '0.75rem 1rem',
              border: '1px solid #e5e7eb',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              outline: 'none',
              background: 'white',
              cursor: 'pointer',
              transition: 'border-color 0.2s ease'
            }}
            onFocus={(e) => { e.target.style.borderColor = '#667eea'; }}
            onBlur={(e) => { e.target.style.borderColor = '#e5e7eb'; }}
          >
            <option value="all">All Courses</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>{course.title}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            style={{
              padding: '0.75rem 1rem',
              border: '1px solid #e5e7eb',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              outline: 'none',
              background: 'white',
              cursor: 'pointer',
              transition: 'border-color 0.2s ease'
            }}
            onFocus={(e) => { e.target.style.borderColor = '#667eea'; }}
            onBlur={(e) => { e.target.style.borderColor = '#e5e7eb'; }}
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="processing">Processing</option>
            <option value="scheduled">Scheduled</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {/* View Type Toggle */}
          <div style={{
            display: 'flex',
            background: '#f3f4f6',
            borderRadius: '0.375rem',
            padding: '0.25rem'
          }}>
            <button
              onClick={() => setViewType('grid')}
              style={{
                padding: '0.5rem',
                background: viewType === 'grid' ? 'white' : 'transparent',
                border: 'none',
                borderRadius: '0.25rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: viewType === 'grid' ? '0 1px 3px rgba(0, 0, 0, 0.1)' : 'none'
              }}
            >
              <Grid3X3 size={18} color={viewType === 'grid' ? '#667eea' : '#6b7280'} />
            </button>
            <button
              onClick={() => setViewType('list')}
              style={{
                padding: '0.5rem',
                background: viewType === 'list' ? 'white' : 'transparent',
                border: 'none',
                borderRadius: '0.25rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: viewType === 'list' ? '0 1px 3px rgba(0, 0, 0, 0.1)' : 'none'
              }}
            >
              <List size={18} color={viewType === 'list' ? '#667eea' : '#6b7280'} />
            </button>
          </div>

          {/* Upload Button */}
          <button
            onClick={() => navigate('/episodes/upload')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'transform 0.2s ease',
              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
            }}
            onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <Plus size={18} />
            Upload Episode
          </button>
        </div>
      </div>

      {/* Episodes Content */}
      {isLoading ? (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '4rem',
          color: '#6b7280'
        }}>
          <Loader size={48} style={{ animation: 'spin 1s linear infinite' }} />
          <p style={{ marginTop: '1rem', fontSize: '0.875rem' }}>Loading episodes...</p>
        </div>
      ) : episodes.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '4rem',
          background: 'white',
          borderRadius: '0.75rem',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        }}>
          <FileVideo size={64} color="#e5e7eb" style={{ margin: '0 auto' }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginTop: '1rem', marginBottom: '0.5rem' }}>
            No episodes found
          </h3>
          <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
            {searchTerm || filterCourse !== 'all' || filterStatus !== 'all' 
              ? 'Try adjusting your filters or search term'
              : 'Get started by uploading your first episode'}
          </p>
          <button
            onClick={() => navigate('/episodes/upload')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '0.5rem',
              fontSize: '0.875rem',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'transform 0.2s ease',
              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
            }}
          >
            <Plus size={18} />
            Upload First Episode
          </button>
        </div>
      ) : viewType === 'grid' ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '1.5rem'
        }}>
          {episodes.map(episode => {
            const statusInfo = getStatusColor(episode.status);
            
            return (
              <div key={episode.id} style={{
                background: 'white',
                borderRadius: '0.75rem',
                overflow: 'hidden',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                transition: 'all 0.3s ease',
                cursor: 'pointer'
              }}
              onMouseOver={(e) => { 
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
              }}
              onMouseOut={(e) => { 
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.1)';
              }}
              >
                {/* Thumbnail */}
                <div style={{
                  position: 'relative',
                  paddingTop: '56.25%', // 16:9 aspect ratio
                  background: episode.categoryColor || '#f3f4f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden'
                }}>
                  {episode.thumbnail ? (
                    <img
                      src={episode.thumbnail}
                      alt={episode.title}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                      onError={(e) => {
                        // Fallback to video icon if image fails to load
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const fallback = target.nextElementSibling as HTMLElement;
                        if (fallback) fallback.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    display: episode.thumbnail ? 'none' : 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '4rem',
                    color: '#9ca3af'
                  }}>
                    <Video size={64} />
                  </div>
                  
                  {/* Status Badge */}
                  <div style={{
                    position: 'absolute',
                    top: '0.75rem',
                    right: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    padding: '0.25rem 0.75rem',
                    background: statusInfo.bg,
                    color: statusInfo.color,
                    borderRadius: '9999px',
                    fontSize: '0.75rem',
                    fontWeight: '500'
                  }}>
                    {React.createElement(statusInfo.icon, { size: 14 })}
                    {statusInfo.text}
                  </div>
                  
                  {/* Duration */}
                  <div style={{
                    position: 'absolute',
                    bottom: '0.75rem',
                    right: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    padding: '0.25rem 0.5rem',
                    background: 'rgba(0, 0, 0, 0.7)',
                    color: 'white',
                    borderRadius: '0.25rem',
                    fontSize: '0.75rem'
                  }}>
                    <Clock size={12} />
                    {episode.duration}
                  </div>
                  
                  {/* Lock Icon */}
                  {episode.isLocked && (
                    <div style={{
                      position: 'absolute',
                      top: '0.75rem',
                      left: '0.75rem',
                      padding: '0.5rem',
                      background: 'rgba(0, 0, 0, 0.7)',
                      color: 'white',
                      borderRadius: '0.375rem'
                    }}>
                      <Lock size={16} />
                    </div>
                  )}
                </div>
                
                {/* Content */}
                <div style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'start', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <h3 style={{
                      fontSize: '1rem',
                      fontWeight: '600',
                      lineHeight: '1.5',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical'
                    }}>
                      {episode.title}
                    </h3>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/episodes/edit/${episode.id}`);
                        }}
                        style={{
                          padding: '0.25rem',
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#6b7280',
                          transition: 'color 0.2s ease'
                        }}
                        onMouseOver={(e) => { e.currentTarget.style.color = '#667eea'; }}
                        onMouseOut={(e) => { e.currentTarget.style.color = '#6b7280'; }}
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteEpisode(episode);
                        }}
                        style={{
                          padding: '0.25rem',
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#6b7280',
                          transition: 'color 0.2s ease'
                        }}
                        onMouseOver={(e) => { e.currentTarget.style.color = '#dc2626'; }}
                        onMouseOut={(e) => { e.currentTarget.style.color = '#6b7280'; }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  
                  <p style={{
                    fontSize: '0.75rem',
                    color: '#6b7280',
                    marginBottom: '0.75rem'
                  }}>
                    {episode.courseName} • Episode {episode.order}
                  </p>
                  
                  <p style={{
                    fontSize: '0.875rem',
                    color: '#4b5563',
                    lineHeight: '1.5',
                    marginBottom: '1rem',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical'
                  }}>
                    {episode.description}
                  </p>
                  
                  {/* Stats */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    fontSize: '0.75rem',
                    color: '#6b7280'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Eye size={14} />
                      {episode.views.toLocaleString()}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <ThumbsUp size={14} />
                      {episode.likes.toLocaleString()}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <MessageCircle size={14} />
                      {episode.comments}
                    </div>
                    {episode.downloadable && (
                      <div style={{ marginLeft: 'auto' }}>
                        <Download size={14} />
                      </div>
                    )}
                  </div>
                  
                  {/* Tags */}
                  {episode.tags.length > 0 && (
                    <div style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.25rem',
                      marginTop: '0.75rem'
                    }}>
                      {episode.tags.slice(0, 3).map((tag, index) => (
                        <span key={index} style={{
                          padding: '0.125rem 0.5rem',
                          background: '#f3f4f6',
                          color: '#4b5563',
                          borderRadius: '9999px',
                          fontSize: '0.75rem'
                        }}>
                          {tag}
                        </span>
                      ))}
                      {episode.tags.length > 3 && (
                        <span style={{
                          padding: '0.125rem 0.5rem',
                          color: '#6b7280',
                          fontSize: '0.75rem'
                        }}>
                          +{episode.tags.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div style={{
          background: 'white',
          borderRadius: '0.75rem',
          overflow: 'hidden',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#4b5563' }}>
                  Episode
                </th>
                <th style={{ padding: '1rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: '#4b5563' }}>
                  Course
                </th>
                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.875rem', fontWeight: '600', color: '#4b5563' }}>
                  Status
                </th>
                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.875rem', fontWeight: '600', color: '#4b5563' }}>
                  Views
                </th>
                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.875rem', fontWeight: '600', color: '#4b5563' }}>
                  Duration
                </th>
                <th style={{ padding: '1rem', textAlign: 'center', fontSize: '0.875rem', fontWeight: '600', color: '#4b5563' }}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {episodes.map((episode, index) => {
                const statusInfo = getStatusColor(episode.status);
                
                return (
                  <tr key={episode.id} style={{
                    borderBottom: index < episodes.length - 1 ? '1px solid #e5e7eb' : 'none',
                    transition: 'background-color 0.2s ease'
                  }}
                  onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#f9fafb'; }}
                  onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                  >
                    <td style={{ padding: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                          width: '60px',
                          height: '40px',
                          background: episode.categoryColor || '#f3f4f6',
                          borderRadius: '0.375rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '1.5rem',
                          flexShrink: 0,
                          overflow: 'hidden',
                          position: 'relative'
                        }}>
                          {episode.thumbnail ? (
                            <img
                              src={episode.thumbnail}
                              alt={episode.title}
                              style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover'
                              }}
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                                const fallback = target.nextElementSibling as HTMLElement;
                                if (fallback) fallback.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          <div style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            display: episode.thumbnail ? 'none' : 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#9ca3af'
                          }}>
                            <Video size={24} />
                          </div>
                        </div>
                        <div>
                          <h4 style={{
                            fontSize: '0.875rem',
                            fontWeight: '600',
                            marginBottom: '0.125rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                          }}>
                            {episode.title}
                            {episode.isLocked && <Lock size={14} color="#6b7280" />}
                            {episode.isFree && (
                              <span style={{
                                padding: '0.125rem 0.375rem',
                                background: '#d1fae5',
                                color: '#065f46',
                                borderRadius: '9999px',
                                fontSize: '0.75rem',
                                fontWeight: '500'
                              }}>
                                Free
                              </span>
                            )}
                          </h4>
                          <p style={{
                            fontSize: '0.75rem',
                            color: '#6b7280'
                          }}>
                            Episode {episode.order} • Uploaded {episode.uploadedAt}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <p style={{ fontSize: '0.875rem', color: '#374151' }}>{episode.courseName}</p>
                      <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>{episode.categoryName}</p>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        padding: '0.25rem 0.75rem',
                        background: statusInfo.bg,
                        color: statusInfo.color,
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: '500'
                      }}>
                        {React.createElement(statusInfo.icon, { size: 14 })}
                        {statusInfo.text}
                      </div>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                      <p style={{ fontSize: '0.875rem', color: '#374151' }}>{episode.views.toLocaleString()}</p>
                      <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                        {episode.likes} likes
                      </p>
                    </td>
                    <td style={{ padding: '1rem', textAlign: 'center' }}>
                      <p style={{ fontSize: '0.875rem', color: '#374151' }}>{episode.duration}</p>
                      <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>{episode.quality}</p>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                        <button
                          onClick={() => navigate(`/episodes/${episode.id}`)}
                          style={{
                            padding: '0.5rem',
                            background: '#f3f4f6',
                            border: 'none',
                            borderRadius: '0.375rem',
                            cursor: 'pointer',
                            color: '#4b5563',
                            transition: 'all 0.2s ease'
                          }}
                          onMouseOver={(e) => { 
                            e.currentTarget.style.backgroundColor = '#e5e7eb';
                            e.currentTarget.style.color = '#374151';
                          }}
                          onMouseOut={(e) => { 
                            e.currentTarget.style.backgroundColor = '#f3f4f6';
                            e.currentTarget.style.color = '#4b5563';
                          }}
                        >
                          <Play size={16} />
                        </button>
                        <button
                          onClick={() => navigate(`/episodes/edit/${episode.id}`)}
                          style={{
                            padding: '0.5rem',
                            background: '#f3f4f6',
                            border: 'none',
                            borderRadius: '0.375rem',
                            cursor: 'pointer',
                            color: '#4b5563',
                            transition: 'all 0.2s ease'
                          }}
                          onMouseOver={(e) => { 
                            e.currentTarget.style.backgroundColor = '#e5e7eb';
                            e.currentTarget.style.color = '#667eea';
                          }}
                          onMouseOut={(e) => { 
                            e.currentTarget.style.backgroundColor = '#f3f4f6';
                            e.currentTarget.style.color = '#4b5563';
                          }}
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteEpisode(episode)}
                          style={{
                            padding: '0.5rem',
                            background: '#f3f4f6',
                            border: 'none',
                            borderRadius: '0.375rem',
                            cursor: 'pointer',
                            color: '#4b5563',
                            transition: 'all 0.2s ease'
                          }}
                          onMouseOver={(e) => { 
                            e.currentTarget.style.backgroundColor = '#fee2e2';
                            e.currentTarget.style.color = '#dc2626';
                          }}
                          onMouseOut={(e) => { 
                            e.currentTarget.style.backgroundColor = '#f3f4f6';
                            e.currentTarget.style.color = '#4b5563';
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {!isLoading && episodes.length > 0 && totalPages > 1 && renderPagination()}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && episodeToDelete && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '0.75rem',
            padding: '2rem',
            maxWidth: '400px',
            width: '90%',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem' }}>
              Delete Episode
            </h3>
            <p style={{ color: '#4b5563', marginBottom: '1.5rem' }}>
              Are you sure you want to delete "{episodeToDelete.title}"? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setEpisodeToDelete(null);
                }}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#f3f4f6',
                  color: '#374151',
                  border: 'none',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'background 0.2s ease'
                }}
                onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#e5e7eb'; }}
                onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#f3f4f6'; }}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#dc2626',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'background 0.2s ease'
                }}
                onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#b91c1c'; }}
                onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#dc2626'; }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Episodes;