import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, Save, X, FileText, Video, Clock, Lock, Unlock, 
  Globe, ImageIcon, Plus, Trash2, Tag, BookOpen,
  Monitor, Settings, Info, CheckCircle,
  AlertCircle, Upload, Eye, EyeOff
} from 'lucide-react';
import RichTextEditor from '../common/RichTextEditor';
import {
  GetEpisodeByID,
  UpdateEpisode,
  GetCourses,
  ShowAlert,
  UploadEpisodeImage
} from '../../../wailsjs/go/main/App';
import { models } from '../../../wailsjs/go/models';

interface Course {
  id: string;
  title: string;
}

const EpisodeEdit: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [activeTab, setActiveTab] = useState<'basic' | 'media' | 'curriculum' | 'settings'>('basic');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    courseId: '',
    videoUrl: '',
    thumbnailUrl: '',
    duration: 0,
    order: 0,
    episodeType: 'video',
    content: '',
    resources: [] as any[],
    isFree: false,
    isPublished: false,
    tags: [] as string[],
    newTag: '',
    subtitles: [] as Array<{
      language: string;
      languageCode: string;
      url: string;
      filename?: string;
      isDefault: boolean;
    }>,
    curriculum: {
      learningObjectives: [] as string[],
      prerequisites: [] as string[],
      topics: [] as Array<{
        title: string;
        description: string;
        estimatedTime: number; // in minutes
        isCompleted: boolean;
      }>,
      assignments: [] as Array<{
        title: string;
        description: string;
        type: 'homework' | 'project' | 'quiz' | 'reading';
        dueDate?: string;
        points: number;
      }>,
      skills: [] as string[],
      difficulty: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
      estimatedCompletionTime: 0, // in minutes
      practiceExercises: [] as Array<{
        title: string;
        description: string;
        type: 'coding' | 'written' | 'practical';
        solution?: string;
      }>
    }
  });

  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({});

  // Fetch episode data
  useEffect(() => {
    if (id) {
      fetchEpisodeData();
    }
    fetchCourses();
  }, [id]);

  const fetchEpisodeData = async () => {
    try {
      setIsLoading(true);
      const episode = await GetEpisodeByID(id!);
      
      if (episode) {
        setFormData({
          title: episode.title || '',
          description: episode.description || '',
          courseId: Array.isArray(episode.courseId) ? episode.courseId.join('') : episode.courseId || '',
          videoUrl: episode.videoUrl || '',
          thumbnailUrl: episode.thumbnailUrl || '',
          duration: episode.duration || 0,
          order: episode.order || 0,
          episodeType: episode.episodeType || 'video',
          content: episode.content || '',
          resources: episode.resources || [],
          isFree: episode.isFree || false,
          isPublished: episode.isPublished || false,
          tags: (episode as any).tags || [],
          newTag: '',
          subtitles: (episode as any).subtitles || [],
          curriculum: (episode as any).curriculum || {
            learningObjectives: [],
            prerequisites: [],
            topics: [],
            assignments: [],
            skills: [],
            difficulty: 'beginner',
            estimatedCompletionTime: 0,
            practiceExercises: []
          }
        });
      }
    } catch (error) {
      console.error('Failed to fetch episode:', error);
      ShowAlert('Error', 'Failed to load episode data');
      navigate('/episodes');
    } finally {
      setIsLoading(false);
    }
  };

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

  const validateForm = (): boolean => {
    const errors: {[key: string]: string} = {};
    
    if (!formData.title.trim()) {
      errors.title = 'Title is required';
    }
    if (!formData.description.trim()) {
      errors.description = 'Description is required';
    }
    if (!formData.courseId) {
      errors.courseId = 'Please select a course';
    }
    if (formData.order < 0) {
      errors.order = 'Order must be positive';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    
    if (!validateForm()) {
      setActiveTab('basic');
      return;
    }
    
    try {
      setIsSaving(true);
      
      const updateRequest = new models.EpisodeUpdateRequest({
        title: formData.title,
        description: formData.description,
        videoUrl: formData.videoUrl,
        thumbnailUrl: formData.thumbnailUrl,
        duration: formData.duration,
        order: formData.order,
        content: formData.content,
        resources: formData.resources,
        isFree: formData.isFree,
        isPublished: formData.isPublished
      });
      
      await UpdateEpisode(id!, updateRequest);
      ShowAlert('Success', 'Episode updated successfully');
      navigate('/episodes');
    } catch (error) {
      console.error('Failed to update episode:', error);
      ShowAlert('Error', 'Failed to update episode');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddTag = () => {
    if (formData.newTag.trim() && !formData.tags.includes(formData.newTag.trim())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, formData.newTag.trim()],
        newTag: ''
      });
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  // Subtitle management functions
  const handleAddSubtitle = () => {
    const newSubtitle = {
      language: '',
      languageCode: '',
      url: '',
      filename: '',
      isDefault: formData.subtitles.length === 0
    };
    setFormData({
      ...formData,
      subtitles: [...formData.subtitles, newSubtitle]
    });
  };

  const handleRemoveSubtitle = (index: number) => {
    const updatedSubtitles = formData.subtitles.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      subtitles: updatedSubtitles
    });
  };

  const handleSubtitleChange = (index: number, field: string, value: any) => {
    const updatedSubtitles = [...formData.subtitles];
    
    // Check for duplicate language selection
    if (field === 'languageCode' && value) {
      const isDuplicate = updatedSubtitles.some((sub, i) => 
        i !== index && sub.languageCode === value
      );
      
      if (isDuplicate) {
        const selectedLang = languageOptions.find(lang => lang.code === value);
        ShowAlert('Warning', `${selectedLang?.name} subtitle already exists. Please choose a different language.`);
        return;
      }
      
      // Clear file when language changes (to prevent mismatch)
      updatedSubtitles[index] = { 
        ...updatedSubtitles[index], 
        [field]: value,
        url: '',
        filename: ''
      };
    } else {
      updatedSubtitles[index] = { ...updatedSubtitles[index], [field]: value };
    }
    
    // If setting as default, unset others
    if (field === 'isDefault' && value) {
      updatedSubtitles.forEach((sub, i) => {
        if (i !== index) sub.isDefault = false;
      });
    }
    
    setFormData({
      ...formData,
      subtitles: updatedSubtitles
    });
  };

  const handleSubtitleFileUpload = async (index: number, file: File) => {
    try {
      // Validate file type
      if (!file.name.toLowerCase().endsWith('.srt')) {
        ShowAlert('Error', 'Please upload a valid .srt subtitle file');
        return;
      }

      // Check if language is selected
      const currentSubtitle = formData.subtitles[index];
      if (!currentSubtitle.languageCode) {
        ShowAlert('Warning', 'Please select a language before uploading the subtitle file');
        return;
      }

      // Read file content to validate it's a proper SRT file
      const fileContent = await file.text();
      if (!validateSRTContent(fileContent)) {
        ShowAlert('Error', 'Invalid SRT file format. Please check your subtitle file.');
        return;
      }

      // Here you would typically upload the file to your server
      // For now, we'll just create a local URL
      const url = URL.createObjectURL(file);
      handleSubtitleChange(index, 'url', url);
      
      // Also store the filename for reference
      handleSubtitleChange(index, 'filename', file.name);
      
      ShowAlert('Success', `Subtitle file uploaded for ${currentSubtitle.language}`);
    } catch (error) {
      console.error('Failed to upload subtitle:', error);
      ShowAlert('Error', 'Failed to upload subtitle file');
    }
  };

  // Validate SRT file content
  const validateSRTContent = (content: string): boolean => {
    // Basic SRT validation - check for sequence numbers, timestamps, and text
    const srtPattern = /^\d+\s*\n\d{2}:\d{2}:\d{2},\d{3}\s*-->\s*\d{2}:\d{2}:\d{2},\d{3}\s*\n.+/m;
    return srtPattern.test(content.trim());
  };

  // Language options for subtitles
  const languageOptions = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'it', name: 'Italian' },
    { code: 'pt', name: 'Portuguese' },
    { code: 'ru', name: 'Russian' },
    { code: 'zh', name: 'Chinese' },
    { code: 'ja', name: 'Japanese' },
    { code: 'ko', name: 'Korean' },
    { code: 'ar', name: 'Arabic' },
    { code: 'hi', name: 'Hindi' }
  ];

  // Check if all current subtitles are complete before allowing new ones
  const hasIncompleteSubtitles = formData.subtitles.some(sub => 
    !sub.languageCode || !sub.url
  );

  // Curriculum management functions
  const addLearningObjective = () => {
    setFormData({
      ...formData,
      curriculum: {
        ...formData.curriculum,
        learningObjectives: [...formData.curriculum.learningObjectives, '']
      }
    });
  };

  const updateLearningObjective = (index: number, value: string) => {
    const updated = [...formData.curriculum.learningObjectives];
    updated[index] = value;
    setFormData({
      ...formData,
      curriculum: {
        ...formData.curriculum,
        learningObjectives: updated
      }
    });
  };

  const removeLearningObjective = (index: number) => {
    const updated = formData.curriculum.learningObjectives.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      curriculum: {
        ...formData.curriculum,
        learningObjectives: updated
      }
    });
  };

  const addPrerequisite = () => {
    setFormData({
      ...formData,
      curriculum: {
        ...formData.curriculum,
        prerequisites: [...formData.curriculum.prerequisites, '']
      }
    });
  };

  const updatePrerequisite = (index: number, value: string) => {
    const updated = [...formData.curriculum.prerequisites];
    updated[index] = value;
    setFormData({
      ...formData,
      curriculum: {
        ...formData.curriculum,
        prerequisites: updated
      }
    });
  };

  const removePrerequisite = (index: number) => {
    const updated = formData.curriculum.prerequisites.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      curriculum: {
        ...formData.curriculum,
        prerequisites: updated
      }
    });
  };

  const addTopic = () => {
    setFormData({
      ...formData,
      curriculum: {
        ...formData.curriculum,
        topics: [...formData.curriculum.topics, {
          title: '',
          description: '',
          estimatedTime: 0,
          isCompleted: false
        }]
      }
    });
  };

  const updateTopic = (index: number, field: string, value: any) => {
    const updated = [...formData.curriculum.topics];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({
      ...formData,
      curriculum: {
        ...formData.curriculum,
        topics: updated
      }
    });
  };

  const removeTopic = (index: number) => {
    const updated = formData.curriculum.topics.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      curriculum: {
        ...formData.curriculum,
        topics: updated
      }
    });
  };

  const addSkill = (skill: string) => {
    if (skill.trim() && !formData.curriculum.skills.includes(skill.trim())) {
      setFormData({
        ...formData,
        curriculum: {
          ...formData.curriculum,
          skills: [...formData.curriculum.skills, skill.trim()]
        }
      });
    }
  };

  const removeSkill = (skill: string) => {
    setFormData({
      ...formData,
      curriculum: {
        ...formData.curriculum,
        skills: formData.curriculum.skills.filter(s => s !== skill)
      }
    });
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64String = event.target?.result as string;
        const base64Data = base64String.split(',')[1];
        
        const thumbnailUrl = await UploadEpisodeImage(base64Data);
        setFormData({ ...formData, thumbnailUrl });
        ShowAlert('Success', 'Thumbnail uploaded successfully');
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Failed to upload thumbnail:', error);
      ShowAlert('Error', 'Failed to upload thumbnail');
    }
  };

  const formatDuration = (seconds: number): string => {
    if (!seconds) return '00:00';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh',
        gap: '1rem'
      }}>
        <div style={{
          width: '48px',
          height: '48px',
          border: '4px solid #e5e7eb',
          borderTop: '4px solid #667eea',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <p style={{ fontSize: '1.125rem', color: '#6b7280' }}>
          Loading episode data...
        </p>
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: '100vh',
      background: '#f9fafb'
    }}>
      {/* Header */}
      <div style={{
        background: 'white',
        borderBottom: '1px solid #e5e7eb',
        position: 'sticky',
        top: 0,
        zIndex: 10,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '1rem 2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <button
              onClick={() => navigate('/episodes')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.5rem 1rem',
                background: 'transparent',
                border: 'none',
                color: '#6b7280',
                fontSize: '0.875rem',
                cursor: 'pointer',
                borderRadius: '0.5rem',
                transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => { 
                e.currentTarget.style.backgroundColor = '#f3f4f6';
                e.currentTarget.style.color = '#374151'; 
              }}
              onMouseOut={(e) => { 
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#6b7280'; 
              }}
            >
              <ArrowLeft size={20} />
              Back to Episodes
            </button>
            
            <div>
              <h1 style={{ 
                fontSize: '1.5rem', 
                fontWeight: '700',
                margin: 0,
                color: '#111827'
              }}>
                Edit Episode
              </h1>
              <p style={{
                fontSize: '0.875rem',
                color: '#6b7280',
                margin: '0.25rem 0 0 0'
              }}>
                Update episode information and settings
              </p>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              onClick={() => navigate('/episodes')}
              style={{
                padding: '0.625rem 1.25rem',
                background: 'white',
                color: '#374151',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
                fontSize: '0.875rem',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
              onMouseOver={(e) => { 
                e.currentTarget.style.backgroundColor = '#f9fafb';
                e.currentTarget.style.borderColor = '#d1d5db';
              }}
              onMouseOut={(e) => { 
                e.currentTarget.style.backgroundColor = 'white';
                e.currentTarget.style.borderColor = '#e5e7eb';
              }}
            >
              <X size={18} />
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSaving}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.625rem 1.5rem',
                background: isSaving ? '#9ca3af' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '0.5rem',
                fontSize: '0.875rem',
                fontWeight: '500',
                cursor: isSaving ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseOver={(e) => { 
                if (!isSaving) {
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(102, 126, 234, 0.4)';
                }
              }}
              onMouseOut={(e) => { 
                if (!isSaving) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.3)';
                }
              }}
            >
              {isSaving ? (
                <>
                  <div style={{
                    width: '16px',
                    height: '16px',
                    border: '2px solid rgba(255, 255, 255, 0.3)',
                    borderTop: '2px solid white',
                    borderRadius: '50%',
                    animation: 'spin 0.8s linear infinite'
                  }} />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem'
      }}>
        {/* Tabs */}
        <div style={{
          background: 'white',
          borderRadius: '0.75rem',
          padding: '0.5rem',
          marginBottom: '2rem',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          display: 'flex',
          gap: '0.25rem'
        }}>
          {[
            { id: 'basic', label: 'Basic Information', icon: FileText },
            { id: 'media', label: 'Media & Content', icon: Video },
            { id: 'curriculum', label: 'Curriculum & Learning', icon: BookOpen },
            { id: 'settings', label: 'Settings & Publishing', icon: Settings }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1rem',
                background: activeTab === tab.id 
                  ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                  : 'transparent',
                color: activeTab === tab.id ? 'white' : '#6b7280',
                border: 'none',
                borderRadius: '0.5rem',
                fontSize: '0.875rem',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseOver={(e) => {
                if (activeTab !== tab.id) {
                  e.currentTarget.style.backgroundColor = '#f3f4f6';
                  e.currentTarget.style.color = '#374151';
                }
              }}
              onMouseOut={(e) => {
                if (activeTab !== tab.id) {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = '#6b7280';
                }
              }}
            >
              {React.createElement(tab.icon, { size: 18 })}
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {/* Basic Information Tab */}
          {activeTab === 'basic' && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1fr',
              gap: '2rem'
            }}>
              {/* Left Column */}
              <div>
                <div style={{
                  background: 'white',
                  borderRadius: '0.75rem',
                  padding: '2rem',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }}>
                  <h2 style={{
                    fontSize: '1.125rem',
                    fontWeight: '600',
                    marginBottom: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <BookOpen size={20} color="#667eea" />
                    Episode Details
                  </h2>

                  {/* Title */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{
                      display: 'block',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      Episode Title <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Enter an engaging episode title"
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        border: `2px solid ${formErrors.title ? '#dc2626' : '#e5e7eb'}`,
                        borderRadius: '0.5rem',
                        fontSize: '1rem',
                        outline: 'none',
                        transition: 'all 0.2s ease',
                        background: '#f9fafb'
                      }}
                      onFocus={(e) => { 
                        if (!formErrors.title) {
                          e.target.style.borderColor = '#667eea';
                          e.target.style.background = 'white';
                        }
                      }}
                      onBlur={(e) => { 
                        if (!formErrors.title) {
                          e.target.style.borderColor = '#e5e7eb';
                          e.target.style.background = '#f9fafb';
                        }
                      }}
                    />
                    {formErrors.title && (
                      <p style={{ 
                        marginTop: '0.375rem', 
                        color: '#dc2626', 
                        fontSize: '0.875rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}>
                        <AlertCircle size={14} />
                        {formErrors.title}
                      </p>
                    )}
                  </div>

                  {/* Description */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{
                      display: 'block',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      Description <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <div style={{
                      border: `2px solid ${formErrors.description ? '#dc2626' : '#e5e7eb'}`,
                      borderRadius: '0.5rem',
                      overflow: 'hidden',
                      transition: 'border-color 0.2s ease'
                    }}>
                      <RichTextEditor
                        value={formData.description}
                        onChange={(value) => setFormData({ ...formData, description: value })}
                        placeholder="Provide a detailed description of what students will learn..."
                      />
                    </div>
                    {formErrors.description && (
                      <p style={{ 
                        marginTop: '0.375rem', 
                        color: '#dc2626', 
                        fontSize: '0.875rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}>
                        <AlertCircle size={14} />
                        {formErrors.description}
                      </p>
                    )}
                  </div>

                  {/* Tags */}
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      Tags
                    </label>
                    <div style={{ 
                      display: 'flex', 
                      gap: '0.5rem', 
                      marginBottom: '0.75rem' 
                    }}>
                      <input
                        type="text"
                        value={formData.newTag}
                        onChange={(e) => setFormData({ ...formData, newTag: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddTag();
                          }
                        }}
                        placeholder="Add relevant tags"
                        style={{
                          flex: 1,
                          padding: '0.625rem 1rem',
                          border: '2px solid #e5e7eb',
                          borderRadius: '0.5rem',
                          fontSize: '0.875rem',
                          outline: 'none',
                          background: '#f9fafb',
                          transition: 'all 0.2s ease'
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#667eea';
                          e.target.style.background = 'white';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#e5e7eb';
                          e.target.style.background = '#f9fafb';
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleAddTag}
                        style={{
                          padding: '0.625rem 1rem',
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '0.5rem',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}
                        onMouseOver={(e) => {
                          e.currentTarget.style.transform = 'translateY(-1px)';
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.3)';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.boxShadow = 'none';
                        }}
                      >
                        <Plus size={16} />
                        Add
                      </button>
                    </div>
                    <div style={{ 
                      display: 'flex', 
                      flexWrap: 'wrap', 
                      gap: '0.5rem' 
                    }}>
                      {formData.tags.map((tag, index) => (
                        <span
                          key={index}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.375rem 0.75rem',
                            background: 'linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)',
                            color: '#4338ca',
                            borderRadius: '9999px',
                            fontSize: '0.875rem',
                            fontWeight: '500',
                            border: '1px solid #c7d2fe'
                          }}
                        >
                          <Tag size={14} />
                          {tag}
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              cursor: 'pointer',
                              padding: '0.125rem',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              transition: 'background 0.2s ease'
                            }}
                            onMouseOver={(e) => {
                              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.1)';
                            }}
                            onMouseOut={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                          >
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div>
                <div style={{
                  background: 'white',
                  borderRadius: '0.75rem',
                  padding: '2rem',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                  marginBottom: '1.5rem'
                }}>
                  <h2 style={{
                    fontSize: '1.125rem',
                    fontWeight: '600',
                    marginBottom: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <Info size={20} color="#667eea" />
                    Course Assignment
                  </h2>

                  {/* Course Selection */}
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      Select Course <span style={{ color: '#dc2626' }}>*</span>
                    </label>
                    <select
                      value={formData.courseId}
                      onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        border: `2px solid ${formErrors.courseId ? '#dc2626' : '#e5e7eb'}`,
                        borderRadius: '0.5rem',
                        fontSize: '1rem',
                        outline: 'none',
                        background: '#f9fafb',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => { 
                        if (!formErrors.courseId) {
                          e.target.style.borderColor = '#667eea';
                          e.target.style.background = 'white';
                        }
                      }}
                      onBlur={(e) => { 
                        if (!formErrors.courseId) {
                          e.target.style.borderColor = '#e5e7eb';
                          e.target.style.background = '#f9fafb';
                        }
                      }}
                    >
                      <option value="">Choose a course</option>
                      {courses.map(course => (
                        <option key={course.id} value={course.id}>
                          {course.title}
                        </option>
                      ))}
                    </select>
                    {formErrors.courseId && (
                      <p style={{ 
                        marginTop: '0.375rem', 
                        color: '#dc2626', 
                        fontSize: '0.875rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}>
                        <AlertCircle size={14} />
                        {formErrors.courseId}
                      </p>
                    )}
                  </div>
                </div>

                {/* Quick Stats */}
                <div style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: '0.75rem',
                  padding: '1.5rem',
                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                  color: 'white'
                }}>
                  <h3 style={{
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    marginBottom: '1rem',
                    opacity: 0.9
                  }}>
                    Quick Info
                  </h3>
                  <div style={{ display: 'grid', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.875rem', opacity: 0.8 }}>Episode Order</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>
                        #{formData.order || 0}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.875rem', opacity: 0.8 }}>Duration</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>
                        {formatDuration(formData.duration)}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.875rem', opacity: 0.8 }}>Status</span>
                      <span style={{ 
                        fontSize: '0.875rem', 
                        fontWeight: '600',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}>
                        {formData.isPublished ? (
                          <>
                            <CheckCircle size={14} />
                            Published
                          </>
                        ) : (
                          <>
                            <AlertCircle size={14} />
                            Draft
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Media & Content Tab */}
          {activeTab === 'media' && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '2rem'
            }}>
              {/* Video Preview Section */}
              {formData.videoUrl && (
                <div style={{
                  background: 'white',
                  borderRadius: '0.75rem',
                  padding: '2rem',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }}>
                  <h2 style={{
                    fontSize: '1.125rem',
                    fontWeight: '600',
                    marginBottom: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <Monitor size={20} color="#667eea" />
                    Video Preview
                  </h2>
                  
                  <div style={{
                    position: 'relative',
                    width: '100%',
                    maxWidth: '800px',
                    margin: '0 auto',
                    aspectRatio: '16/9',
                    background: '#000',
                    borderRadius: '0.75rem',
                    overflow: 'hidden'
                  }}>
                    <video
                      controls
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain'
                      }}
                      poster={formData.thumbnailUrl}
                    >
                      <source src={formData.videoUrl} type="video/mp4" />
                      {formData.subtitles.map((subtitle, index) => (
                        <track
                          key={index}
                          kind="subtitles"
                          src={subtitle.url}
                          srcLang={subtitle.languageCode}
                          label={subtitle.language}
                          default={subtitle.isDefault}
                        />
                      ))}
                      Your browser does not support the video tag.
                    </video>
                  </div>
                </div>
              )}

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '2rem'
              }}>
                {/* Video Management */}
                <div style={{
                  background: 'white',
                  borderRadius: '0.75rem',
                  padding: '2rem',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }}>
                  <h2 style={{
                    fontSize: '1.125rem',
                    fontWeight: '600',
                    marginBottom: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <Video size={20} color="#667eea" />
                    Video Management
                  </h2>

                  {/* Current Video */}
                  {formData.videoUrl && (
                    <div style={{
                      marginBottom: '1.5rem',
                      padding: '1rem',
                      background: '#f0f9ff',
                      border: '1px solid #e0f2fe',
                      borderRadius: '0.5rem'
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        marginBottom: '0.5rem'
                      }}>
                        <CheckCircle size={20} color="#0ea5e9" />
                        <p style={{ fontSize: '0.875rem', fontWeight: '500', color: '#0c4a6e' }}>
                          Current Video
                        </p>
                      </div>
                      <p style={{ 
                        fontSize: '0.75rem', 
                        color: '#0369a1',
                        wordBreak: 'break-all'
                      }}>
                        {formData.videoUrl}
                      </p>
                    </div>
                  )}

                  {/* Video URL Input */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{
                      display: 'block',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      {formData.videoUrl ? 'Replace Video URL' : 'Video URL'}
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Video size={20} style={{
                        position: 'absolute',
                        left: '1rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#6b7280'
                      }} />
                      <input
                        type="text"
                        value={formData.videoUrl}
                        onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                        placeholder="https://example.com/video.mp4"
                        style={{
                          width: '100%',
                          padding: '0.75rem 1rem 0.75rem 3rem',
                          border: '2px solid #e5e7eb',
                          borderRadius: '0.5rem',
                          fontSize: '0.875rem',
                          outline: 'none',
                          background: '#f9fafb',
                          transition: 'all 0.2s ease'
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#667eea';
                          e.target.style.background = 'white';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#e5e7eb';
                          e.target.style.background = '#f9fafb';
                        }}
                      />
                    </div>
                    <p style={{
                      marginTop: '0.375rem',
                      fontSize: '0.75rem',
                      color: '#6b7280'
                    }}>
                      Supports HLS (.m3u8), MP4, WebM, and other video formats
                    </p>
                  </div>

                  {/* Duration */}
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      Duration (seconds)
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Clock size={20} style={{
                        position: 'absolute',
                        left: '1rem',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#6b7280'
                      }} />
                      <input
                        type="number"
                        value={formData.duration}
                        onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 0 })}
                        placeholder="0"
                        style={{
                          width: '100%',
                          padding: '0.75rem 1rem 0.75rem 3rem',
                          border: '2px solid #e5e7eb',
                          borderRadius: '0.5rem',
                          fontSize: '0.875rem',
                          outline: 'none',
                          background: '#f9fafb',
                          transition: 'all 0.2s ease'
                        }}
                        onFocus={(e) => {
                          e.target.style.borderColor = '#667eea';
                          e.target.style.background = 'white';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#e5e7eb';
                          e.target.style.background = '#f9fafb';
                        }}
                      />
                    </div>
                    {formData.duration > 0 && (
                      <p style={{
                        marginTop: '0.375rem',
                        fontSize: '0.75rem',
                        color: '#6b7280'
                      }}>
                        Formatted: {formatDuration(formData.duration)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Thumbnail Section */}
                <div style={{
                  background: 'white',
                  borderRadius: '0.75rem',
                  padding: '2rem',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }}>
                  <h2 style={{
                    fontSize: '1.125rem',
                    fontWeight: '600',
                    marginBottom: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <ImageIcon size={20} color="#667eea" />
                    Thumbnail
                  </h2>

                  {formData.thumbnailUrl ? (
                    <div>
                      <div style={{
                        position: 'relative',
                        borderRadius: '0.75rem',
                        overflow: 'hidden',
                        marginBottom: '1rem',
                        background: '#f3f4f6',
                        aspectRatio: '16/9'
                      }}>
                        <img
                          src={formData.thumbnailUrl}
                          alt="Episode thumbnail"
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover'
                          }}
                        />
                        <div style={{
                          position: 'absolute',
                          top: '1rem',
                          right: '1rem',
                          display: 'flex',
                          gap: '0.5rem'
                        }}>
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, thumbnailUrl: '' })}
                            style={{
                              padding: '0.5rem',
                              background: 'rgba(0, 0, 0, 0.5)',
                              backdropFilter: 'blur(4px)',
                              color: 'white',
                              border: 'none',
                              borderRadius: '0.375rem',
                              cursor: 'pointer',
                              transition: 'background 0.2s ease'
                            }}
                            onMouseOver={(e) => {
                              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
                            }}
                            onMouseOut={(e) => {
                              e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{
                      border: '2px dashed #e5e7eb',
                      borderRadius: '0.75rem',
                      padding: '3rem',
                      textAlign: 'center',
                      background: '#f9fafb'
                    }}>
                      <ImageIcon size={48} color="#e5e7eb" style={{ margin: '0 auto 1rem' }} />
                      <p style={{
                        fontSize: '0.875rem',
                        color: '#6b7280',
                        marginBottom: '1rem'
                      }}>
                        No thumbnail uploaded
                      </p>
                    </div>
                  )}

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailUpload}
                    style={{ display: 'none' }}
                    id="thumbnail-upload"
                  />
                  <label
                    htmlFor="thumbnail-upload"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      width: '100%',
                      padding: '0.75rem 1.5rem',
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      marginTop: '1rem'
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.transform = 'translateY(-1px)';
                      e.currentTarget.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.3)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <Upload size={18} />
                    {formData.thumbnailUrl ? 'Replace Thumbnail' : 'Upload Thumbnail'}
                  </label>
                </div>
              </div>

              {/* Subtitles Section */}
              <div style={{
                background: 'white',
                borderRadius: '0.75rem',
                padding: '2rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1.5rem'
                }}>
                  <h2 style={{
                    fontSize: '1.125rem',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    margin: 0
                  }}>
                    <Globe size={20} color="#667eea" />
                    Multi-Language Subtitles
                  </h2>
                </div>

                {/* Language Selection Section */}
                <div style={{
                  marginBottom: '2rem',
                  padding: '1.5rem',
                  background: 'linear-gradient(135deg, #f0f4ff 0%, #e8edff 100%)',
                  borderRadius: '0.75rem',
                  border: '1px solid #e0e7ff'
                }}>
                  <h3 style={{
                    fontSize: '1rem',
                    fontWeight: '600',
                    marginBottom: '1rem',
                    color: '#4c1d95',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <Tag size={18} />
                    Step 1: Select Languages
                  </h3>
                  
                  <div style={{
                    display: 'flex',
                    gap: '0.75rem',
                    marginBottom: '1rem'
                  }}>
                    <select
                      onChange={(e) => {
                        if (e.target.value) {
                          const selectedLang = languageOptions.find(lang => lang.code === e.target.value);
                          if (selectedLang && !formData.subtitles.some(sub => sub.languageCode === e.target.value)) {
                            setFormData({
                              ...formData,
                              subtitles: [...formData.subtitles, {
                                language: selectedLang.name,
                                languageCode: selectedLang.code,
                                url: '',
                                filename: '',
                                isDefault: formData.subtitles.length === 0
                              }]
                            });
                          }
                          e.target.value = '';
                        }
                      }}
                      style={{
                        flex: 1,
                        padding: '0.75rem 1rem',
                        border: '2px solid #e0e7ff',
                        borderRadius: '0.5rem',
                        fontSize: '0.875rem',
                        background: 'white',
                        cursor: 'pointer'
                      }}
                    >
                      <option value="">Add a language...</option>
                      {languageOptions.map(lang => {
                        const isUsed = formData.subtitles.some(sub => sub.languageCode === lang.code);
                        return (
                          <option 
                            key={lang.code} 
                            value={lang.code}
                            disabled={isUsed}
                          >
                            {lang.name} {isUsed ? '(Already added)' : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  {/* Selected Languages */}
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                  }}>
                    {formData.subtitles.map((subtitle, index) => (
                      <div
                        key={index}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.5rem 0.75rem',
                          background: subtitle.url ? '#d1fae5' : '#fff',
                          color: subtitle.url ? '#065f46' : '#374151',
                          borderRadius: '9999px',
                          fontSize: '0.875rem',
                          fontWeight: '500',
                          border: subtitle.url ? '1px solid #6ee7b7' : '1px solid #e5e7eb'
                        }}
                      >
                        <Globe size={16} />
                        {subtitle.language}
                        {subtitle.isDefault && (
                          <span style={{
                            fontSize: '0.75rem',
                            background: '#fbbf24',
                            color: '#78350f',
                            padding: '0.125rem 0.375rem',
                            borderRadius: '9999px',
                            fontWeight: '600'
                          }}>
                            DEFAULT
                          </span>
                        )}
                        {subtitle.url && <CheckCircle size={14} color="#10b981" />}
                        <button
                          type="button"
                          onClick={() => handleRemoveSubtitle(index)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '0.125rem',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.2s ease'
                          }}
                          onMouseOver={(e) => {
                            e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.1)';
                          }}
                          onMouseOut={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                    {formData.subtitles.length === 0 && (
                      <p style={{
                        fontSize: '0.875rem',
                        color: '#6b7280',
                        fontStyle: 'italic'
                      }}>
                        No languages selected. Choose languages from the dropdown above.
                      </p>
                    )}
                  </div>
                </div>

                {/* File Upload Section */}
                {formData.subtitles.length > 0 && (
                  <div>
                    <h3 style={{
                      fontSize: '1rem',
                      fontWeight: '600',
                      marginBottom: '1rem',
                      color: '#4c1d95',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      <Upload size={18} />
                      Step 2: Upload Subtitle Files
                    </h3>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                      gap: '1rem'
                    }}>
                      {formData.subtitles.map((subtitle, index) => (
                        <div
                          key={index}
                          style={{
                            border: `2px solid ${subtitle.url ? '#10b981' : '#e5e7eb'}`,
                            borderRadius: '0.75rem',
                            padding: '1.25rem',
                            background: subtitle.url ? '#f0fdf4' : '#f9fafb',
                            transition: 'all 0.2s ease'
                          }}
                        >
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: '1rem'
                          }}>
                            <h4 style={{
                              fontSize: '0.875rem',
                              fontWeight: '600',
                              margin: 0,
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.5rem',
                              color: subtitle.url ? '#065f46' : '#374151'
                            }}>
                              <Globe size={16} />
                              {subtitle.language}
                            </h4>
                            <label style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.5rem',
                              fontSize: '0.75rem',
                              color: '#374151',
                              cursor: 'pointer'
                            }}>
                              <input
                                type="checkbox"
                                checked={subtitle.isDefault}
                                onChange={(e) => handleSubtitleChange(index, 'isDefault', e.target.checked)}
                                style={{ margin: 0 }}
                              />
                              Default
                            </label>
                          </div>

                          {subtitle.url ? (
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              padding: '0.75rem',
                              background: 'white',
                              borderRadius: '0.5rem',
                              border: '1px solid #d1fae5'
                            }}>
                              <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                flex: 1
                              }}>
                                <CheckCircle size={18} color="#10b981" />
                                <div>
                                  <p style={{
                                    fontSize: '0.875rem',
                                    fontWeight: '500',
                                    color: '#065f46',
                                    margin: 0
                                  }}>
                                    {subtitle.filename || 'subtitle.srt'}
                                  </p>
                                  <p style={{
                                    fontSize: '0.75rem',
                                    color: '#6b7280',
                                    margin: 0
                                  }}>
                                    Ready for playback
                                  </p>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  handleSubtitleChange(index, 'url', '');
                                  handleSubtitleChange(index, 'filename', '');
                                }}
                                style={{
                                  padding: '0.375rem',
                                  background: '#fee2e2',
                                  color: '#dc2626',
                                  border: '1px solid #fecaca',
                                  borderRadius: '0.375rem',
                                  cursor: 'pointer',
                                  transition: 'all 0.2s ease'
                                }}
                                onMouseOver={(e) => {
                                  e.currentTarget.style.backgroundColor = '#fecaca';
                                }}
                                onMouseOut={(e) => {
                                  e.currentTarget.style.backgroundColor = '#fee2e2';
                                }}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ) : (
                            <div>
                              <input
                                type="file"
                                accept=".srt"
                                id={`subtitle-upload-${index}`}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleSubtitleFileUpload(index, file);
                                }}
                                style={{ display: 'none' }}
                              />
                              <label
                                htmlFor={`subtitle-upload-${index}`}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: '0.5rem',
                                  width: '100%',
                                  padding: '0.75rem',
                                  background: 'white',
                                  color: '#374151',
                                  border: '2px dashed #e5e7eb',
                                  borderRadius: '0.5rem',
                                  fontSize: '0.875rem',
                                  cursor: 'pointer',
                                  transition: 'all 0.2s ease'
                                }}
                                onMouseOver={(e) => {
                                  e.currentTarget.style.borderColor = '#667eea';
                                  e.currentTarget.style.color = '#667eea';
                                  e.currentTarget.style.backgroundColor = '#f0f4ff';
                                }}
                                onMouseOut={(e) => {
                                  e.currentTarget.style.borderColor = '#e5e7eb';
                                  e.currentTarget.style.color = '#374151';
                                  e.currentTarget.style.backgroundColor = 'white';
                                }}
                              >
                                <Upload size={16} />
                                Upload .srt file
                              </label>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Progress Summary */}
                {formData.subtitles.length > 0 && (
                  <div style={{
                    marginTop: '1.5rem',
                    padding: '1rem',
                    background: '#f3f4f6',
                    borderRadius: '0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div>
                      <p style={{
                        fontSize: '0.875rem',
                        fontWeight: '500',
                        color: '#374151',
                        margin: 0
                      }}>
                        Subtitle Progress
                      </p>
                      <p style={{
                        fontSize: '0.75rem',
                        color: '#6b7280',
                        margin: '0.25rem 0 0 0'
                      }}>
                        {formData.subtitles.filter(s => s.url).length} of {formData.subtitles.length} languages completed
                      </p>
                    </div>
                    <div style={{
                      width: '200px',
                      height: '8px',
                      background: '#e5e7eb',
                      borderRadius: '9999px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        width: `${(formData.subtitles.filter(s => s.url).length / formData.subtitles.length) * 100}%`,
                        height: '100%',
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        transition: 'width 0.3s ease'
                      }} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Curriculum & Learning Tab */}
          {activeTab === 'curriculum' && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: '2rem'
            }}>
              {/* Learning Objectives & Prerequisites */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '2rem'
              }}>
                {/* Learning Objectives */}
                <div style={{
                  background: 'white',
                  borderRadius: '0.75rem',
                  padding: '2rem',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '1.5rem'
                  }}>
                    <h2 style={{
                      fontSize: '1.125rem',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      margin: 0
                    }}>
                      <CheckCircle size={20} color="#667eea" />
                      Learning Objectives
                    </h2>
                    <button
                      type="button"
                      onClick={addLearningObjective}
                      style={{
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
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <Plus size={16} />
                      Add Objective
                    </button>
                  </div>

                  {formData.curriculum.learningObjectives.length === 0 ? (
                    <div style={{
                      border: '2px dashed #e5e7eb',
                      borderRadius: '0.75rem',
                      padding: '2rem',
                      textAlign: 'center',
                      background: '#f9fafb'
                    }}>
                      <CheckCircle size={48} color="#e5e7eb" style={{ margin: '0 auto 1rem' }} />
                      <p style={{
                        fontSize: '0.875rem',
                        color: '#6b7280',
                        marginBottom: '0.5rem'
                      }}>
                        No learning objectives defined
                      </p>
                      <p style={{
                        fontSize: '0.75rem',
                        color: '#9ca3af'
                      }}>
                        Add objectives to help students understand what they'll learn
                      </p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {formData.curriculum.learningObjectives.map((objective, index) => (
                        <div
                          key={index}
                          style={{
                            display: 'flex',
                            gap: '0.75rem',
                            alignItems: 'flex-start',
                            padding: '1rem',
                            border: '1px solid #e5e7eb',
                            borderRadius: '0.5rem',
                            background: '#f9fafb'
                          }}
                        >
                          <span style={{
                            minWidth: '1.5rem',
                            height: '1.5rem',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.75rem',
                            fontWeight: '600',
                            marginTop: '0.125rem'
                          }}>
                            {index + 1}
                          </span>
                          <textarea
                            value={objective}
                            onChange={(e) => updateLearningObjective(index, e.target.value)}
                            placeholder="What will students learn or be able to do?"
                            style={{
                              flex: 1,
                              padding: '0.5rem',
                              border: '1px solid #e5e7eb',
                              borderRadius: '0.375rem',
                              fontSize: '0.875rem',
                              outline: 'none',
                              background: 'white',
                              minHeight: '60px',
                              resize: 'vertical'
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => removeLearningObjective(index)}
                            style={{
                              padding: '0.375rem',
                              background: '#fee2e2',
                              color: '#dc2626',
                              border: '1px solid #fecaca',
                              borderRadius: '0.375rem',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Prerequisites */}
                <div style={{
                  background: 'white',
                  borderRadius: '0.75rem',
                  padding: '2rem',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '1.5rem'
                  }}>
                    <h2 style={{
                      fontSize: '1.125rem',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      margin: 0
                    }}>
                      <AlertCircle size={20} color="#667eea" />
                      Prerequisites
                    </h2>
                    <button
                      type="button"
                      onClick={addPrerequisite}
                      style={{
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
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <Plus size={16} />
                      Add Prerequisite
                    </button>
                  </div>

                  {formData.curriculum.prerequisites.length === 0 ? (
                    <div style={{
                      border: '2px dashed #e5e7eb',
                      borderRadius: '0.75rem',
                      padding: '2rem',
                      textAlign: 'center',
                      background: '#f9fafb'
                    }}>
                      <AlertCircle size={48} color="#e5e7eb" style={{ margin: '0 auto 1rem' }} />
                      <p style={{
                        fontSize: '0.875rem',
                        color: '#6b7280',
                        marginBottom: '0.5rem'
                      }}>
                        No prerequisites defined
                      </p>
                      <p style={{
                        fontSize: '0.75rem',
                        color: '#9ca3af'
                      }}>
                        Add prerequisites to help students prepare for this episode
                      </p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {formData.curriculum.prerequisites.map((prerequisite, index) => (
                        <div
                          key={index}
                          style={{
                            display: 'flex',
                            gap: '0.75rem',
                            alignItems: 'center',
                            padding: '1rem',
                            border: '1px solid #e5e7eb',
                            borderRadius: '0.5rem',
                            background: '#f9fafb'
                          }}
                        >
                          <input
                            value={prerequisite}
                            onChange={(e) => updatePrerequisite(index, e.target.value)}
                            placeholder="Required knowledge or skill"
                            style={{
                              flex: 1,
                              padding: '0.5rem',
                              border: '1px solid #e5e7eb',
                              borderRadius: '0.375rem',
                              fontSize: '0.875rem',
                              outline: 'none',
                              background: 'white'
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => removePrerequisite(index)}
                            style={{
                              padding: '0.375rem',
                              background: '#fee2e2',
                              color: '#dc2626',
                              border: '1px solid #fecaca',
                              borderRadius: '0.375rem',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Course Difficulty & Skills */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 2fr',
                gap: '2rem'
              }}>
                {/* Difficulty & Time */}
                <div style={{
                  background: 'white',
                  borderRadius: '0.75rem',
                  padding: '2rem',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }}>
                  <h2 style={{
                    fontSize: '1.125rem',
                    fontWeight: '600',
                    marginBottom: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <Clock size={20} color="#667eea" />
                    Episode Overview
                  </h2>

                  {/* Difficulty Level */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{
                      display: 'block',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      Difficulty Level
                    </label>
                    <select
                      value={formData.curriculum.difficulty}
                      onChange={(e) => setFormData({
                        ...formData,
                        curriculum: {
                          ...formData.curriculum,
                          difficulty: e.target.value as 'beginner' | 'intermediate' | 'advanced'
                        }
                      })}
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '0.5rem',
                        fontSize: '0.875rem',
                        outline: 'none',
                        background: '#f9fafb'
                      }}
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>

                  {/* Estimated Completion Time */}
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      Estimated Study Time (minutes)
                    </label>
                    <input
                      type="number"
                      value={formData.curriculum.estimatedCompletionTime}
                      onChange={(e) => setFormData({
                        ...formData,
                        curriculum: {
                          ...formData.curriculum,
                          estimatedCompletionTime: parseInt(e.target.value) || 0
                        }
                      })}
                      placeholder="0"
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '0.5rem',
                        fontSize: '0.875rem',
                        outline: 'none',
                        background: '#f9fafb'
                      }}
                    />
                    {formData.curriculum.estimatedCompletionTime > 0 && (
                      <p style={{
                        marginTop: '0.375rem',
                        fontSize: '0.75rem',
                        color: '#6b7280'
                      }}>
                        ≈ {Math.round(formData.curriculum.estimatedCompletionTime / 60 * 10) / 10} hours
                      </p>
                    )}
                  </div>
                </div>

                {/* Skills */}
                <div style={{
                  background: 'white',
                  borderRadius: '0.75rem',
                  padding: '2rem',
                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                }}>
                  <h2 style={{
                    fontSize: '1.125rem',
                    fontWeight: '600',
                    marginBottom: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <Tag size={20} color="#667eea" />
                    Skills & Competencies
                  </h2>

                  <div style={{ marginBottom: '1rem' }}>
                    <div style={{
                      display: 'flex',
                      gap: '0.5rem',
                      marginBottom: '0.75rem'
                    }}>
                      <input
                        type="text"
                        placeholder="Add a skill (e.g., JavaScript, Problem Solving)"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addSkill(e.currentTarget.value);
                            e.currentTarget.value = '';
                          }
                        }}
                        style={{
                          flex: 1,
                          padding: '0.625rem 1rem',
                          border: '2px solid #e5e7eb',
                          borderRadius: '0.5rem',
                          fontSize: '0.875rem',
                          outline: 'none',
                          background: '#f9fafb'
                        }}
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                          addSkill(input.value);
                          input.value = '';
                        }}
                        style={{
                          padding: '0.625rem 1rem',
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '0.5rem',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <div style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '0.5rem'
                    }}>
                      {formData.curriculum.skills.map((skill, index) => (
                        <span
                          key={index}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.375rem 0.75rem',
                            background: 'linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)',
                            color: '#4338ca',
                            borderRadius: '9999px',
                            fontSize: '0.875rem',
                            fontWeight: '500',
                            border: '1px solid #c7d2fe'
                          }}
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => removeSkill(skill)}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              cursor: 'pointer',
                              padding: '0.125rem',
                              borderRadius: '50%',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            <X size={14} />
                          </button>
                        </span>
                      ))}
                    </div>

                    {formData.curriculum.skills.length === 0 && (
                      <p style={{
                        fontSize: '0.875rem',
                        color: '#6b7280',
                        fontStyle: 'italic'
                      }}>
                        No skills added yet. Press Enter or click + to add skills.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Topics Covered */}
              <div style={{
                background: 'white',
                borderRadius: '0.75rem',
                padding: '2rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1.5rem'
                }}>
                  <h2 style={{
                    fontSize: '1.125rem',
                    fontWeight: '600',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    margin: 0
                  }}>
                    <BookOpen size={20} color="#667eea" />
                    Topics Covered
                  </h2>
                  <button
                    type="button"
                    onClick={addTopic}
                    style={{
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
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <Plus size={16} />
                    Add Topic
                  </button>
                </div>

                {formData.curriculum.topics.length === 0 ? (
                  <div style={{
                    border: '2px dashed #e5e7eb',
                    borderRadius: '0.75rem',
                    padding: '2rem',
                    textAlign: 'center',
                    background: '#f9fafb'
                  }}>
                    <BookOpen size={48} color="#e5e7eb" style={{ margin: '0 auto 1rem' }} />
                    <p style={{
                      fontSize: '0.875rem',
                      color: '#6b7280',
                      marginBottom: '0.5rem'
                    }}>
                      No topics defined
                    </p>
                    <p style={{
                      fontSize: '0.75rem',
                      color: '#9ca3af'
                    }}>
                      Break down the episode content into specific topics
                    </p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {formData.curriculum.topics.map((topic, index) => (
                      <div
                        key={index}
                        style={{
                          border: '1px solid #e5e7eb',
                          borderRadius: '0.75rem',
                          padding: '1.5rem',
                          background: '#f9fafb'
                        }}
                      >
                        <div style={{
                          display: 'grid',
                          gridTemplateColumns: '2fr 1fr auto',
                          gap: '1rem',
                          alignItems: 'start',
                          marginBottom: '1rem'
                        }}>
                          <input
                            value={topic.title}
                            onChange={(e) => updateTopic(index, 'title', e.target.value)}
                            placeholder="Topic title"
                            style={{
                              padding: '0.5rem',
                              border: '1px solid #e5e7eb',
                              borderRadius: '0.375rem',
                              fontSize: '0.875rem',
                              fontWeight: '500',
                              outline: 'none',
                              background: 'white'
                            }}
                          />
                          <div>
                            <input
                              type="number"
                              value={topic.estimatedTime}
                              onChange={(e) => updateTopic(index, 'estimatedTime', parseInt(e.target.value) || 0)}
                              placeholder="Minutes"
                              style={{
                                width: '100%',
                                padding: '0.5rem',
                                border: '1px solid #e5e7eb',
                                borderRadius: '0.375rem',
                                fontSize: '0.875rem',
                                outline: 'none',
                                background: 'white'
                              }}
                            />
                            <p style={{
                              fontSize: '0.75rem',
                              color: '#6b7280',
                              marginTop: '0.25rem'
                            }}>
                              Est. time (min)
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeTopic(index)}
                            style={{
                              padding: '0.375rem',
                              background: '#fee2e2',
                              color: '#dc2626',
                              border: '1px solid #fecaca',
                              borderRadius: '0.375rem',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <textarea
                          value={topic.description}
                          onChange={(e) => updateTopic(index, 'description', e.target.value)}
                          placeholder="Describe what will be covered in this topic"
                          style={{
                            width: '100%',
                            padding: '0.5rem',
                            border: '1px solid #e5e7eb',
                            borderRadius: '0.375rem',
                            fontSize: '0.875rem',
                            outline: 'none',
                            background: 'white',
                            minHeight: '60px',
                            resize: 'vertical'
                          }}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Settings & Publishing Tab */}
          {activeTab === 'settings' && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '2rem'
            }}>
              {/* Episode Settings */}
              <div style={{
                background: 'white',
                borderRadius: '0.75rem',
                padding: '2rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <h2 style={{
                  fontSize: '1.125rem',
                  fontWeight: '600',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <Settings size={20} color="#667eea" />
                  Episode Settings
                </h2>

                {/* Episode Order */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    marginBottom: '0.5rem',
                    color: '#374151'
                  }}>
                    Episode Order
                  </label>
                  <input
                    type="number"
                    value={formData.order}
                    onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                    min="0"
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      border: `2px solid ${formErrors.order ? '#dc2626' : '#e5e7eb'}`,
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                      outline: 'none',
                      background: '#f9fafb',
                      transition: 'all 0.2s ease'
                    }}
                    onFocus={(e) => { 
                      if (!formErrors.order) {
                        e.target.style.borderColor = '#667eea';
                        e.target.style.background = 'white';
                      }
                    }}
                    onBlur={(e) => { 
                      if (!formErrors.order) {
                        e.target.style.borderColor = '#e5e7eb';
                        e.target.style.background = '#f9fafb';
                      }
                    }}
                  />
                  {formErrors.order && (
                    <p style={{ 
                      marginTop: '0.375rem', 
                      color: '#dc2626', 
                      fontSize: '0.875rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}>
                      <AlertCircle size={14} />
                      {formErrors.order}
                    </p>
                  )}
                </div>

                {/* Duration */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    marginBottom: '0.5rem',
                    color: '#374151'
                  }}>
                    Duration (seconds)
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Clock size={20} style={{
                      position: 'absolute',
                      left: '1rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: '#6b7280'
                    }} />
                    <input
                      type="number"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 0 })}
                      min="0"
                      style={{
                        width: '100%',
                        padding: '0.75rem 1rem 0.75rem 3rem',
                        border: '2px solid #e5e7eb',
                        borderRadius: '0.5rem',
                        fontSize: '1rem',
                        outline: 'none',
                        background: '#f9fafb',
                        transition: 'all 0.2s ease'
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = '#667eea';
                        e.target.style.background = 'white';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = '#e5e7eb';
                        e.target.style.background = '#f9fafb';
                      }}
                    />
                  </div>
                  <p style={{
                    marginTop: '0.375rem',
                    fontSize: '0.75rem',
                    color: '#6b7280'
                  }}>
                    Formatted as: {formatDuration(formData.duration)}
                  </p>
                </div>
              </div>

              {/* Publishing Options */}
              <div style={{
                background: 'white',
                borderRadius: '0.75rem',
                padding: '2rem',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <h2 style={{
                  fontSize: '1.125rem',
                  fontWeight: '600',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <Globe size={20} color="#667eea" />
                  Publishing Options
                </h2>

                <div style={{ display: 'grid', gap: '1rem' }}>
                  {/* Free Episode Toggle */}
                  <div style={{
                    padding: '1rem',
                    background: formData.isFree ? '#d1fae5' : '#f3f4f6',
                    border: `2px solid ${formData.isFree ? '#86efac' : '#e5e7eb'}`,
                    borderRadius: '0.5rem',
                    transition: 'all 0.2s ease'
                  }}>
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        {formData.isFree ? 
                          <Unlock size={20} color="#059669" /> : 
                          <Lock size={20} color="#6b7280" />
                        }
                        <div>
                          <p style={{ 
                            fontSize: '0.875rem', 
                            fontWeight: '500',
                            color: '#111827'
                          }}>
                            Free Episode
                          </p>
                          <p style={{ 
                            fontSize: '0.75rem', 
                            color: '#6b7280',
                            marginTop: '0.125rem'
                          }}>
                            Allow non-enrolled users to view this episode
                          </p>
                        </div>
                      </div>
                      <div style={{
                        position: 'relative',
                        width: '48px',
                        height: '24px',
                        background: formData.isFree ? '#10b981' : '#e5e7eb',
                        borderRadius: '9999px',
                        transition: 'background 0.2s ease',
                        cursor: 'pointer'
                      }}>
                        <input
                          type="checkbox"
                          checked={formData.isFree}
                          onChange={(e) => setFormData({ ...formData, isFree: e.target.checked })}
                          style={{
                            position: 'absolute',
                            opacity: 0,
                            width: '100%',
                            height: '100%',
                            cursor: 'pointer'
                          }}
                        />
                        <div style={{
                          position: 'absolute',
                          top: '2px',
                          left: formData.isFree ? '26px' : '2px',
                          width: '20px',
                          height: '20px',
                          background: 'white',
                          borderRadius: '50%',
                          transition: 'left 0.2s ease',
                          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                        }} />
                      </div>
                    </label>
                  </div>

                  {/* Published Toggle */}
                  <div style={{
                    padding: '1rem',
                    background: formData.isPublished ? '#d1fae5' : '#f3f4f6',
                    border: `2px solid ${formData.isPublished ? '#86efac' : '#e5e7eb'}`,
                    borderRadius: '0.5rem',
                    transition: 'all 0.2s ease'
                  }}>
                    <label style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        {formData.isPublished ? 
                          <Eye size={20} color="#059669" /> : 
                          <EyeOff size={20} color="#6b7280" />
                        }
                        <div>
                          <p style={{ 
                            fontSize: '0.875rem', 
                            fontWeight: '500',
                            color: '#111827'
                          }}>
                            Published
                          </p>
                          <p style={{ 
                            fontSize: '0.75rem', 
                            color: '#6b7280',
                            marginTop: '0.125rem'
                          }}>
                            Make this episode visible to enrolled students
                          </p>
                        </div>
                      </div>
                      <div style={{
                        position: 'relative',
                        width: '48px',
                        height: '24px',
                        background: formData.isPublished ? '#10b981' : '#e5e7eb',
                        borderRadius: '9999px',
                        transition: 'background 0.2s ease',
                        cursor: 'pointer'
                      }}>
                        <input
                          type="checkbox"
                          checked={formData.isPublished}
                          onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                          style={{
                            position: 'absolute',
                            opacity: 0,
                            width: '100%',
                            height: '100%',
                            cursor: 'pointer'
                          }}
                        />
                        <div style={{
                          position: 'absolute',
                          top: '2px',
                          left: formData.isPublished ? '26px' : '2px',
                          width: '20px',
                          height: '20px',
                          background: 'white',
                          borderRadius: '50%',
                          transition: 'left 0.2s ease',
                          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
                        }} />
                      </div>
                    </label>
                  </div>
                </div>

                {/* Status Message */}
                <div style={{
                  marginTop: '1.5rem',
                  padding: '1rem',
                  background: formData.isPublished ? '#f0fdf4' : '#fef3c7',
                  border: `1px solid ${formData.isPublished ? '#bbf7d0' : '#fde047'}`,
                  borderRadius: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  {formData.isPublished ? 
                    <CheckCircle size={16} color="#059669" /> : 
                    <AlertCircle size={16} color="#d97706" />
                  }
                  <p style={{
                    fontSize: '0.875rem',
                    color: formData.isPublished ? '#059669' : '#d97706'
                  }}>
                    {formData.isPublished 
                      ? 'This episode is live and visible to students'
                      : 'This episode is in draft mode and not visible to students'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default EpisodeEdit;