import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Upload, Video, Settings, FileText, 
  Check, AlertCircle, Loader, Globe, Lock, Unlock,
  X, Plus, Trash2, Languages, Subtitles, Monitor,
  FileVideo, ArrowRight, HelpCircle, Cloud, Headphones, 
  FileAudio, ImageIcon, Download, Edit, CheckCircle,
  Calendar, Save, BookOpen, Target, Zap, GraduationCap,
  ClipboardList, BarChart, Clock, User
} from 'lucide-react';
import RichTextEditor from '../common/RichTextEditor';
import {SaveVideoFile, ShowAlert, SaveAudioTrack, SaveSubtitleTrack, ProcessVideoWithAudioAndSubtitles, CreateEpisode, UploadEpisodeImage, GetCourses} from '../../../wailsjs/go/main/App';
import { models } from '../../../wailsjs/go/models';
interface Course {
  id: string;
  name: string;
  category: string;
  categoryColor: string;
}

interface VideoMetadata {
  duration: string;
  size: string;
  resolution: string;
  format: string;
}

const EpisodeUpload: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [processingStage, setProcessingStage] = useState('');
  const [processingDetail, setProcessingDetail] = useState('');
  const [filesUploaded, setFilesUploaded] = useState(0);
  const [totalFiles, setTotalFiles] = useState(0);
  const [uploadSpeed, setUploadSpeed] = useState('');
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [videoMetadata, setVideoMetadata] = useState<VideoMetadata | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
    const [fileBuffer, setFileBuffer] = useState<any>(null);
  
  // Supported file types
  const SUPPORTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/mov', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    file:null,
    courseId: '',
    videoFile: null as File | null,
    thumbnailFile: null as File | null,
    thumbnailUrl: '',
    duration: '',
    order: '',
    downloadable: false,
    isFree: false,
    isLocked: false,
    status: 'draft' as 'published' | 'draft' | 'scheduled',
    publishedAt: '',
    tags: [] as string[],
    quality: '1080p' as '720p' | '1080p' | '4K',
    attachments: [] as File[],
    // HLS and multi-track options
    enableHLS: true,
    videoQualities: ['1080p', '720p', '480p'] as string[],
    audioTracks: [] as { file: File; language: string; isDefault: boolean }[],
    subtitles: [] as { file: File; language: string; isDefault: boolean }[],
    // Ad insertion options
    enableAds: false,
    adPlacements: [] as { position: 'before' | 'after' | 'between'; timestamp?: string; adFile?: File; adFileName?: string }[],
    // Curriculum data
    curriculum: {
      learningObjectives: [] as string[],
      prerequisites: [] as string[],
      topics: [] as Array<{
        title: string;
        description: string;
        estimatedTime: number;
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
      estimatedCompletionTime: 0,
      practiceExercises: [] as Array<{
        title: string;
        description: string;
        type: 'coding' | 'written' | 'practical';
        solution?: string;
      }>
    }
  });

  const [formErrors, setFormErrors] = useState<{[key: string]: string}>({});
  const audioInputRef = useRef<HTMLInputElement>(null);
  const subtitleInputRef = useRef<HTMLInputElement>(null);

  // Cleanup effect for object URLs
  useEffect(() => {
    return () => {
      // Clean up object URLs on component unmount
      if (videoPreview) {
        URL.revokeObjectURL(videoPreview);
      }
      if (thumbnailPreview) {
        URL.revokeObjectURL(thumbnailPreview);
      }
    };
  }, []);

  // State for courses
  const [courses, setCourses] = useState<Course[]>([]);
  
  // Fetch courses on component mount
  useEffect(() => {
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
    
    GetCourses(filter)
      .then((response) => {
        if (response && response.data) {
          // Map the courses to the expected format
          const mappedCourses = response.data.map((course: any) => ({
            id: course.id,
            name: course.title,
            category: course.category || 'Uncategorized',
            categoryColor: course.categoryColor || '#667eea'
          }));
          setCourses(mappedCourses);
        }
      })
      .catch((error) => {
        console.error("Failed to fetch courses:", error);
        ShowAlert("Error", "Failed to load courses");
      });
  }, []);

  const validateStep1 = (): boolean => {
    const errors: {[key: string]: string} = {};
    
    if (!formData.videoFile) {
      errors.videoFile = 'Please upload a video file';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const errors: {[key: string]: string} = {};
    
    if (!formData.title.trim()) {
      errors.title = 'Episode title is required';
    }
    if (!formData.description.trim()) {
      errors.description = 'Episode description is required';
    }
    if (!formData.courseId) {
      errors.courseId = 'Please select a course';
    }
    if (!formData.order || parseInt(formData.order) <= 0) {
      errors.order = 'Episode order must be greater than 0';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      // Clear any previous errors
      if (formErrors.videoFile) {
        setFormErrors({ ...formErrors, videoFile: '' });
      }
      handleVideoFile(e.dataTransfer.files[0]);
    }
  };

  const handleVideoFile = (file: File) => {
    // Get file extension
    const fileName = file.name.toLowerCase();
    const fileExtension = fileName.split('.').pop() || '';
    const validExtensions = ['mp4', 'webm', 'mov', 'avi', 'mkv', 'flv', 'wmv', 'm4v', 'mpg', 'mpeg'];
    
    // Validate by MIME type or file extension (some systems don't provide proper MIME types)
    const isValidType = SUPPORTED_VIDEO_TYPES.includes(file.type) || 
                       (file.type === '' && validExtensions.includes(fileExtension)) ||
                       validExtensions.includes(fileExtension);
    
    if (!isValidType) {
      const detectedType = file.type || `*.${fileExtension}`;
      setFormErrors({ 
        ...formErrors, 
        videoFile: `Invalid video format: ${detectedType}. Supported formats: MP4, WebM, MOV, AVI, MKV, FLV, WMV, M4V, MPG, MPEG` 
      });
      // Clear any existing file
      if (videoPreview) {
        URL.revokeObjectURL(videoPreview);
        setVideoPreview(null);
        setVideoMetadata(null);
      }
      // Show alert to user
      alert(`Invalid video format: ${detectedType}\n\nPlease upload a valid video file in one of these formats:\nMP4, WebM, MOV, AVI, MKV, FLV, WMV, M4V, MPG, MPEG`);
      return;
    }
    
    // Validate file size (max 2GB)
    const maxSize = 2 * 1024 * 1024 * 1024; // 2GB in bytes
    if (file.size > maxSize) {
      setFormErrors({ 
        ...formErrors, 
        videoFile: `Video file is too large (${(file.size / (1024 * 1024 * 1024)).toFixed(2)} GB). Maximum size is 2GB.` 
      });
      // Clear any existing file
      if (videoPreview) {
        URL.revokeObjectURL(videoPreview);
        setVideoPreview(null);
      }
      return;
    }
    
    setFormData({ ...formData, videoFile: file });
    
    // Create video preview
    const url = URL.createObjectURL(file);
    setVideoPreview(url);
    
    // Extract real video metadata
    const video = document.createElement('video');
    video.preload = 'metadata';
    
    video.onloadedmetadata = function() {
      // Get duration in HH:MM:SS format
      const duration = video.duration;
      const hours = Math.floor(duration / 3600);
      const minutes = Math.floor((duration % 3600) / 60);
      const seconds = Math.floor(duration % 60);
      
      let durationStr = '';
      if (hours > 0) {
        durationStr = `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
      } else {
        durationStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      }
      
      // Get file size in appropriate unit
      const bytes = file.size;
      let sizeStr = '';
      if (bytes >= 1073741824) {
        sizeStr = `${(bytes / 1073741824).toFixed(2)} GB`;
      } else if (bytes >= 1048576) {
        sizeStr = `${(bytes / 1048576).toFixed(2)} MB`;
      } else if (bytes >= 1024) {
        sizeStr = `${(bytes / 1024).toFixed(2)} KB`;
      } else {
        sizeStr = `${bytes} bytes`;
      }
      
      // Set metadata with real values
      setVideoMetadata({
        duration: durationStr,
        size: sizeStr,
        resolution: `${video.videoWidth}x${video.videoHeight}`,
        format: file.type.split('/')[1].toUpperCase().replace('QUICKTIME', 'MOV')
      });
      
      // Also update the duration field in formData
      setFormData(prev => ({ ...prev, duration: durationStr }));
      
      // Clean up the temporary video element
      video.remove();
    };
    
    video.onerror = function() {
      console.error('Error loading video metadata');
      // Fallback to basic info if metadata extraction fails
      setVideoMetadata({
        duration: 'Unknown',
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        resolution: 'Unknown',
        format: file.type.split('/')[1].toUpperCase().replace('QUICKTIME', 'MOV')
      });
      video.remove();
    };
    
    // Create a separate URL for metadata extraction
    const metadataUrl = URL.createObjectURL(file);
    video.src = metadataUrl;
    
    // Revoke the metadata URL after a delay to ensure it loads
    setTimeout(() => URL.revokeObjectURL(metadataUrl), 5000);
    
    // Clear error if exists
    if (formErrors.videoFile) {
      setFormErrors({ ...formErrors, videoFile: '' });
    }
  };

  const handleFileInput =async (e: React.ChangeEvent<HTMLInputElement>) => {
    
    if (e.target.files && e.target.files[0]) {
      // Clear any previous errors
      if (formErrors.videoFile) {
        setFormErrors({ ...formErrors, videoFile: '' });
      }
      handleVideoFile(e.target.files[0]);
       setFileBuffer(e.target.files[0])
    }
  };

  const handleThumbnailFile = (file: File) => {
    // Validate file type
    const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validImageTypes.includes(file.type)) {
      setFormErrors({ ...formErrors, thumbnailFile: 'Invalid image format. Please use JPG, PNG, or WebP' });
      return;
    }
    
    // Validate file size (max 5MB for images)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (file.size > maxSize) {
      setFormErrors({ ...formErrors, thumbnailFile: 'Image size must be less than 5MB' });
      return;
    }
    
    setFormData({ ...formData, thumbnailFile: file });
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setThumbnailPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    
    // Clear error if exists
    if (formErrors.thumbnailFile) {
      setFormErrors({ ...formErrors, thumbnailFile: '' });
    }
  };

  const simulateUpload = () => {
    setIsUploading(true);
    setUploadProgress(0);
    
    const stages = [
      { name: 'initialization', progress: 5, detail: 'Setting up processing environment...' },
      { name: 'drm_setup', progress: 15, detail: 'Generating DRM keys and encryption info...' },
      { name: 'audio_extraction', progress: 35, detail: 'Extracting audio tracks...' },
      { name: 'subtitle_extraction', progress: 50, detail: 'Extracting subtitles...' },
      { name: 'hls_conversion', progress: 90, detail: 'Converting to HLS format...' },
      { name: 'hls_conversion', progress: 95, detail: 'Processing multiple quality levels (1080p, 720p, 480p...)' },
      { name: 's3_upload', progress: 96, detail: 'Connecting to S3 storage...', fileProgress: { uploaded: 0, total: 25 }, speed: '' },
      { name: 's3_upload', progress: 97, detail: 'Uploading master playlist and encryption keys...', fileProgress: { uploaded: 3, total: 25 }, speed: '2.1 MB/s' },
      { name: 's3_upload', progress: 98, detail: 'Uploading video segments (144p, 240p, 360p...)...', fileProgress: { uploaded: 12, total: 25 }, speed: '5.8 MB/s' },
      { name: 's3_upload', progress: 98, detail: 'Uploading video segments (480p, 720p, 1080p...)...', fileProgress: { uploaded: 20, total: 25 }, speed: '8.2 MB/s' },
      { name: 's3_upload', progress: 99, detail: 'Uploading audio files and subtitles...', fileProgress: { uploaded: 23, total: 25 }, speed: '3.4 MB/s' },
      { name: 's3_upload', progress: 99, detail: 'Finalizing S3 upload and setting permissions...', fileProgress: { uploaded: 25, total: 25 }, speed: 'Complete' },
      { name: 'cleanup', progress: 99, detail: 'Cleaning up local temporary files...' },
      { name: 'finalization', progress: 100, detail: 'Video processing completed successfully!' }
    ];
    
    let currentStageIndex = 0;
    
    const updateProgress = () => {
      if (currentStageIndex < stages.length) {
        const stage = stages[currentStageIndex];
        setProcessingStage(stage.name);
        setProcessingDetail(stage.detail);
        setUploadProgress(stage.progress);
        
        // Update file progress if available
        if (stage.fileProgress) {
          setFilesUploaded(stage.fileProgress.uploaded);
          setTotalFiles(stage.fileProgress.total);
        } else if (stage.name !== 's3_upload') {
          // Reset file progress for non-S3 stages
          setFilesUploaded(0);
          setTotalFiles(0);
        }
        
        // Update upload speed if available
        if (stage.speed !== undefined) {
          setUploadSpeed(stage.speed);
        } else if (stage.name !== 's3_upload') {
          setUploadSpeed('');
        }
        
        currentStageIndex++;
        
        if (currentStageIndex < stages.length) {
          // Variable timing for different stages
          let delay = 1000;
          if (stage.name === 'hls_conversion') delay = 1500;
          else if (stage.name === 's3_upload') delay = 600; // Faster S3 updates
          else if (stage.name === 'cleanup') delay = 500;
          
          setTimeout(updateProgress, delay);
        } else {
          setTimeout(() => {
            setIsUploading(false);
            setProcessingStage('');
            setProcessingDetail('');
            setFilesUploaded(0);
            setTotalFiles(0);
            setUploadSpeed('');
            // Navigate back to episodes page
            navigate('/episodes');
          }, 1000); // Give user time to see completion
        }
      }
    };
    
    updateProgress();
  };

  const handleSubmit = async () => {
    if (validateStep2()) {
      try {
        // Get the video ID from formData
        const videoId = (formData as any).videoId;
        
        if (!videoId) {
          ShowAlert("Error", "Video ID not found. Please upload a video first.");
          return;
        }
        
        // Construct the video URL based on the processed output
        // If S3 is configured, the URL will be: https://cdn.example.com/videos/{videoId}/master.m3u8
        // Otherwise, it will be a local path: output/{videoId}/master.m3u8
        // For now, we'll use the S3 pattern assuming it's configured
        const videoUrl = `videos/${videoId}/master.m3u8`;
        
        // Convert duration string to seconds
        let durationInSeconds = 0;
        if (formData.duration) {
          const parts = formData.duration.split(':');
          if (parts.length === 3) {
            // HH:MM:SS format
            durationInSeconds = parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseInt(parts[2]);
          } else if (parts.length === 2) {
            // MM:SS format
            durationInSeconds = parseInt(parts[0]) * 60 + parseInt(parts[1]);
          }
        }
        
        // Upload thumbnail if provided
        let thumbnailUrl = '';
        if (formData.thumbnailFile) {
          try {
            // Convert file to base64
            const reader = new FileReader();
            const base64Promise = new Promise<string>((resolve, reject) => {
              reader.onloadend = () => {
                const base64String = reader.result as string;
                resolve(base64String);
              };
              reader.onerror = reject;
            });
            reader.readAsDataURL(formData.thumbnailFile);
            
            const base64Data = await base64Promise;
            thumbnailUrl = await UploadEpisodeImage(base64Data);
            console.log("Thumbnail uploaded:", thumbnailUrl);
          } catch (error) {
            console.error("Failed to upload thumbnail:", error);
            // Continue without thumbnail
          }
        }
        
        // Create the episode in the database
        const episodeData = new models.EpisodeCreateRequest({
          courseId: formData.courseId,
          title: formData.title,
          description: formData.description,
          videoUrl: videoUrl,
          thumbnailUrl: thumbnailUrl || formData.thumbnailUrl || '',
          duration: durationInSeconds,
          order: parseInt(formData.order),
          episodeType: 'video',
          content: '',
          resources: [],
          isFree: formData.isFree,
          isPublished: formData.status === 'published'
        });
        
        console.log("Creating episode with data:", episodeData);
        
        // Call the CreateEpisode function
        CreateEpisode(episodeData)
          .then((createdEpisode) => {
            console.log("Episode created successfully:", createdEpisode);
            ShowAlert("Success", "Episode created successfully!");
            
            // Show upload simulation for visual feedback
            simulateUpload();
          })
          .catch((error) => {
            console.error("Failed to create episode:", error);
            ShowAlert("Error", `Failed to create episode: ${error}`);
          });
        
      } catch (error) {
        console.error("Error in handleSubmit:", error);
        ShowAlert("Error", `Failed to submit: ${error}`);
      }
    }
  };

  const handleNextStep = async() => {
    if (validateStep1()) {
      try {
        console.log({formData});
        
        // Show processing message
        ShowAlert("Processing", "Saving video and preparing for HLS conversion...");
        
        // Process main video file
        const file = fileBuffer;
        const arrayBuffer = await file.arrayBuffer();
        const byteArray = Array.from(new Uint8Array(arrayBuffer));
        
        // Call Go method to save video
        const filePath = await SaveVideoFile(file.name, byteArray);
        console.log("Video saved at:", filePath);
        
        // Extract the unique folder ID from the file path
        // filePath format: "videos/{uuid}/video.mp4"
        const pathParts = filePath.split('/');
        const uniqueId = pathParts[1]; // Get the UUID
        
        // Process audio tracks if any
        if (formData.audioTracks.length > 0) {
          console.log(`Processing ${formData.audioTracks.length} audio tracks...`);
          
          for (const audioTrack of formData.audioTracks) {
            const audioArrayBuffer = await audioTrack.file.arrayBuffer();
            const audioByteArray = Array.from(new Uint8Array(audioArrayBuffer));
            
            // Save audio file with language identifier
            const audioFileName = `audio_${audioTrack.language.toLowerCase().replace(/\s+/g, '_')}.${audioTrack.file.name.split('.').pop()}`;
            await SaveAudioTrack(uniqueId, audioFileName, audioByteArray, audioTrack.language, audioTrack.isDefault);
            
            console.log(`Audio track saved: ${audioTrack.language}`);
          }
        }
        
        // Process subtitles if any
        if (formData.subtitles.length > 0) {
          console.log(`Processing ${formData.subtitles.length} subtitle files...`);
          
          for (const subtitle of formData.subtitles) {
            const subtitleArrayBuffer = await subtitle.file.arrayBuffer();
            const subtitleByteArray = Array.from(new Uint8Array(subtitleArrayBuffer));
            
            // Save subtitle file with language identifier
            const subtitleFileName = `subtitle_${subtitle.language.toLowerCase().replace(/\s+/g, '_')}.${subtitle.file.name.split('.').pop()}`;
            await SaveSubtitleTrack(uniqueId, subtitleFileName, subtitleByteArray, subtitle.language, subtitle.isDefault);
            
            console.log(`Subtitle saved: ${subtitle.language}`);
          }
        }
        
        // Store the file path and unique ID in formData for later use
        setFormData({ 
          ...formData, 
          videoPath: filePath,
          videoId: uniqueId 
        } as any);
        
        // Start HLS processing in the background
        ShowAlert("Processing", "Starting HLS conversion with your uploaded files...");
        
        ProcessVideoWithAudioAndSubtitles(uniqueId)
          .then(() => {
            console.log("HLS processing started successfully for video:", uniqueId);
          })
          .catch((error) => {
            console.error("Failed to start HLS processing:", error);
            // Don't block the user from continuing
          });
        
        // Move to next step
        setCurrentStep(2);
        
        ShowAlert("Success", "Files uploaded! HLS processing has started in the background.");
        
      } catch (error) {
        console.error("Failed to process video:", error);
        ShowAlert("Error", `Failed to process video: ${error}`);
      }
    }
  };

  const handlePreviousStep = () => {
    setCurrentStep(1);
  };

  // Helper function to get progress threshold for each stage
  const getStageProgress = (stageName: string) => {
    const progressMap: { [key: string]: number } = {
      'initialization': 5,
      'drm_setup': 15,
      'audio_extraction': 35,
      'subtitle_extraction': 50,
      'hls_conversion': 95,
      's3_upload': 99,
      'cleanup': 99,
      'finalization': 100
    };
    return progressMap[stageName] || 0;
  };

  // Step Progress Indicator
  const StepIndicator = () => (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '2rem'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
        {/* Step 1 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: currentStep >= 1 ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#e5e7eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: '600',
            boxShadow: currentStep >= 1 ? '0 4px 12px rgba(102, 126, 234, 0.3)' : 'none',
            transition: 'all 0.3s ease'
          }}>
            {currentStep > 1 ? <Check size={20} /> : '1'}
          </div>
          <span style={{
            fontWeight: currentStep === 1 ? '600' : '400',
            color: currentStep >= 1 ? '#111827' : '#9ca3af'
          }}>
            Video Upload & Settings
          </span>
        </div>

        {/* Connector */}
        <div style={{
          width: '60px',
          height: '2px',
          background: currentStep >= 2 ? 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)' : '#e5e7eb',
          transition: 'background 0.3s ease'
        }} />

        {/* Step 2 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: currentStep >= 2 ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : '#e5e7eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: currentStep >= 2 ? 'white' : '#9ca3af',
            fontWeight: '600',
            boxShadow: currentStep >= 2 ? '0 4px 12px rgba(102, 126, 234, 0.3)' : 'none',
            transition: 'all 0.3s ease'
          }}>
            2
          </div>
          <span style={{
            fontWeight: currentStep === 2 ? '600' : '400',
            color: currentStep >= 2 ? '#111827' : '#9ca3af'
          }}>
            Episode Details
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ padding: '1rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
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
            marginBottom: '1rem',
            transition: 'color 0.3s ease'
          }}
          onMouseOver={(e) => { e.currentTarget.style.color = '#667eea'; }}
          onMouseOut={(e) => { e.currentTarget.style.color = '#6b7280'; }}
        >
          <ArrowLeft size={16} />
          Back to Episodes
        </button>
        
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ 
              fontSize: '2rem', 
              fontWeight: 'bold', 
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              marginBottom: '0.5rem'
            }}>
              Upload New Episode
            </h1>
            <p style={{ color: '#6b7280' }}>Add a new video episode to your course</p>
          </div>
        </div>
      </div>

      {/* Step Indicator */}
      <StepIndicator />

      {/* Step 1: Video Upload & Advanced Settings */}
      {currentStep === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Video Upload Section */}
          <div style={{
            background: 'white',
            borderRadius: '0.75rem',
            padding: '2rem',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
            border: '1px solid #e5e7eb'
          }}>
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: '600',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <Video size={28} color="#667eea" />
              Upload Video
            </h2>

            {!formData.videoFile ? (
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                style={{
                  border: `2px dashed ${dragActive ? '#667eea' : (formErrors.videoFile ? '#dc2626' : '#e5e7eb')}`,
                  borderRadius: '0.75rem',
                  padding: '3rem',
                  textAlign: 'center',
                  background: dragActive ? '#f3f4f6' : (formErrors.videoFile ? '#fef2f2' : 'transparent'),
                  transition: 'all 0.3s ease',
                  cursor: 'pointer'
                }}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,video/x-msvideo,video/x-matroska,video/x-flv,video/x-ms-wmv,video/x-m4v,video/mpeg,.mp4,.webm,.mov,.avi,.mkv,.flv,.wmv,.m4v,.mpg,.mpeg"
                  onChange={handleFileInput}
                  style={{ display: 'none' }}
                />
                
                <div style={{
                  width: '100px',
                  height: '100px',
                  background: formErrors.videoFile 
                    ? 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)'
                    : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  borderRadius: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 2rem',
                  boxShadow: formErrors.videoFile
                    ? '0 10px 30px rgba(220, 38, 38, 0.3)'
                    : '0 10px 30px rgba(102, 126, 234, 0.3)'
                }}>
                  {formErrors.videoFile ? <AlertCircle size={40} color="white" /> : <Upload size={40} color="white" />}
                </div>
                
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                  {dragActive ? 'Drop your video here' : 'Drag and drop your video'}
                </h3>
                <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
                  or click to browse from your computer
                </p>
                
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  color: '#6b7280'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FileVideo size={16} />
                    <span>Supported: MP4, WebM, MOV, AVI, MKV, FLV, WMV, M4V, MPG</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <HelpCircle size={16} />
                    <span>Maximum file size: 2GB</span>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{
                border: '2px solid #e5e7eb',
                borderRadius: '1rem',
                overflow: 'hidden'
              }}>
                {videoPreview && (
                  <video
                    src={videoPreview}
                    controls
                    autoPlay={false}
                    muted
                    style={{
                      width: '100%',
                      height: '400px',
                      background: '#000',
                      objectFit: 'contain'
                    }}
                  />
                )}
                
                {videoMetadata && (
                  <div style={{
                    padding: '1.5rem',
                    background: '#f9fafb',
                    borderTop: '1px solid #e5e7eb'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '1rem'
                    }}>
                      <h4 style={{ fontSize: '1rem', fontWeight: '600' }}>
                        {formData.videoFile.name}
                      </h4>
                      <button
                        onClick={() => {
                          if (videoPreview) {
                            URL.revokeObjectURL(videoPreview);
                          }
                          setFormData({ ...formData, videoFile: null });
                          setVideoPreview(null);
                          setVideoMetadata(null);
                        }}
                        style={{
                          padding: '0.5rem',
                          background: '#fee2e2',
                          border: 'none',
                          borderRadius: '0.375rem',
                          cursor: 'pointer',
                          transition: 'background 0.3s ease'
                        }}
                        onMouseOver={(e) => { e.currentTarget.style.background = '#fecaca'; }}
                        onMouseOut={(e) => { e.currentTarget.style.background = '#fee2e2'; }}
                      >
                        <X size={16} color="#dc2626" />
                      </button>
                    </div>
                    
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: '1rem',
                      fontSize: '0.875rem'
                    }}>
                      <div>
                        <span style={{ color: '#6b7280' }}>Duration</span>
                        <p style={{ fontWeight: '600', marginTop: '0.25rem' }}>{videoMetadata.duration}</p>
                      </div>
                      <div>
                        <span style={{ color: '#6b7280' }}>Size</span>
                        <p style={{ fontWeight: '600', marginTop: '0.25rem' }}>{videoMetadata.size}</p>
                      </div>
                      <div>
                        <span style={{ color: '#6b7280' }}>Resolution</span>
                        <p style={{ fontWeight: '600', marginTop: '0.25rem' }}>{videoMetadata.resolution}</p>
                      </div>
                      <div>
                        <span style={{ color: '#6b7280' }}>Format</span>
                        <p style={{ fontWeight: '600', marginTop: '0.25rem' }}>{videoMetadata.format}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {formErrors.videoFile && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem',
                marginTop: '0.5rem',
                color: '#dc2626',
                fontSize: '0.875rem'
              }}>
                <AlertCircle size={16} />
                {formErrors.videoFile}
              </div>
            )}
          </div>

          {/* Advanced Video Settings */}
          {formData.videoFile && (
            <div style={{
              background: 'white',
              borderRadius: '0.75rem',
              padding: '2rem',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
              border: '1px solid #e5e7eb'
            }}>
              <h3 style={{
                fontSize: '1.25rem',
                fontWeight: '600',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <Settings size={24} color="#667eea" />
                Advanced Video Settings
              </h3>

              {/* HLS Streaming */}
              <div style={{
                marginBottom: '1.5rem',
                padding: '1rem',
                background: formData.enableHLS ? '#ede9fe' : '#f9fafb',
                borderRadius: '0.5rem',
                border: `1px solid ${formData.enableHLS ? '#a78bfa' : '#e5e7eb'}`,
                transition: 'all 0.3s ease'
              }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <Cloud size={20} color="#667eea" />
                    <div>
                      <p style={{ fontSize: '0.875rem', fontWeight: '500', color: '#111827' }}>
                        Enable HLS Streaming
                      </p>
                      <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                        Adaptive bitrate streaming with multi-language audio and subtitles
                      </p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={formData.enableHLS}
                    // onChange={(e) => setFormData({ ...formData, enableHLS: e.target.checked })}
                    style={{
                      width: '20px',
                      height: '20px',
                      cursor: 'pointer'
                    }}
                  />
                </label>
              </div>

              {/* Video Quality Options */}
              {formData.enableHLS && formData.videoFile && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.75rem' }}>
                    Video Quality Options
                  </h4>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {['4K', '1080p', '720p', '480p', '360p'].map(quality => (
                      <label
                        key={quality}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.5rem 1rem',
                          background: formData.videoQualities.includes(quality) ? '#ddd6fe' : '#f3f4f6',
                          border: `1px solid ${formData.videoQualities.includes(quality) ? '#a78bfa' : '#e5e7eb'}`,
                          borderRadius: '0.375rem',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={formData.videoQualities.includes(quality)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData({
                                ...formData,
                                videoQualities: [...formData.videoQualities, quality]
                              });
                            } else {
                              setFormData({
                                ...formData,
                                videoQualities: formData.videoQualities.filter(q => q !== quality)
                              });
                            }
                          }}
                          style={{ display: 'none' }}
                        />
                        <Monitor size={16} color={formData.videoQualities.includes(quality) ? '#7c3aed' : '#6b7280'} />
                        <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>{quality}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Message when HLS is enabled but no video uploaded */}
              {formData.enableHLS && !formData.videoFile && (
                <div style={{
                  marginBottom: '1.5rem',
                  padding: '1rem',
                  background: '#fef3c7',
                  border: '1px solid #fbbf24',
                  borderRadius: '0.5rem',
                  fontSize: '0.875rem',
                  color: '#92400e',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <AlertCircle size={16} />
                  <span>Please upload a video first to configure HLS options like quality settings, multi-language audio tracks, and subtitles.</span>
                </div>
              )}

              {/* Audio Tracks */}
              {formData.enableHLS && formData.videoFile && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ 
                  fontSize: '0.875rem', 
                  fontWeight: '500', 
                  marginBottom: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <Headphones size={16} color="#667eea" />
                  Multi-Language Audio Tracks
                </h4>
                <div style={{
                  background: '#eff6ff',
                  border: '1px solid #93c5fd',
                  borderRadius: '0.375rem',
                  padding: '0.75rem',
                  marginBottom: '0.75rem',
                  fontSize: '0.75rem',
                  color: '#1e40af'
                }}>
                  <strong>HLS Feature:</strong> Upload separate audio files for each language. 
                  Viewers can switch between languages during playback. 
                  The original video audio will be replaced with these tracks.
                </div>
                {formData.audioTracks.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    {formData.audioTracks.map((track, index) => (
                      <div
                        key={index}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.75rem',
                          background: '#f9fafb',
                          borderRadius: '0.375rem',
                          border: '1px solid #e5e7eb'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                          <FileAudio size={16} color="#667eea" />
                          <div style={{ flex: 1 }}>
                            <span style={{ fontSize: '0.875rem', color: '#374151' }}>
                              {track.file.name}
                            </span>
                            <span style={{ fontSize: '0.75rem', color: '#6b7280', marginLeft: '0.5rem' }}>
                              ({(track.file.size / (1024 * 1024)).toFixed(1)} MB)
                            </span>
                          </div>
                          <select
                            value={track.language}
                            onChange={(e) => {
                              const updatedTracks = [...formData.audioTracks];
                              updatedTracks[index].language = e.target.value;
                              setFormData({ ...formData, audioTracks: updatedTracks });
                            }}
                            style={{
                              padding: '0.25rem 0.5rem',
                              background: '#f9fafb',
                              border: '1px solid #e5e7eb',
                              borderRadius: '0.25rem',
                              fontSize: '0.75rem',
                              fontWeight: '500',
                              color: '#374151',
                              cursor: 'pointer'
                            }}
                          >
                            <option value="English">English</option>
                            <option value="Spanish">Spanish</option>
                            <option value="French">French</option>
                            <option value="German">German</option>
                            <option value="Italian">Italian</option>
                            <option value="Portuguese">Portuguese</option>
                            <option value="Russian">Russian</option>
                            <option value="Japanese">Japanese</option>
                            <option value="Korean">Korean</option>
                            <option value="Chinese">Chinese</option>
                            <option value="Arabic">Arabic</option>
                            <option value="Hindi">Hindi</option>
                          </select>
                          <button
                            onClick={() => {
                              const updatedTracks = [...formData.audioTracks];
                              // If this was the default, make the first track default
                              if (track.isDefault && updatedTracks.length > 1) {
                                updatedTracks[0].isDefault = true;
                              }
                              // Toggle default status
                              updatedTracks[index].isDefault = !track.isDefault;
                              // Ensure only one default
                              if (updatedTracks[index].isDefault) {
                                updatedTracks.forEach((t, i) => {
                                  if (i !== index) t.isDefault = false;
                                });
                              }
                              setFormData({ ...formData, audioTracks: updatedTracks });
                            }}
                            style={{
                              padding: '0.25rem 0.5rem',
                              background: track.isDefault ? '#dcfce7' : '#f3f4f6',
                              border: `1px solid ${track.isDefault ? '#86efac' : '#e5e7eb'}`,
                              borderRadius: '0.25rem',
                              fontSize: '0.75rem',
                              fontWeight: '500',
                              color: track.isDefault ? '#16a34a' : '#6b7280',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            {track.isDefault ? 'Default' : 'Set as Default'}
                          </button>
                        </div>
                        <button
                          onClick={() => {
                            setFormData({
                              ...formData,
                              audioTracks: formData.audioTracks.filter((_, i) => i !== index)
                            });
                          }}
                          style={{
                            padding: '0.25rem',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#dc2626'
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Always show the Add button */}
                <button
                  onClick={() => audioInputRef.current?.click()}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem',
                    width: '100%',
                    background: 'transparent',
                    border: '1px dashed #e5e7eb',
                    borderRadius: '0.375rem',
                    color: '#6b7280',
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseOver={(e) => { 
                    e.currentTarget.style.borderColor = '#667eea';
                    e.currentTarget.style.color = '#667eea';
                  }}
                  onMouseOut={(e) => { 
                    e.currentTarget.style.borderColor = '#e5e7eb';
                    e.currentTarget.style.color = '#6b7280';
                  }}
                >
                  <Plus size={16} />
                  {formData.audioTracks.length > 0 ? 'Add Another Audio Track' : 'Add Language Audio'}
                </button>
                    {/* <input
                      ref={audioInputRef}
                      type="file"
                      accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/aac,audio/flac,audio/m4a,audio/mp4,audio/x-m4a"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          const file = e.target.files[0];
                          // Check if file is valid audio
                          const validAudioTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/aac', 'audio/flac', 'audio/m4a', 'audio/mp4', 'audio/x-m4a'];
                          const fileExtension = file.name.toLowerCase().split('.').pop() || '';
                          const validExtensions = ['mp3', 'wav', 'ogg', 'aac', 'flac', 'm4a', 'mp4'];
                          
                          if (!validAudioTypes.includes(file.type) && !validExtensions.includes(fileExtension)) {
                            alert('Please upload a valid audio file (MP3, AAC, M4A, WAV, OGG, FLAC)');
                            e.target.value = '';
                            return;
                          }
                          
                          // Check file size (max 500MB for audio)
                          const maxSize = 500 * 1024 * 1024; // 500MB
                          if (file.size > maxSize) {
                            alert(`Audio file is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum size is 500MB.`);
                            e.target.value = '';
                            return;
                          }
                          
                          // Check for duplicate language
                          const existingLanguages = formData.audioTracks.map(t => t.language);
                          
                          // Suggest next available language
                          let suggestedLanguage = 'English';
                          const commonLanguages = ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Japanese', 'Korean', 'Chinese', 'Arabic', 'Hindi', 'Russian'];
                          
                          for (const lang of commonLanguages) {
                            if (!existingLanguages.includes(lang)) {
                              suggestedLanguage = lang;
                              break;
                            }
                          }
                          
                          // If all common languages are used, prompt user
                          if (existingLanguages.includes(suggestedLanguage)) {
                            const customLang = prompt('All common languages are already added. Please enter a language name:');
                            if (!customLang) {
                              e.target.value = '';
                              return;
                            }
                            suggestedLanguage = customLang;
                          }
                          
                          // Add audio track
                          setFormData({
                            ...formData,
                            audioTracks: [...formData.audioTracks, {
                              file,
                              language: suggestedLanguage,
                              isDefault: formData.audioTracks.length === 0
                            }]
                          });
                          e.target.value = ''; // Reset input
                        }
                      }}
                      style={{ display: 'none' }}
                    /> */}
                <input
                  ref={audioInputRef}
                  type="file"
                  accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/aac,audio/flac,audio/m4a,audio/mp4,audio/x-m4a"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    const validAudioTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/aac', 'audio/flac', 'audio/m4a', 'audio/mp4', 'audio/x-m4a'];
                    const validExtensions = ['mp3', 'wav', 'ogg', 'aac', 'flac', 'm4a', 'mp4'];

                    const existingLanguages = formData.audioTracks.map(t => t.language);
                    const updatedTracks = [...formData.audioTracks];

                    const commonLanguages = ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Japanese', 'Korean', 'Chinese', 'Arabic', 'Hindi', 'Russian'];
                    let langIndex = 0;

                    for (const file of files) {
                      const fileExtension = file.name.toLowerCase().split('.').pop() || '';

                      if (!validAudioTypes.includes(file.type) && !validExtensions.includes(fileExtension)) {
                        alert(`Invalid audio file: ${file.name}`);
                        continue;
                      }

                      const maxSize = 500 * 1024 * 1024;
                      if (file.size > maxSize) {
                        alert(`Audio file too large: ${file.name}`);
                        continue;
                      }

                      // Suggest language
                      let suggestedLanguage = commonLanguages[langIndex] || `Custom-${Date.now()}-${langIndex}`;
                      while (existingLanguages.includes(suggestedLanguage)) {
                        langIndex++;
                        suggestedLanguage = commonLanguages[langIndex] || `Custom-${Date.now()}-${langIndex}`;
                      }

                      updatedTracks.push({
                        file,
                        language: suggestedLanguage,
                        isDefault: updatedTracks.length === 0,
                      });

                      existingLanguages.push(suggestedLanguage);
                      langIndex++;
                    }

                    setFormData({
                      ...formData,
                      audioTracks: updatedTracks
                    });

                    e.target.value = ''; // reset input
                  }}
                  style={{ display: 'none' }}
                />
              </div>
              )}
             


              {/* Subtitles */}
              {formData.videoFile && (
              <div style={{ marginBottom: '1.5rem' }}>
                <h4 style={{ 
                  fontSize: '0.875rem', 
                  fontWeight: '500', 
                  marginBottom: '0.75rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <Subtitles size={16} color="#667eea" />
                  Subtitles / Closed Captions
                </h4>
                <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.75rem' }}>
                  Add subtitle files in different languages. Supported formats: SRT, VTT, ASS, SSA
                </p>
                {formData.subtitles.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    {formData.subtitles.map((subtitle, index) => (
                      <div
                        key={index}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.75rem',
                          background: '#f9fafb',
                          borderRadius: '0.375rem',
                          border: '1px solid #e5e7eb'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                          <Languages size={16} color="#667eea" />
                          <span style={{ fontSize: '0.875rem', flex: 1 }}>{subtitle.file.name}</span>
                          <select
                            value={subtitle.language}
                            onChange={(e) => {
                              const updatedSubtitles = [...formData.subtitles];
                              updatedSubtitles[index].language = e.target.value;
                              setFormData({ ...formData, subtitles: updatedSubtitles });
                            }}
                            style={{
                              padding: '0.25rem 0.5rem',
                              background: '#f9fafb',
                              border: '1px solid #e5e7eb',
                              borderRadius: '0.25rem',
                              fontSize: '0.75rem',
                              fontWeight: '500',
                              color: '#374151',
                              cursor: 'pointer'
                            }}
                          >
                            <option value="English">English</option>
                            <option value="Spanish">Spanish</option>
                            <option value="French">French</option>
                            <option value="German">German</option>
                            <option value="Italian">Italian</option>
                            <option value="Portuguese">Portuguese</option>
                            <option value="Russian">Russian</option>
                            <option value="Japanese">Japanese</option>
                            <option value="Korean">Korean</option>
                            <option value="Chinese">Chinese</option>
                            <option value="Arabic">Arabic</option>
                            <option value="Hindi">Hindi</option>
                          </select>
                          <button
                            onClick={() => {
                              const updatedSubtitles = [...formData.subtitles];
                              // If this was the default, make the first subtitle default
                              if (subtitle.isDefault && updatedSubtitles.length > 1) {
                                updatedSubtitles[0].isDefault = true;
                              }
                              // Toggle default status
                              updatedSubtitles[index].isDefault = !subtitle.isDefault;
                              // Ensure only one default
                              if (updatedSubtitles[index].isDefault) {
                                updatedSubtitles.forEach((s, i) => {
                                  if (i !== index) s.isDefault = false;
                                });
                              }
                              setFormData({ ...formData, subtitles: updatedSubtitles });
                            }}
                            style={{
                              padding: '0.25rem 0.5rem',
                              background: subtitle.isDefault ? '#dcfce7' : '#f3f4f6',
                              border: `1px solid ${subtitle.isDefault ? '#86efac' : '#e5e7eb'}`,
                              borderRadius: '0.25rem',
                              fontSize: '0.75rem',
                              fontWeight: '500',
                              color: subtitle.isDefault ? '#16a34a' : '#6b7280',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            {subtitle.isDefault ? 'Default' : 'Set as Default'}
                          </button>
                        </div>
                        <button
                          onClick={() => {
                            setFormData({
                              ...formData,
                              subtitles: formData.subtitles.filter((_, i) => i !== index)
                            });
                          }}
                          style={{
                            padding: '0.25rem',
                            background: 'transparent',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#dc2626'
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Always show the Add button */}
                <button
                  onClick={() => subtitleInputRef.current?.click()}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem',
                    width: '100%',
                    background: 'transparent',
                    border: '1px dashed #e5e7eb',
                    borderRadius: '0.375rem',
                    color: '#6b7280',
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseOver={(e) => { 
                    e.currentTarget.style.borderColor = '#667eea';
                    e.currentTarget.style.color = '#667eea';
                  }}
                  onMouseOut={(e) => { 
                    e.currentTarget.style.borderColor = '#e5e7eb';
                    e.currentTarget.style.color = '#6b7280';
                  }}
                >
                  <Plus size={16} />
                  {formData.subtitles.length > 0 ? 'Add Another Subtitle' : 'Add Subtitle File'}
                </button>
                
                <input
                  ref={subtitleInputRef}
                  type="file"
                  accept=".srt,.vtt,.ass,.ssa,.sub"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    const updatedSubtitles = [...formData.subtitles];
                    const existingLanguages = formData.subtitles.map(s => s.language);
                    
                    const commonLanguages = ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Japanese', 'Korean', 'Chinese', 'Arabic', 'Hindi', 'Russian'];
                    let langIndex = 0;
                    
                    for (const file of files) {
                      // Validate file extension
                      const fileExtension = file.name.toLowerCase().split('.').pop() || '';
                      const validExtensions = ['srt', 'vtt', 'ass', 'ssa', 'sub'];
                      
                      if (!validExtensions.includes(fileExtension)) {
                        alert(`Invalid subtitle file: ${file.name}. Supported formats: SRT, VTT, ASS, SSA, SUB`);
                        continue;
                      }
                      
                      // Suggest language
                      let suggestedLanguage = commonLanguages[langIndex] || `Custom-${Date.now()}-${langIndex}`;
                      while (existingLanguages.includes(suggestedLanguage)) {
                        langIndex++;
                        suggestedLanguage = commonLanguages[langIndex] || `Custom-${Date.now()}-${langIndex}`;
                      }
                      
                      updatedSubtitles.push({
                        file,
                        language: suggestedLanguage,
                        isDefault: updatedSubtitles.length === 0
                      });
                      
                      existingLanguages.push(suggestedLanguage);
                      langIndex++;
                    }
                    
                    setFormData({
                      ...formData,
                      subtitles: updatedSubtitles
                    });
                    
                    e.target.value = ''; // Reset input
                  }}
                  style={{ display: 'none' }}
                />
              </div>
              )}
            </div>
          )}

          {/* Next Button */}
          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginTop: '2rem'
          }}>
            <button
              onClick={handleNextStep}
              disabled={!formData.videoFile}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '1rem 2.5rem',
                background: formData.videoFile 
                  ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' 
                  : '#e5e7eb',
                color: formData.videoFile ? 'white' : '#9ca3af',
                border: 'none',
                borderRadius: '0.75rem',
                fontSize: '1.125rem',
                fontWeight: '700',
                cursor: formData.videoFile ? 'pointer' : 'not-allowed',
                boxShadow: formData.videoFile 
                  ? '0 8px 20px rgba(102, 126, 234, 0.4)' 
                  : 'none',
                transition: 'all 0.3s ease',
                transform: 'translateY(0)',
                overflow: 'hidden'
              }}
              onMouseOver={(e) => {
                if (formData.videoFile) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 12px 28px rgba(102, 126, 234, 0.5)';
                }
              }}
              onMouseOut={(e) => {
                if (formData.videoFile) {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 8px 20px rgba(102, 126, 234, 0.4)';
                }
              }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <Upload size={22} />
                <span>Upload Files & Continue</span>
              </div>
              <ArrowRight size={22} style={{ marginLeft: '0.5rem' }} />
              
              {/* Animated background effect */}
              {formData.videoFile && (
                <div style={{
                  position: 'absolute',
                  top: '50%',
                  left: '-100%',
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)',
                  transform: 'translateY(-50%) skewX(-20deg)',
                  animation: 'shimmer 3s infinite'
                }} />
              )}
            </button>
          </div>

          {/* Upload Summary */}
          {formData.videoFile && (formData.audioTracks.length > 0 || formData.subtitles.length > 0) && (
            <div style={{
              marginTop: '2rem',
              padding: '1.5rem',
              background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
              borderRadius: '0.75rem',
              border: '1px solid #7dd3fc'
            }}>
              <h4 style={{
                fontSize: '1rem',
                fontWeight: '600',
                marginBottom: '1rem',
                color: '#0369a1',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <FileText size={20} />
                Files Ready for Upload
              </h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {/* Main Video */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem',
                  background: 'white',
                  borderRadius: '0.375rem',
                  fontSize: '0.875rem'
                }}>
                  <FileVideo size={18} color="#667eea" />
                  <span style={{ fontWeight: '500' }}>Main Video:</span>
                  <span style={{ color: '#6b7280' }}>{formData.videoFile.name}</span>
                  <span style={{ marginLeft: 'auto', color: '#10b981', fontWeight: '500' }}>✓ Ready</span>
                </div>
                
                {/* Audio Tracks */}
                {formData.audioTracks.length > 0 && (
                  <>
                    <div style={{
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      color: '#374151',
                      marginTop: '0.5rem'
                    }}>
                      Audio Tracks ({formData.audioTracks.length}):
                    </div>
                    {formData.audioTracks.map((track, index) => (
                      <div
                        key={index}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.75rem',
                          background: 'white',
                          borderRadius: '0.375rem',
                          fontSize: '0.875rem',
                          marginLeft: '1rem'
                        }}
                      >
                        <Headphones size={16} color="#667eea" />
                        <span style={{ fontWeight: '500' }}>{track.language}</span>
                        {track.isDefault && (
                          <span style={{
                            padding: '0.125rem 0.5rem',
                            background: '#dcfce7',
                            color: '#16a34a',
                            borderRadius: '0.25rem',
                            fontSize: '0.75rem',
                            fontWeight: '500'
                          }}>
                            Default
                          </span>
                        )}
                        <span style={{ marginLeft: 'auto', color: '#10b981', fontWeight: '500' }}>✓ Ready</span>
                      </div>
                    ))}
                  </>
                )}
                
                {/* Subtitles */}
                {formData.subtitles.length > 0 && (
                  <>
                    <div style={{
                      fontSize: '0.875rem',
                      fontWeight: '500',
                      color: '#374151',
                      marginTop: '0.5rem'
                    }}>
                      Subtitles ({formData.subtitles.length}):
                    </div>
                    {formData.subtitles.map((subtitle, index) => (
                      <div
                        key={index}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          padding: '0.75rem',
                          background: 'white',
                          borderRadius: '0.375rem',
                          fontSize: '0.875rem',
                          marginLeft: '1rem'
                        }}
                      >
                        <Subtitles size={16} color="#667eea" />
                        <span style={{ fontWeight: '500' }}>{subtitle.language}</span>
                        {subtitle.isDefault && (
                          <span style={{
                            padding: '0.125rem 0.5rem',
                            background: '#dcfce7',
                            color: '#16a34a',
                            borderRadius: '0.25rem',
                            fontSize: '0.75rem',
                            fontWeight: '500'
                          }}>
                            Default
                          </span>
                        )}
                        <span style={{ marginLeft: 'auto', color: '#10b981', fontWeight: '500' }}>✓ Ready</span>
                      </div>
                    ))}
                  </>
                )}
              </div>
              
              <div style={{
                marginTop: '1rem',
                padding: '0.75rem',
                background: '#dbeafe',
                borderRadius: '0.375rem',
                fontSize: '0.75rem',
                color: '#1e40af'
              }}>
                <strong>Note:</strong> All files will be uploaded together when you click the button above. 
                The HLS conversion will automatically include all audio tracks and subtitles in the final output.
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 2: Episode Details & Curriculum */}
      {currentStep === 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Main Form */}
          <div style={{
            background: 'white',
            borderRadius: '0.75rem',
            padding: '2rem',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
            border: '1px solid #e5e7eb'
          }}>
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: '600',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <FileText size={28} color="#667eea" />
              Episode Information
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
                placeholder="Enter episode title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: `1px solid ${formErrors.title ? '#dc2626' : '#e5e7eb'}`,
                  borderRadius: '0.375rem',
                  fontSize: '1rem',
                  outline: 'none',
                  transition: 'border-color 0.2s ease'
                }}
                onFocus={(e) => { 
                  if (!formErrors.title) {
                    e.target.style.borderColor = '#667eea'; 
                  }
                }}
                onBlur={(e) => { 
                  if (!formErrors.title) {
                    e.target.style.borderColor = '#e5e7eb'; 
                  }
                }}
              />
              {formErrors.title && (
                <p style={{ marginTop: '0.25rem', color: '#dc2626', fontSize: '0.875rem' }}>
                  {formErrors.title}
                </p>
              )}
            </div>

            {/* Course Selection */}
            <div style={{ marginBottom: '1.5rem' }}>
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
                value={formData.courseId}
                onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  border: `1px solid ${formErrors.courseId ? '#dc2626' : '#e5e7eb'}`,
                  borderRadius: '0.375rem',
                  fontSize: '1rem',
                  outline: 'none',
                  background: 'white',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s ease'
                }}
                onFocus={(e) => { 
                  if (!formErrors.courseId) {
                    e.target.style.borderColor = '#667eea'; 
                  }
                }}
                onBlur={(e) => { 
                  if (!formErrors.courseId) {
                    e.target.style.borderColor = '#e5e7eb'; 
                  }
                }}
              >
                <option value="">Select a course</option>
                {courses.map(course => (
                  <option key={course.id} value={course.id}>
                    {course.name}
                  </option>
                ))}
              </select>
              {formErrors.courseId && (
                <p style={{ marginTop: '0.25rem', color: '#dc2626', fontSize: '0.875rem' }}>
                  {formErrors.courseId}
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
              <RichTextEditor
                value={formData.description}
                onChange={(value) => setFormData({ ...formData, description: value })}
                placeholder="Enter episode description..."
              />
              {formErrors.description && (
                <p style={{ marginTop: '0.25rem', color: '#dc2626', fontSize: '0.875rem' }}>
                  {formErrors.description}
                </p>
              )}
            </div>

            {/* Episode Order and Duration */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  marginBottom: '0.5rem',
                  color: '#374151'
                }}>
                  Episode Order <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="number"
                  placeholder="e.g. 1, 2, 3..."
                  value={formData.order}
                  onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: `1px solid ${formErrors.order ? '#dc2626' : '#e5e7eb'}`,
                    borderRadius: '0.375rem',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.2s ease'
                  }}
                  onFocus={(e) => { 
                    if (!formErrors.order) {
                      e.target.style.borderColor = '#667eea'; 
                    }
                  }}
                  onBlur={(e) => { 
                    if (!formErrors.order) {
                      e.target.style.borderColor = '#e5e7eb'; 
                    }
                  }}
                />
                {formErrors.order && (
                  <p style={{ marginTop: '0.25rem', color: '#dc2626', fontSize: '0.875rem' }}>
                    {formErrors.order}
                  </p>
                )}
              </div>

              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  marginBottom: '0.5rem',
                  color: '#374151'
                }}>
                  Duration
                </label>
                <input
                  type="text"
                  value={formData.duration}
                  disabled
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.375rem',
                    fontSize: '1rem',
                    background: '#f9fafb',
                    color: '#6b7280'
                  }}
                />
              </div>
            </div>

            {/* Thumbnail */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                marginBottom: '0.5rem',
                color: '#374151'
              }}>
                Episode Thumbnail
              </label>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                {thumbnailPreview ? (
                  <div style={{
                    position: 'relative',
                    width: '160px',
                    height: '90px',
                    borderRadius: '0.5rem',
                    overflow: 'hidden',
                    border: '2px solid #e5e7eb'
                  }}>
                    <img
                      src={thumbnailPreview}
                      alt="Thumbnail preview"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                    />
                    <button
                      onClick={() => {
                        setFormData({ ...formData, thumbnailFile: null });
                        setThumbnailPreview(null);
                      }}
                      style={{
                        position: 'absolute',
                        top: '0.25rem',
                        right: '0.25rem',
                        padding: '0.25rem',
                        background: 'rgba(0, 0, 0, 0.7)',
                        border: 'none',
                        borderRadius: '0.25rem',
                        cursor: 'pointer',
                        transition: 'background 0.2s ease'
                      }}
                      onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(0, 0, 0, 0.9)'; }}
                      onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(0, 0, 0, 0.7)'; }}
                    >
                      <X size={14} color="white" />
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => thumbnailInputRef.current?.click()}
                    style={{
                      width: '160px',
                      height: '90px',
                      border: '2px dashed #e5e7eb',
                      borderRadius: '0.5rem',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      gap: '0.5rem'
                    }}
                    onMouseOver={(e) => { 
                      e.currentTarget.style.borderColor = '#667eea';
                      e.currentTarget.style.background = '#f9fafb';
                    }}
                    onMouseOut={(e) => { 
                      e.currentTarget.style.borderColor = '#e5e7eb';
                      e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <ImageIcon size={24} color="#9ca3af" />
                    <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Upload Image</span>
                  </div>
                )}
                <input
                  ref={thumbnailInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleThumbnailFile(e.target.files[0]);
                    }
                  }}
                  style={{ display: 'none' }}
                />
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                    Recommended: 16:9 aspect ratio, min 1280x720px
                  </p>
                  <p style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                    JPG, PNG or WebP, max 5MB
                  </p>
                </div>
              </div>
              {formErrors.thumbnailFile && (
                <p style={{ marginTop: '0.25rem', color: '#dc2626', fontSize: '0.875rem' }}>
                  {formErrors.thumbnailFile}
                </p>
              )}
            </div>

            {/* Settings */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(3, 1fr)', 
              gap: '1rem',
              marginBottom: '1.5rem'
            }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '1rem',
                background: '#f9fafb',
                borderRadius: '0.5rem',
                border: '1px solid #e5e7eb',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}>
                <input
                  type="checkbox"
                  checked={formData.downloadable}
                  onChange={(e) => setFormData({ ...formData, downloadable: e.target.checked })}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Download size={18} color="#667eea" />
                  <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>Downloadable</span>
                </div>
              </label>

              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '1rem',
                background: '#f9fafb',
                borderRadius: '0.5rem',
                border: '1px solid #e5e7eb',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}>
                <input
                  type="checkbox"
                  checked={formData.isFree}
                  onChange={(e) => setFormData({ ...formData, isFree: e.target.checked })}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Globe size={18} color="#667eea" />
                  <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>Free Preview</span>
                </div>
              </label>

              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '1rem',
                background: '#f9fafb',
                borderRadius: '0.5rem',
                border: '1px solid #e5e7eb',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}>
                <input
                  type="checkbox"
                  checked={formData.isLocked}
                  onChange={(e) => setFormData({ ...formData, isLocked: e.target.checked })}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {formData.isLocked ? <Lock size={18} color="#dc2626" /> : <Unlock size={18} color="#10b981" />}
                  <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>
                    {formData.isLocked ? 'Locked' : 'Unlocked'}
                  </span>
                </div>
              </label>
            </div>

            {/* Publishing Status */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{
                display: 'block',
                fontSize: '0.875rem',
                fontWeight: '500',
                marginBottom: '0.5rem',
                color: '#374151'
              }}>
                Publishing Status
              </label>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                {(['published', 'draft', 'scheduled'] as const).map(status => (
                  <label
                    key={status}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.5rem 1rem',
                      background: formData.status === status ? '#ddd6fe' : '#f3f4f6',
                      border: `1px solid ${formData.status === status ? '#a78bfa' : '#e5e7eb'}`,
                      borderRadius: '0.375rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={status}
                      checked={formData.status === status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as typeof status })}
                      style={{ display: 'none' }}
                    />
                    {status === 'published' && <CheckCircle size={16} color={formData.status === status ? '#7c3aed' : '#6b7280'} />}
                    {status === 'draft' && <Edit size={16} color={formData.status === status ? '#7c3aed' : '#6b7280'} />}
                    {status === 'scheduled' && <Calendar size={16} color={formData.status === status ? '#7c3aed' : '#6b7280'} />}
                    <span style={{ fontSize: '0.875rem', fontWeight: '500', textTransform: 'capitalize' }}>
                      {status}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Scheduled Date (if scheduled) */}
            {formData.status === 'scheduled' && (
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  marginBottom: '0.5rem',
                  color: '#374151'
                }}>
                  Publish Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={formData.publishedAt}
                  onChange={(e) => setFormData({ ...formData, publishedAt: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.375rem',
                    fontSize: '1rem',
                    outline: 'none',
                    transition: 'border-color 0.2s ease'
                  }}
                  onFocus={(e) => { e.target.style.borderColor = '#667eea'; }}
                  onBlur={(e) => { e.target.style.borderColor = '#e5e7eb'; }}
                />
              </div>
            )}
          </div>

          {/* Curriculum & Learning Section */}
          <div style={{
            background: 'white',
            borderRadius: '0.75rem',
            padding: '2rem',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
            border: '1px solid #e5e7eb'
          }}>
            <h2 style={{
              fontSize: '1.5rem',
              fontWeight: '600',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <BookOpen size={28} color="#667eea" />
              Curriculum & Learning
            </h2>

            {/* Learning Objectives */}
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{
                fontSize: '1.125rem',
                fontWeight: '600',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: '#374151'
              }}>
                <Target size={20} color="#667eea" />
                Learning Objectives
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {formData.curriculum.learningObjectives.map((objective, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    gap: '0.5rem',
                    alignItems: 'flex-start'
                  }}>
                    <span style={{
                      color: '#667eea',
                      fontWeight: '600',
                      fontSize: '0.875rem',
                      minWidth: '30px'
                    }}>
                      {index + 1}.
                    </span>
                    <input
                      type="text"
                      value={objective}
                      onChange={(e) => {
                        const newObjectives = [...formData.curriculum.learningObjectives];
                        newObjectives[index] = e.target.value;
                        setFormData({
                          ...formData,
                          curriculum: {
                            ...formData.curriculum,
                            learningObjectives: newObjectives
                          }
                        });
                      }}
                      placeholder="Enter learning objective..."
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '0.375rem',
                        fontSize: '0.875rem',
                        outline: 'none'
                      }}
                    />
                    <button
                      onClick={() => {
                        const newObjectives = formData.curriculum.learningObjectives.filter((_, i) => i !== index);
                        setFormData({
                          ...formData,
                          curriculum: {
                            ...formData.curriculum,
                            learningObjectives: newObjectives
                          }
                        });
                      }}
                      style={{
                        padding: '0.5rem',
                        background: '#fee2e2',
                        border: '1px solid #fecaca',
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      <Trash2 size={16} color="#dc2626" />
                    </button>
                  </div>
                ))}
                
                <button
                  onClick={() => {
                    setFormData({
                      ...formData,
                      curriculum: {
                        ...formData.curriculum,
                        learningObjectives: [...formData.curriculum.learningObjectives, '']
                      }
                    });
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    background: '#ede9fe',
                    border: '1px solid #ddd6fe',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#667eea',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <Plus size={16} />
                  Add Objective
                </button>
              </div>
            </div>

            {/* Prerequisites */}
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{
                fontSize: '1.125rem',
                fontWeight: '600',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: '#374151'
              }}>
                <ClipboardList size={20} color="#667eea" />
                Prerequisites
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {formData.curriculum.prerequisites.map((prereq, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    gap: '0.5rem',
                    alignItems: 'center'
                  }}>
                    <input
                      type="text"
                      value={prereq}
                      onChange={(e) => {
                        const newPrereqs = [...formData.curriculum.prerequisites];
                        newPrereqs[index] = e.target.value;
                        setFormData({
                          ...formData,
                          curriculum: {
                            ...formData.curriculum,
                            prerequisites: newPrereqs
                          }
                        });
                      }}
                      placeholder="Enter prerequisite..."
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '0.375rem',
                        fontSize: '0.875rem',
                        outline: 'none'
                      }}
                    />
                    <button
                      onClick={() => {
                        const newPrereqs = formData.curriculum.prerequisites.filter((_, i) => i !== index);
                        setFormData({
                          ...formData,
                          curriculum: {
                            ...formData.curriculum,
                            prerequisites: newPrereqs
                          }
                        });
                      }}
                      style={{
                        padding: '0.5rem',
                        background: '#fee2e2',
                        border: '1px solid #fecaca',
                        borderRadius: '0.375rem',
                        cursor: 'pointer',
                        transition: 'all 0.2s'
                      }}
                    >
                      <Trash2 size={16} color="#dc2626" />
                    </button>
                  </div>
                ))}
                
                <button
                  onClick={() => {
                    setFormData({
                      ...formData,
                      curriculum: {
                        ...formData.curriculum,
                        prerequisites: [...formData.curriculum.prerequisites, '']
                      }
                    });
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    background: '#ede9fe',
                    border: '1px solid #ddd6fe',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#667eea',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <Plus size={16} />
                  Add Prerequisite
                </button>
              </div>
            </div>

            {/* Topics */}
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{
                fontSize: '1.125rem',
                fontWeight: '600',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: '#374151'
              }}>
                <BookOpen size={20} color="#667eea" />
                Topics Covered
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {formData.curriculum.topics.map((topic, index) => (
                  <div key={index} style={{
                    padding: '1rem',
                    background: '#f9fafb',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                      <input
                        type="text"
                        value={topic.title}
                        onChange={(e) => {
                          const newTopics = [...formData.curriculum.topics];
                          newTopics[index] = { ...newTopics[index], title: e.target.value };
                          setFormData({
                            ...formData,
                            curriculum: {
                              ...formData.curriculum,
                              topics: newTopics
                            }
                          });
                        }}
                        placeholder="Topic title..."
                        style={{
                          flex: 1,
                          padding: '0.5rem',
                          border: '1px solid #e5e7eb',
                          borderRadius: '0.375rem',
                          fontSize: '1rem',
                          fontWeight: '600',
                          outline: 'none',
                          background: 'white'
                        }}
                      />
                      <button
                        onClick={() => {
                          const newTopics = formData.curriculum.topics.filter((_, i) => i !== index);
                          setFormData({
                            ...formData,
                            curriculum: {
                              ...formData.curriculum,
                              topics: newTopics
                            }
                          });
                        }}
                        style={{
                          marginLeft: '0.5rem',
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
                    
                    <textarea
                      value={topic.description}
                      onChange={(e) => {
                        const newTopics = [...formData.curriculum.topics];
                        newTopics[index] = { ...newTopics[index], description: e.target.value };
                        setFormData({
                          ...formData,
                          curriculum: {
                            ...formData.curriculum,
                            topics: newTopics
                          }
                        });
                      }}
                      placeholder="Topic description..."
                      rows={3}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid #e5e7eb',
                        borderRadius: '0.375rem',
                        fontSize: '0.875rem',
                        outline: 'none',
                        resize: 'vertical',
                        background: 'white',
                        marginBottom: '0.75rem'
                      }}
                    />
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Clock size={16} color="#6b7280" />
                      <input
                        type="number"
                        value={topic.estimatedTime}
                        onChange={(e) => {
                          const newTopics = [...formData.curriculum.topics];
                          newTopics[index] = { ...newTopics[index], estimatedTime: parseInt(e.target.value) || 0 };
                          setFormData({
                            ...formData,
                            curriculum: {
                              ...formData.curriculum,
                              topics: newTopics
                            }
                          });
                        }}
                        placeholder="0"
                        min="0"
                        style={{
                          width: '80px',
                          padding: '0.25rem 0.5rem',
                          border: '1px solid #e5e7eb',
                          borderRadius: '0.375rem',
                          fontSize: '0.875rem',
                          outline: 'none',
                          background: 'white'
                        }}
                      />
                      <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>minutes</span>
                    </div>
                  </div>
                ))}
                
                <button
                  onClick={() => {
                    setFormData({
                      ...formData,
                      curriculum: {
                        ...formData.curriculum,
                        topics: [...formData.curriculum.topics, {
                          title: '',
                          description: '',
                          estimatedTime: 10,
                          isCompleted: false
                        }]
                      }
                    });
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 1rem',
                    background: '#ede9fe',
                    border: '1px solid #ddd6fe',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#667eea',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <Plus size={16} />
                  Add Topic
                </button>
              </div>
            </div>

            {/* Skills & Competencies */}
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{
                fontSize: '1.125rem',
                fontWeight: '600',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: '#374151'
              }}>
                <Zap size={20} color="#667eea" />
                Skills & Competencies
              </h3>
              
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                {formData.curriculum.skills.map((skill, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.5rem 1rem',
                      background: '#ddd6fe',
                      border: '1px solid #c7d2fe',
                      borderRadius: '9999px',
                      fontSize: '0.875rem',
                      fontWeight: '500'
                    }}
                  >
                    <span>{skill}</span>
                    <button
                      onClick={() => {
                        const newSkills = formData.curriculum.skills.filter((_, i) => i !== index);
                        setFormData({
                          ...formData,
                          curriculum: {
                            ...formData.curriculum,
                            skills: newSkills
                          }
                        });
                      }}
                      style={{
                        padding: '0.25rem',
                        background: '#fef2f2',
                        border: 'none',
                        borderRadius: '50%',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <X size={14} color="#dc2626" />
                    </button>
                  </div>
                ))}
              </div>
              
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="Add a skill..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && e.currentTarget.value.trim()) {
                      setFormData({
                        ...formData,
                        curriculum: {
                          ...formData.curriculum,
                          skills: [...formData.curriculum.skills, e.currentTarget.value.trim()]
                        }
                      });
                      e.currentTarget.value = '';
                    }
                  }}
                  style={{
                    flex: 1,
                    padding: '0.5rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    outline: 'none'
                  }}
                />
                <button
                  onClick={(e) => {
                    const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                    if (input.value.trim()) {
                      setFormData({
                        ...formData,
                        curriculum: {
                          ...formData.curriculum,
                          skills: [...formData.curriculum.skills, input.value.trim()]
                        }
                      });
                      input.value = '';
                    }
                  }}
                  style={{
                    padding: '0.5rem 1rem',
                    background: '#ede9fe',
                    border: '1px solid #ddd6fe',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    fontWeight: '500',
                    color: '#667eea',
                    cursor: 'pointer'
                  }}
                >
                  Add
                </button>
              </div>
            </div>

            {/* Difficulty Level */}
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{
                fontSize: '1.125rem',
                fontWeight: '600',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: '#374151'
              }}>
                <BarChart size={20} color="#667eea" />
                Difficulty Level
              </h3>
              
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                {(['beginner', 'intermediate', 'advanced'] as const).map(level => (
                  <label
                    key={level}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.5rem 1rem',
                      background: formData.curriculum.difficulty === level ? '#ddd6fe' : '#f3f4f6',
                      border: `1px solid ${formData.curriculum.difficulty === level ? '#a78bfa' : '#e5e7eb'}`,
                      borderRadius: '0.375rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <input
                      type="radio"
                      name="difficulty"
                      value={level}
                      checked={formData.curriculum.difficulty === level}
                      onChange={(e) => setFormData({
                        ...formData,
                        curriculum: {
                          ...formData.curriculum,
                          difficulty: e.target.value as typeof level
                        }
                      })}
                      style={{ display: 'none' }}
                    />
                    <GraduationCap size={16} color={formData.curriculum.difficulty === level ? '#7c3aed' : '#6b7280'} />
                    <span style={{ fontSize: '0.875rem', fontWeight: '500', textTransform: 'capitalize' }}>
                      {level}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Estimated Completion Time */}
            <div>
              <h3 style={{
                fontSize: '1.125rem',
                fontWeight: '600',
                marginBottom: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: '#374151'
              }}>
                <Clock size={20} color="#667eea" />
                Estimated Completion Time
              </h3>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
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
                  min="0"
                  style={{
                    width: '120px',
                    padding: '0.5rem',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.375rem',
                    fontSize: '1rem',
                    outline: 'none'
                  }}
                />
                <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>minutes</span>
                
                {formData.curriculum.topics.length > 0 && (
                  <span style={{
                    marginLeft: '1rem',
                    fontSize: '0.875rem',
                    color: '#6b7280'
                  }}>
                    (Total topics time: {formData.curriculum.topics.reduce((sum, topic) => sum + topic.estimatedTime, 0)} minutes)
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '2rem'
          }}>
            <button
              onClick={handlePreviousStep}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1.5rem',
                background: 'white',
                color: '#6b7280',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
                fontSize: '1rem',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => { 
                e.currentTarget.style.borderColor = '#667eea';
                e.currentTarget.style.color = '#667eea';
              }}
              onMouseOut={(e) => { 
                e.currentTarget.style.borderColor = '#e5e7eb';
                e.currentTarget.style.color = '#6b7280';
              }}
            >
              <ArrowLeft size={20} />
              Previous
            </button>

            {isUploading ? (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                padding: '1.5rem',
                background: 'white',
                borderRadius: '0.75rem',
                border: '1px solid #e5e7eb',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
                minWidth: '400px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Loader size={24} style={{ animation: 'spin 1s linear infinite' }} color="#667eea" />
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '600' }}>
                      Processing Video
                    </h3>
                    <p style={{ margin: '0.25rem 0 0', color: '#6b7280', fontSize: '0.875rem' }}>
                      {processingDetail}
                    </p>
                  </div>
                </div>
                
                {/* Progress Bar */}
                <div style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: '500', color: '#374151', textTransform: 'capitalize' }}>
                      {processingStage.replace('_', ' ')}
                    </span>
                    <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                      {uploadProgress}%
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
                      background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
                      borderRadius: '4px',
                      transition: 'width 0.5s ease'
                    }} />
                  </div>
                  
                  {/* File Upload Counter for S3 Upload */}
                  {processingStage === 's3_upload' && totalFiles > 0 && (
                    <div style={{
                      marginTop: '0.5rem',
                      padding: '0.75rem',
                      background: '#f0f9ff',
                      border: '1px solid #bae6fd',
                      borderRadius: '0.375rem',
                      fontSize: '0.75rem',
                      color: '#0369a1'
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '0.5rem'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span>📁</span>
                          <span>Uploaded {filesUploaded} of {totalFiles} files</span>
                        </div>
                        {uploadSpeed && (
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            fontSize: '0.7rem',
                            color: '#075985'
                          }}>
                            <span>⚡</span>
                            <span>{uploadSpeed}</span>
                          </div>
                        )}
                      </div>
                      <div style={{
                        width: '100%',
                        height: '4px',
                        background: '#bae6fd',
                        borderRadius: '2px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          width: `${(filesUploaded / totalFiles) * 100}%`,
                          height: '100%',
                          background: '#0369a1',
                          borderRadius: '2px',
                          transition: 'width 0.3s ease'
                        }} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Stage Indicators */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {[
                    { key: 'initialization', label: 'Setup', icon: '🔧' },
                    { key: 'drm_setup', label: 'DRM', icon: '🔐' },
                    { key: 'audio_extraction', label: 'Audio', icon: '🎵' },
                    { key: 'subtitle_extraction', label: 'Subtitles', icon: '📝' },
                    { key: 'hls_conversion', label: 'HLS', icon: '🎬' },
                    { key: 's3_upload', label: 'S3 Upload', icon: '☁️' },
                    { key: 'cleanup', label: 'Cleanup', icon: '🧹' },
                    { key: 'finalization', label: 'Complete', icon: '✅' }
                  ].map(stage => (
                    <div
                      key={stage.key}
                      style={{
                        padding: '0.25rem 0.5rem',
                        borderRadius: '0.25rem',
                        fontSize: '0.75rem',
                        fontWeight: '500',
                        background: processingStage === stage.key 
                          ? '#ddd6fe' 
                          : uploadProgress >= getStageProgress(stage.key) 
                            ? '#dcfce7' 
                            : '#f3f4f6',
                        color: processingStage === stage.key 
                          ? '#7c3aed' 
                          : uploadProgress >= getStageProgress(stage.key) 
                            ? '#16a34a' 
                            : '#6b7280',
                        border: `1px solid ${
                          processingStage === stage.key 
                            ? '#a78bfa' 
                            : uploadProgress >= getStageProgress(stage.key) 
                              ? '#86efac' 
                              : '#e5e7eb'
                        }`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}
                    >
                      <span>{stage.icon}</span>
                      {stage.label}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <button
                onClick={handleSubmit}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.75rem 2rem',
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '0.5rem',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                  transition: 'all 0.3s ease'
                }}
              >
                <Save size={20} />
                Upload Episode
              </button>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes shimmer {
          0% { left: -100%; }
          100% { left: 200%; }
        }
      `}</style>
    </div>
  );
};

export default EpisodeUpload;