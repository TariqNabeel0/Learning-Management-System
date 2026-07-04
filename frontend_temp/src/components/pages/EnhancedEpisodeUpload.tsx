import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Upload, Video, Settings, FileText, 
  Check, AlertCircle, Loader, Globe, Lock, Unlock,
  X, Plus, Trash2, Languages, Subtitles, Monitor,
  FileVideo, ArrowRight, HelpCircle, Cloud, Headphones, 
  FileAudio, ImageIcon, Download, Edit, CheckCircle,
  Calendar, Save, Zap, Cpu
} from 'lucide-react';
import RichTextEditor from '../common/RichTextEditor';
import VideoProcessingStatus from './VideoProcessingStatus';
import {
  ShowAlert,
  ValidateVideoUpload,
  GetSupportedVideoQualities,
  CreateEpisode,
  GetCourses
} from '../../../wailsjs/go/main/App';

interface Course {
  id: string;
  title: string;
  category: string;
}

interface VideoMetadata {
  duration: string;
  size: string;
  resolution: string;
  format: string;
}

interface VideoQuality {
  width: number;
  height: number;
  video_bitrate: string;
  audio_bitrate: string;
}

const EnhancedEpisodeUpload: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const subtitleInputRef = useRef<HTMLInputElement>(null);
  
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [videoMetadata, setVideoMetadata] = useState<VideoMetadata | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [courses, setCourses] = useState<Course[]>([]);
  const [supportedQualities, setSupportedQualities] = useState<{[key: string]: VideoQuality}>({});
  const [processingVideoId, setProcessingVideoId] = useState<string | null>(null);
  
  // Supported file types
  const SUPPORTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/mov', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];
  const SUPPORTED_SUBTITLE_TYPES = ['text/plain', 'application/x-subrip', '.srt', '.vtt'];
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    courseId: '',
    videoFile: null as File | null,
    thumbnailFile: null as File | null,
    duration: 0,
    order: 0,
    isFree: false,
    isPublished: false,
    // Video Processing Options
    generateHLS: true,
    qualities: ['720p', '1080p'] as string[],
    enableAdaptive: true,
    extractAudio: false,
    thumbnailTime: '00:00:10',
    subtitles: [] as { file: File; language: string; content?: string }[]
  });

  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({});
  const [validationResult, setValidationResult] = useState<any>(null);

  // Load courses and supported qualities on component mount
  useEffect(() => {
    loadCourses();
    loadSupportedQualities();
  }, []);

  // Cleanup effect for object URLs
  useEffect(() => {
    return () => {
      if (videoPreview) {
        URL.revokeObjectURL(videoPreview);
      }
      if (thumbnailPreview) {
        URL.revokeObjectURL(thumbnailPreview);
      }
    };
  }, []);

  const loadCourses = async () => {
    try {
      const result = await GetCourses({
        page: 1,
        page_size: 100,
        search: '',
        category_id: '',
        status: '',
        featured: undefined,
        order_by: 'created_at',
        order: 'desc'
      });
      setCourses(result.data || []);
    } catch (error) {
      console.error('Failed to load courses:', error);
      ShowAlert('Error', 'Failed to load courses');
    }
  };

  const loadSupportedQualities = async () => {
    try {
      const qualities = await GetSupportedVideoQualities();
      setSupportedQualities(qualities);
    } catch (error) {
      console.error('Failed to load supported qualities:', error);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleVideoFile(e.dataTransfer.files[0]);
    }
  };

  const handleVideoFile = async (file: File) => {
    if (!SUPPORTED_VIDEO_TYPES.includes(file.type)) {
      setFormErrors({ ...formErrors, videoFile: 'Unsupported video format' });
      return;
    }

    if (file.size > 2 * 1024 * 1024 * 1024) { // 2GB limit
      setFormErrors({ ...formErrors, videoFile: 'Video file size exceeds 2GB limit' });
      return;
    }

    setFormData({ ...formData, videoFile: file });
    setFormErrors({ ...formErrors, videoFile: '' });

    // Create preview
    const videoUrl = URL.createObjectURL(file);
    setVideoPreview(videoUrl);

    // Extract metadata
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      setVideoMetadata({
        duration: `${Math.floor(video.duration / 60)}:${Math.floor(video.duration % 60).toString().padStart(2, '0')}`,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        resolution: `${video.videoWidth}x${video.videoHeight}`,
        format: file.type.split('/')[1].toUpperCase()
      });
      setFormData(prev => ({ ...prev, duration: Math.floor(video.duration) }));
    };
    video.src = videoUrl;
  };

  const handleSubtitleFile = async (files: FileList) => {
    const newSubtitles = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > 1024 * 1024) { // 1MB limit for subtitles
        ShowAlert('Error', `Subtitle file ${file.name} is too large (max 1MB)`);
        continue;
      }

      // Read file content
      const content = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = reject;
        reader.readAsText(file);
      });

      // Extract language from filename (e.g., "subtitles_en.srt" -> "en")
      const filename = file.name.toLowerCase();
      let language = 'en'; // default
      const langMatch = filename.match(/[_-]([a-z]{2})\./) || filename.match(/([a-z]{2})\.srt/);
      if (langMatch) {
        language = langMatch[1];
      }

      newSubtitles.push({ file, language, content });
    }

    setFormData(prev => ({
      ...prev,
      subtitles: [...prev.subtitles, ...newSubtitles]
    }));
  };

  const validateForm = async (): Promise<boolean> => {
    const errors: {[key: string]: string} = {};
    
    if (!formData.title.trim()) {
      errors.title = 'Title is required';
    } else if (formData.title.length < 3) {
      errors.title = 'Title must be at least 3 characters';
    }
    
    if (!formData.courseId) {
      errors.courseId = 'Please select a course';
    }
    
    if (!formData.videoFile) {
      errors.videoFile = 'Please upload a video file';
    }

    setFormErrors(errors);

    // Validate with Go backend
    if (Object.keys(errors).length === 0 && formData.videoFile) {
      try {
        const validation = await ValidateVideoUpload(
          formData.title,
          formData.videoFile.name,
          formData.courseId,
          formData.order
        );
        setValidationResult(validation);
        
        if (!validation.isValid) {
          ShowAlert('Validation Error', validation.errors.join('\n'));
          return false;
        }
      } catch (error) {
        console.error('Validation error:', error);
        ShowAlert('Error', 'Failed to validate video upload');
        return false;
      }
    }

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!(await validateForm())) {
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      // Prepare form data for Go backend
      const episodeData = {
        courseId: formData.courseId,
        title: formData.title,
        description: formData.description,
        videoUrl: '', // Will be set after processing
        thumbnailUrl: '', // Will be set after processing
        duration: formData.duration,
        order: formData.order,
        episodeType: 'video',
        content: '',
        resources: [],
        isFree: formData.isFree,
        isPublished: false // Keep as draft until processing completes
      };

      // Create episode record
      const episode = await CreateEpisode(episodeData);
      
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // TODO: In a real implementation, you would:
      // 1. Upload the video file to a temporary location
      // 2. Create a VideoUploadRequest with all the form data
      // 3. Call the ProcessVideoUpload method from Go backend
      // 4. Get back a processing job ID to monitor
      
      // For now, simulate the process
      setTimeout(() => {
        clearInterval(progressInterval);
        setUploadProgress(100);
        setIsUploading(false);
        setIsProcessing(true);
        // setProcessingVideoId('mock-video-id-' + Date.now());
        
        // Show success message
        ShowAlert('Success', 'Video uploaded successfully! Processing will begin shortly.');
        
        // Navigate to episodes page after a delay
        setTimeout(() => {
          navigate('/episodes');
        }, 2000);
      }, 2000);

    } catch (error) {
      console.error('Upload failed:', error);
      setIsUploading(false);
      ShowAlert('Error', error instanceof Error ? error.message : 'Failed to upload video');
    }
  };

  const handleProcessingComplete = (result: any) => {
    setIsProcessing(false);
    ShowAlert('Success', 'Video processing completed successfully!');
    
    // Navigate to episodes page
    setTimeout(() => {
      navigate('/episodes');
    }, 1000);
  };

  const handleProcessingCancel = () => {
    setIsProcessing(false);
    setProcessingVideoId(null);
  };

  // If video is being processed, show processing status
  if (isProcessing && processingVideoId) {
    return (
      <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ marginBottom: '2rem' }}>
          <button
            onClick={() => navigate('/episodes')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              background: 'none',
              border: 'none',
              color: '#6b7280',
              cursor: 'pointer',
              fontSize: '0.875rem'
            }}
          >
            <ArrowLeft size={16} />
            Back to Episodes
          </button>
        </div>

        <VideoProcessingStatus
          videoId={processingVideoId}
          onComplete={handleProcessingComplete}
          onCancel={handleProcessingCancel}
        />
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '2rem 1rem'
    }}>
      <div style={{
        maxWidth: '800px',
        margin: '0 auto',
        background: 'white',
        borderRadius: '1rem',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        overflow: 'hidden'
      }}>
        {/* Header */}
        <div style={{
          padding: '2rem',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <button
              onClick={() => navigate('/episodes')}
              style={{
                background: 'rgba(255, 255, 255, 0.2)',
                border: 'none',
                borderRadius: '0.5rem',
                padding: '0.5rem',
                color: 'white',
                cursor: 'pointer'
              }}
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '700' }}>
                Upload New Episode
              </h1>
              <p style={{ margin: '0.25rem 0 0', opacity: 0.9, fontSize: '0.875rem' }}>
                Enhanced with Go-powered video processing
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Zap size={16} />
              <span style={{ fontSize: '0.875rem' }}>Powered by Go + FFmpeg</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Cpu size={16} />
              <span style={{ fontSize: '0.875rem' }}>HLS Processing</span>
            </div>
          </div>
        </div>

        <div style={{ padding: '2rem' }}>
          {/* Video Upload Section */}
          <div style={{ marginBottom: '2rem' }}>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '600',
              marginBottom: '0.5rem',
              color: '#374151'
            }}>
              Video File *
            </label>
            
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: `2px dashed ${dragActive ? '#667eea' : '#d1d5db'}`,
                borderRadius: '0.5rem',
                padding: '3rem 2rem',
                textAlign: 'center',
                cursor: 'pointer',
                background: dragActive ? '#f0f4ff' : '#f9fafb',
                transition: 'all 0.2s ease'
              }}
            >
              {videoPreview ? (
                <div>
                  <video
                    src={videoPreview}
                    style={{
                      width: '100%',
                      maxWidth: '400px',
                      height: '200px',
                      objectFit: 'cover',
                      borderRadius: '0.5rem',
                      marginBottom: '1rem'
                    }}
                    controls
                  />
                  {videoMetadata && (
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
                      gap: '1rem',
                      marginTop: '1rem',
                      fontSize: '0.875rem',
                      color: '#6b7280'
                    }}>
                      <div>Duration: {videoMetadata.duration}</div>
                      <div>Size: {videoMetadata.size}</div>
                      <div>Resolution: {videoMetadata.resolution}</div>
                      <div>Format: {videoMetadata.format}</div>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <Upload size={48} color="#9ca3af" style={{ marginBottom: '1rem' }} />
                  <p style={{ margin: '0 0 0.5rem', fontSize: '1.125rem', fontWeight: '500' }}>
                    Drop your video file here or click to browse
                  </p>
                  <p style={{ margin: 0, fontSize: '0.875rem', color: '#6b7280' }}>
                    Supports MP4, WebM, MOV, AVI, MKV (max 2GB)
                  </p>
                </div>
              )}
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept={SUPPORTED_VIDEO_TYPES.join(',')}
              onChange={(e) => e.target.files?.[0] && handleVideoFile(e.target.files[0])}
              style={{ display: 'none' }}
            />
            
            {formErrors.videoFile && (
              <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.5rem' }}>
                {formErrors.videoFile}
              </p>
            )}
          </div>

          {/* Basic Information */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '600',
                marginBottom: '0.5rem',
                color: '#374151'
              }}>
                Episode Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter episode title"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem'
                }}
              />
              {formErrors.title && (
                <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                  {formErrors.title}
                </p>
              )}
            </div>

            <div>
              <label style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '600',
                marginBottom: '0.5rem',
                color: '#374151'
              }}>
                Course *
              </label>
              <select
                value={formData.courseId}
                onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem'
                }}
              >
                <option value="">Select a course</option>
                {courses.map(course => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
              {formErrors.courseId && (
                <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                  {formErrors.courseId}
                </p>
              )}
            </div>
          </div>

          {/* Description */}
          <div style={{ marginBottom: '2rem' }}>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '600',
              marginBottom: '0.5rem',
              color: '#374151'
            }}>
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter episode description"
              rows={4}
              style={{
                width: '100%',
                padding: '0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.5rem',
                fontSize: '0.875rem',
                resize: 'vertical'
              }}
            />
          </div>

          {/* Video Processing Options */}
          <div style={{
            background: '#f0f4ff',
            border: '1px solid #c7d2fe',
            borderRadius: '0.5rem',
            padding: '1.5rem',
            marginBottom: '2rem'
          }}>
            <h3 style={{
              margin: '0 0 1rem',
              fontSize: '1rem',
              fontWeight: '600',
              color: '#4c1d95',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <Settings size={20} />
              Video Processing Options
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              {/* HLS Generation */}
              <div>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer',
                  marginBottom: '1rem'
                }}>
                  <input
                    type="checkbox"
                    checked={formData.generateHLS}
                    onChange={(e) => setFormData({ ...formData, generateHLS: e.target.checked })}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                    Generate HLS (Adaptive Streaming)
                  </span>
                </label>

                {formData.generateHLS && (
                  <div>
                    <label style={{
                      display: 'block',
                      fontSize: '0.75rem',
                      fontWeight: '500',
                      marginBottom: '0.5rem',
                      color: '#374151'
                    }}>
                      Quality Levels
                    </label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                      {Object.keys(supportedQualities).map(quality => (
                        <label
                          key={quality}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            cursor: 'pointer',
                            fontSize: '0.75rem'
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={formData.qualities.includes(quality)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormData({
                                  ...formData,
                                  qualities: [...formData.qualities, quality]
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  qualities: formData.qualities.filter(q => q !== quality)
                                });
                              }
                            }}
                            style={{ width: '14px', height: '14px' }}
                          />
                          {quality}
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Additional Options */}
              <div>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  cursor: 'pointer',
                  marginBottom: '0.75rem'
                }}>
                  <input
                    type="checkbox"
                    checked={formData.extractAudio}
                    onChange={(e) => setFormData({ ...formData, extractAudio: e.target.checked })}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                    Extract Audio Track
                  </span>
                </label>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '0.75rem',
                    fontWeight: '500',
                    marginBottom: '0.25rem',
                    color: '#374151'
                  }}>
                    Thumbnail Time (HH:MM:SS)
                  </label>
                  <input
                    type="text"
                    value={formData.thumbnailTime}
                    onChange={(e) => setFormData({ ...formData, thumbnailTime: e.target.value })}
                    placeholder="00:00:10"
                    style={{
                      width: '100px',
                      padding: '0.5rem',
                      border: '1px solid #d1d5db',
                      borderRadius: '0.25rem',
                      fontSize: '0.75rem'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Subtitles */}
          <div style={{ marginBottom: '2rem' }}>
            <label style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: '600',
              marginBottom: '0.5rem',
              color: '#374151'
            }}>
              Subtitles (Optional)
            </label>
            
            <button
              type="button"
              onClick={() => subtitleInputRef.current?.click()}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1rem',
                background: '#f3f4f6',
                border: '1px solid #d1d5db',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontSize: '0.875rem'
              }}
            >
              <Plus size={16} />
              Add Subtitle Files
            </button>
            
            <input
              ref={subtitleInputRef}
              type="file"
              accept=".srt,.vtt"
              multiple
              onChange={(e) => e.target.files && handleSubtitleFile(e.target.files)}
              style={{ display: 'none' }}
            />

            {formData.subtitles.length > 0 && (
              <div style={{ marginTop: '1rem' }}>
                {formData.subtitles.map((subtitle, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.75rem',
                      background: '#f9fafb',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      marginBottom: '0.5rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Languages size={16} color="#6b7280" />
                      <span style={{ fontSize: '0.875rem' }}>
                        {subtitle.file.name} ({subtitle.language})
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          subtitles: formData.subtitles.filter((_, i) => i !== index)
                        });
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer'
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Episode Settings */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '600',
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
                  padding: '0.75rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem'
                }}
              />
            </div>

            <div>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}>
                <input
                  type="checkbox"
                  checked={formData.isFree}
                  onChange={(e) => setFormData({ ...formData, isFree: e.target.checked })}
                  style={{ width: '18px', height: '18px' }}
                />
                Free Episode
              </label>
            </div>

            <div>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}>
                <input
                  type="checkbox"
                  checked={formData.isPublished}
                  onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                  style={{ width: '18px', height: '18px' }}
                />
                Publish Immediately
              </label>
            </div>
          </div>

          {/* Validation Results */}
          {validationResult && (
            <div style={{
              background: validationResult.isValid ? '#f0fdf4' : '#fef2f2',
              border: `1px solid ${validationResult.isValid ? '#bbf7d0' : '#fecaca'}`,
              borderRadius: '0.5rem',
              padding: '1rem',
              marginBottom: '2rem'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '0.5rem'
              }}>
                {validationResult.isValid ? (
                  <CheckCircle size={20} color="#10b981" />
                ) : (
                  <AlertCircle size={20} color="#ef4444" />
                )}
                <span style={{
                  fontWeight: '600',
                  color: validationResult.isValid ? '#15803d' : '#dc2626'
                }}>
                  {validationResult.isValid ? 'Validation Passed' : 'Validation Failed'}
                </span>
              </div>
              
              {validationResult.errors && validationResult.errors.length > 0 && (
                <ul style={{ margin: '0.5rem 0', paddingLeft: '1.5rem', color: '#dc2626' }}>
                  {validationResult.errors.map((error: string, index: number) => (
                    <li key={index} style={{ fontSize: '0.875rem' }}>{error}</li>
                  ))}
                </ul>
              )}
              
              {validationResult.warnings && validationResult.warnings.length > 0 && (
                <ul style={{ margin: '0.5rem 0', paddingLeft: '1.5rem', color: '#f59e0b' }}>
                  {validationResult.warnings.map((warning: string, index: number) => (
                    <li key={index} style={{ fontSize: '0.875rem' }}>{warning}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Upload Progress */}
          {isUploading && (
            <div style={{
              background: '#f0f4ff',
              border: '1px solid #c7d2fe',
              borderRadius: '0.5rem',
              padding: '1.5rem',
              marginBottom: '2rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <Loader size={20} className="animate-spin" color="#667eea" />
                <span style={{ fontWeight: '600', color: '#4c1d95' }}>
                  Uploading Video...
                </span>
              </div>
              
              <div style={{
                width: '100%',
                height: '8px',
                background: '#e5e7eb',
                borderRadius: '4px',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${uploadProgress}%`,
                  height: '100%',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  transition: 'width 0.5s ease'
                }} />
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  Progress: {uploadProgress}%
                </span>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <button
              type="button"
              onClick={() => navigate('/episodes')}
              style={{
                padding: '0.75rem 1.5rem',
                background: '#f3f4f6',
                border: '1px solid #d1d5db',
                borderRadius: '0.5rem',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500'
              }}
            >
              Cancel
            </button>
            
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isUploading}
              style={{
                padding: '0.75rem 1.5rem',
                background: isUploading 
                  ? '#9ca3af' 
                  : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                borderRadius: '0.5rem',
                color: 'white',
                cursor: isUploading ? 'not-allowed' : 'pointer',
                fontSize: '0.875rem',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              {isUploading ? (
                <>
                  <Loader size={16} className="animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload size={16} />
                  Upload & Process
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedEpisodeUpload;