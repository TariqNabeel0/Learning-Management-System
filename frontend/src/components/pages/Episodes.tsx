import React, { useState, useEffect, useRef } from 'react';
import { Plus, Edit, Trash2, Search, Video, Lock, Unlock, Clock, ChevronDown, ChevronRight, Loader, GripVertical, PlayCircle, Upload, FileVideo, X } from 'lucide-react';
import { Episode, Module } from '../../types/episode';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import DRMVideoPlayer from '../DRMVideoPlayer';
import moduleService from '../../services/moduleService';

const Episodes: React.FC = () => {
  const [modules, setModules] = useState<Module[]>([]);
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddEpisodeModal, setShowAddEpisodeModal] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [editingEpisode, setEditingEpisode] = useState<Episode | null>(null);
  const [selectedModuleForEpisode, setSelectedModuleForEpisode] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadedVideo, setUploadedVideo] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [selectedEpisodeToPlay, setSelectedEpisodeToPlay] = useState<Episode | null>(null);

  const [moduleFormData, setModuleFormData] = useState({
    title: '',
    description: '',
    order: 0
  });

  const [episodeFormData, setEpisodeFormData] = useState({
    title: '',
    description: '',
    thumbnail: '',
    videoUrl: ''
  });

  // Load modules data
  useEffect(() => {
    loadModules();
  }, []);

  // Cleanup video preview URL on unmount
  useEffect(() => {
    return () => {
      if (videoPreviewUrl) {
        URL.revokeObjectURL(videoPreviewUrl);
      }
    };
  }, [videoPreviewUrl]);

  const loadModules = async () => {
    try {
      setLoading(true);
      // For now, we'll use a hardcoded courseId. In a real app, this would come from props or route params
      const courseId = 'course1';
      const fetchedModules = await moduleService.getModulesByCourse(courseId);
      
      // If no modules exist, create empty array
      const modulesData = fetchedModules || [];
      
      // Note: Blob URLs from previous sessions won't work after page reload
      // This is a limitation of using local storage without a backend
      modulesData.forEach(module => {
        module.episodes.forEach(episode => {
          if (episode.videoUrl?.startsWith('blob:')) {
            console.warn(`Episode "${episode.title}" has a blob URL that is no longer valid after page reload`);
          }
        });
      });
      
      setModules(modulesData);
      // Expand all modules by default
      setExpandedModules(new Set(modulesData.map(m => m.id)));
    } catch (error) {
      console.error('Error loading modules:', error);
      // If error occurs (like API not implemented yet), use empty array
      setModules([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleModule = (moduleId: string) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleId)) {
      newExpanded.delete(moduleId);
    } else {
      newExpanded.add(moduleId);
    }
    setExpandedModules(newExpanded);
  };

  const handleAddModule = async () => {
    try {
      setLoading(true);
      
      const moduleData = {
        courseId: 'course1', // In a real app, this would come from props or route params
        title: moduleFormData.title,
        description: moduleFormData.description,
        order: modules.length + 1
      };
      
      const newModule = await moduleService.createModule(moduleData);
      
      // Add the new module to the list
      setModules([...modules, newModule]);
      
      // Expand the new module
      const newExpanded = new Set(expandedModules);
      newExpanded.add(newModule.id);
      setExpandedModules(newExpanded);
      
      setShowAddModal(false);
      setModuleFormData({ title: '', description: '', order: 0 });
    } catch (error) {
      console.error('Error creating module:', error);
      alert('Failed to create module. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVideoSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      console.log('No file selected');
      return;
    }

    console.log('File selected:', file.name, 'Type:', file.type, 'Size:', file.size);

    // More flexible video type checking
    const videoExtensions = ['.mp4', '.webm', '.mov', '.avi', '.mkv', '.m4v', '.mpg', '.mpeg'];
    const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    const isVideo = file.type.startsWith('video/') || videoExtensions.includes(fileExtension);

    if (!isVideo) {
      alert('Please select a valid video file (MP4, WebM, MOV, AVI, MKV)');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    // Validate file size
    const maxSize = 500 * 1024 * 1024; // 500MB
    if (file.size > maxSize) {
      alert('File size exceeds 500MB limit');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }
    
    setUploadedVideo(file);
    // Create a preview URL for the video
    const url = URL.createObjectURL(file);
    setVideoPreviewUrl(url);
    
    // Extract video metadata
    const video = document.createElement('video');
    video.preload = 'metadata';
    
    video.onloadedmetadata = () => {
      const duration = Math.floor(video.duration);
      const minutes = Math.floor(duration / 60);
      const seconds = duration % 60;
      setEpisodeFormData({
        ...episodeFormData,
        title: file.name.replace(/\.[^/.]+$/, '') // Remove file extension
      });
      console.log('Video metadata loaded:', { duration, minutes, seconds });
    };

    video.onerror = (e) => {
      console.error('Error loading video:', e);
      alert('Error loading video file. Please try a different file.');
      handleRemoveVideo();
    };

    video.src = url;
  };

  const handleRemoveVideo = () => {
    setUploadedVideo(null);
    if (videoPreviewUrl) {
      URL.revokeObjectURL(videoPreviewUrl);
      setVideoPreviewUrl('');
    }
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAddEpisode = async () => {
    if (!selectedModuleForEpisode || !uploadedVideo) return;
    
    const moduleIndex = modules.findIndex(m => m.id === selectedModuleForEpisode);
    if (moduleIndex === -1) return;
    
    try {
      setUploadProgress(10);
      
      // Convert file to base64 for upload
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const base64 = reader.result as string;
          resolve(base64);
        };
        reader.onerror = reject;
        reader.readAsDataURL(uploadedVideo);
      });

      const base64Data = await base64Promise;
      setUploadProgress(30);
      
      // Import and call the upload function
      let videoUrl = '';
      
      try {
        const { UploadVideoBase64 } = await import('../../../wailsjs/go/main/App');
        
        if (typeof UploadVideoBase64 === 'function') {
          console.log('Uploading video to S3...');
          videoUrl = await UploadVideoBase64(base64Data, uploadedVideo.name);
          console.log('Video uploaded successfully:', videoUrl);
        } else {
          throw new Error('UploadVideoBase64 function not available');
        }
      } catch (uploadError) {
        console.warn('S3 upload not available, using local blob URL:', uploadError);
        // Use the blob URL as fallback for local development
        videoUrl = videoPreviewUrl;
        console.log('Using blob URL as fallback:', videoUrl);
      }
      
      setUploadProgress(90);
      
      if (!videoUrl) {
        throw new Error('No video URL available');
      }
      
      const episodeData = {
        courseId: 'course1',
        moduleId: selectedModuleForEpisode,
        title: episodeFormData.title,
        description: episodeFormData.description || '',
        duration: '0:00', // Default duration, will be calculated from video
        order: modules[moduleIndex].episodes.length + 1,
        isLocked: false, // Default to unlocked
        thumbnail: '🎥',
        videoUrl: videoUrl,
        hasSequentialDependency: false // Default to no dependency
      };
      
      console.log('Episode data before creation:', episodeData);
      
      const newEpisode = await moduleService.createEpisode(episodeData);
      
      console.log('Created episode:', newEpisode);
      console.log('Episode has videoUrl:', newEpisode.videoUrl);
      
      // Update the local state to include the new episode
      const updatedModules = [...modules];
      updatedModules[moduleIndex].episodes.push(newEpisode);
      setModules(updatedModules);
      
      setUploadProgress(100);
      
      // Reset form after a short delay
      setTimeout(() => {
        setShowAddEpisodeModal(false);
        setEpisodeFormData({
          title: '',
          description: '',
          thumbnail: '',
          videoUrl: ''
        });
        handleRemoveVideo();
        setEditingEpisode(null);
      }, 500);
      
    } catch (error) {
      console.error('Error uploading video:', error);
      alert('Failed to upload video: ' + (error as Error).message);
      setUploadProgress(0);
    }
  };

  const handleUpdateEpisode = async () => {
    if (!editingEpisode || !selectedModuleForEpisode) return;
    
    try {
      setLoading(true);
      
      const updatedEpisodeData = {
        id: editingEpisode.id,
        courseId: editingEpisode.courseId || 'course1',
        moduleId: selectedModuleForEpisode,
        title: episodeFormData.title,
        description: episodeFormData.description || '',
        duration: editingEpisode.duration || '0:00', // Keep existing duration
        order: editingEpisode.order,
        isLocked: editingEpisode.isLocked || false, // Keep existing value
        thumbnail: editingEpisode.thumbnail || '🎥',
        videoUrl: editingEpisode.videoUrl || '',
        hasSequentialDependency: editingEpisode.hasSequentialDependency || false // Keep existing value
      };
      
      const updatedEpisode = await moduleService.updateEpisode(editingEpisode.id, updatedEpisodeData);
      
      // Update the local state
      const updatedModules = modules.map(module => {
        if (module.id === selectedModuleForEpisode) {
          return {
            ...module,
            episodes: module.episodes.map(ep => 
              ep.id === editingEpisode.id ? updatedEpisode : ep
            )
          };
        }
        return module;
      });
      
      setModules(updatedModules);
      
      // Close modal and reset form
      setShowAddEpisodeModal(false);
      setEpisodeFormData({
        title: '',
        description: '',
        thumbnail: '',
        videoUrl: ''
      });
      setEditingEpisode(null);
      
    } catch (error) {
      console.error('Error updating episode:', error);
      alert('Failed to update episode. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteModule = async (moduleId: string) => {
    if (window.confirm('Are you sure you want to delete this module and all its episodes?')) {
      try {
        setLoading(true);
        await moduleService.deleteModule(moduleId);
        setModules(modules.filter(m => m.id !== moduleId));
      } catch (error) {
        console.error('Error deleting module:', error);
        alert('Failed to delete module. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleDeleteEpisode = async (moduleId: string, episodeId: string) => {
    if (window.confirm('Are you sure you want to delete this episode?')) {
      try {
        setLoading(true);
        await moduleService.deleteEpisode(episodeId);
        
        const updatedModules = modules.map(module => {
          if (module.id === moduleId) {
            return {
              ...module,
              episodes: module.episodes.filter(ep => ep.id !== episodeId)
            };
          }
          return module;
        });
        setModules(updatedModules);
      } catch (error) {
        console.error('Error deleting episode:', error);
        alert('Failed to delete episode. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const onDragEnd = (result: any) => {
    if (!result.destination) return;
    
    const { source, destination, type } = result;
    
    if (type === 'module') {
      const reorderedModules = Array.from(modules);
      const [removed] = reorderedModules.splice(source.index, 1);
      reorderedModules.splice(destination.index, 0, removed);
      
      // Update order numbers
      const updatedModules = reorderedModules.map((module, index) => ({
        ...module,
        order: index + 1
      }));
      
      setModules(updatedModules);
    } else if (type === 'episode') {
      const moduleId = source.droppableId.replace('episodes-', '');
      const moduleIndex = modules.findIndex(m => m.id === moduleId);
      
      if (moduleIndex !== -1) {
        const updatedModules = [...modules];
        const episodes = Array.from(updatedModules[moduleIndex].episodes);
        const [removed] = episodes.splice(source.index, 1);
        episodes.splice(destination.index, 0, removed);
        
        // Update order numbers
        updatedModules[moduleIndex].episodes = episodes.map((episode, index) => ({
          ...episode,
          order: index + 1
        }));
        
        setModules(updatedModules);
      }
    }
  };

  const filteredModules = modules.filter(module => {
    const moduleMatches = module.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         module.description.toLowerCase().includes(searchTerm.toLowerCase());
    const episodeMatches = module.episodes.some(ep => 
      ep.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ep.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return moduleMatches || episodeMatches;
  });

  const totalStats = {
    modules: modules.length,
    episodes: modules.reduce((sum, m) => sum + m.episodes.length, 0),
    completedEpisodes: modules.reduce((sum, m) => 
      sum + m.episodes.filter(ep => ep.isCompleted).length, 0),
    totalDuration: modules.reduce((sum, m) => 
      sum + m.episodes.reduce((epSum, ep) => {
        const [minutes, seconds] = ep.duration.split(':').map(Number);
        return epSum + (minutes || 0) * 60 + (seconds || 0);
      }, 0), 0)
  };

  const formatTotalDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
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
      marginBottom: '2rem'
    },
    headerContent: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap' as 'wrap',
      gap: '1rem'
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
    headerButtons: {
      display: 'flex',
      gap: '1rem',
      alignItems: 'center'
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
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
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
      transition: 'all 0.3s ease'
    },
    searchBox: {
      position: 'relative' as 'relative',
      marginBottom: '2rem'
    },
    searchInput: {
      width: '100%',
      maxWidth: '400px',
      padding: '0.75rem 1rem 0.75rem 3rem',
      border: '2px solid #e5e7eb',
      borderRadius: '0.75rem',
      fontSize: '0.875rem',
      transition: 'all 0.3s ease'
    },
    moduleList: {
      display: 'flex',
      flexDirection: 'column' as 'column',
      gap: '1rem'
    },
    moduleCard: {
      background: 'white',
      borderRadius: '1rem',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
      overflow: 'hidden',
      transition: 'all 0.3s ease'
    },
    moduleHeader: {
      padding: '1.5rem',
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      cursor: 'pointer',
      borderBottom: '1px solid #e5e7eb'
    },
    episodeList: {
      background: '#f9fafb'
    },
    episodeCard: {
      padding: '1rem 1.5rem',
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      borderBottom: '1px solid #e5e7eb',
      background: 'white',
      transition: 'all 0.3s ease'
    },
    modalOverlay: {
      position: 'fixed' as 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      animation: 'fadeIn 0.3s ease-out'
    },
    modal: {
      backgroundColor: 'white',
      borderRadius: '1.5rem',
      width: '90%',
      maxWidth: '600px',
      maxHeight: '90vh',
      overflow: 'auto',
      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.2)',
      animation: 'slideUp 0.3s ease-out'
    },
    modalHeader: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '2rem',
      color: 'white'
    },
    modalBody: {
      padding: '2rem'
    },
    formGroup: {
      marginBottom: '1.5rem'
    },
    label: {
      display: 'block',
      marginBottom: '0.5rem',
      fontSize: '0.875rem',
      fontWeight: '600',
      color: '#374151'
    },
    input: {
      width: '100%',
      padding: '0.75rem 1rem',
      border: '2px solid #e5e7eb',
      borderRadius: '0.75rem',
      fontSize: '1rem',
      transition: 'all 0.3s ease'
    },
    textarea: {
      width: '100%',
      padding: '0.75rem 1rem',
      border: '2px solid #e5e7eb',
      borderRadius: '0.75rem',
      fontSize: '1rem',
      transition: 'all 0.3s ease',
      minHeight: '100px',
      resize: 'vertical' as 'vertical'
    },
    select: {
      width: '100%',
      padding: '0.75rem 1rem',
      border: '2px solid #e5e7eb',
      borderRadius: '0.75rem',
      fontSize: '1rem',
      transition: 'all 0.3s ease',
      background: 'white'
    },
    modalActions: {
      display: 'flex',
      gap: '1rem',
      justifyContent: 'flex-end',
      padding: '1.5rem',
      borderTop: '1px solid #e5e7eb',
      background: '#f9fafb'
    },
    btnSecondary: {
      padding: '0.75rem 1.5rem',
      border: '2px solid #e5e7eb',
      borderRadius: '0.75rem',
      background: 'white',
      color: '#6b7280',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    btnSave: {
      padding: '0.75rem 2rem',
      border: 'none',
      borderRadius: '0.75rem',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
    },
    uploadArea: {
      border: '2px dashed #e5e7eb',
      borderRadius: '1rem',
      padding: '3rem',
      textAlign: 'center' as 'center',
      background: '#f9fafb',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    uploadAreaHover: {
      borderColor: '#667eea',
      background: '#f3f4ff'
    },
    uploadedVideo: {
      background: '#f9fafb',
      borderRadius: '1rem',
      padding: '1.5rem',
      marginBottom: '1.5rem'
    },
    videoPreview: {
      width: '100%',
      maxHeight: '300px',
      borderRadius: '0.75rem',
      marginBottom: '1rem'
    },
    progressBar: {
      height: '8px',
      background: '#e5e7eb',
      borderRadius: '4px',
      overflow: 'hidden',
      marginTop: '1rem'
    },
    progressFill: {
      height: '100%',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: '4px',
      transition: 'width 0.3s ease'
    }
  };

  return (
    <div style={{ ...styles.page, marginLeft: '40px' }}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <div>
            <h1 style={styles.title}>Episodes</h1>
            <p style={styles.subtitle}>Manage course modules and episodes</p>
          </div>
          <div style={styles.headerButtons}>
            <button 
              style={styles.btnPrimary}
              onClick={() => {
                setSelectedModuleForEpisode(modules[0]?.id || '');
                setShowAddEpisodeModal(true);
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.15)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.1)';
              }}
            >
              <Plus size={20} />
              Add Episode
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={styles.statsGrid}>
        <div style={{ ...styles.statCard, background: 'linear-gradient(135deg, #fff 0%, #f0f0ff 100%)' }}>
          <div style={{
            width: '50px',
            height: '50px',
            borderRadius: '0.75rem',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <Video size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1a202c' }}>{totalStats.modules}</h3>
            <p style={{ fontSize: '0.875rem', color: '#718096' }}>Modules</p>
          </div>
        </div>

        <div style={{ ...styles.statCard, background: 'linear-gradient(135deg, #fff 0%, #f0fff4 100%)' }}>
          <div style={{
            width: '50px',
            height: '50px',
            borderRadius: '0.75rem',
            background: 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <PlayCircle size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1a202c' }}>{totalStats.episodes}</h3>
            <p style={{ fontSize: '0.875rem', color: '#718096' }}>Total Episodes</p>
          </div>
        </div>

        <div style={{ ...styles.statCard, background: 'linear-gradient(135deg, #fff 0%, #fffbeb 100%)' }}>
          <div style={{
            width: '50px',
            height: '50px',
            borderRadius: '0.75rem',
            background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            <Clock size={24} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1a202c' }}>
              {formatTotalDuration(totalStats.totalDuration)}
            </h3>
            <p style={{ fontSize: '0.875rem', color: '#718096' }}>Total Duration</p>
          </div>
        </div>

        <div style={{ ...styles.statCard, background: 'linear-gradient(135deg, #fff 0%, #fef2f2 100%)' }}>
          <div style={{
            width: '50px',
            height: '50px',
            borderRadius: '0.75rem',
            background: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white'
          }}>
            ✓
          </div>
          <div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#1a202c' }}>{totalStats.completedEpisodes}</h3>
            <p style={{ fontSize: '0.875rem', color: '#718096' }}>Completed</p>
          </div>
        </div>
      </div>

      {/* Search */}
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
          placeholder="Search modules or episodes..."
          style={styles.searchInput}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Modules List */}
      <div style={{ marginBottom: '1rem' }}>
        <button 
          style={{
            ...styles.btnPrimary,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white'
          }}
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={20} />
          Add Module
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <Loader size={40} style={{ animation: 'spin 1s linear infinite', color: '#667eea' }} />
        </div>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="modules" type="module">
            {(provided) => (
              <div 
                {...provided.droppableProps}
                ref={provided.innerRef}
                style={styles.moduleList}
              >
                {filteredModules.map((module, index) => (
                  <Draggable key={module.id} draggableId={module.id} index={index}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        style={{
                          ...styles.moduleCard,
                          ...provided.draggableProps.style,
                          opacity: snapshot.isDragging ? 0.8 : 1
                        }}
                      >
                        <div style={styles.moduleHeader} onClick={() => toggleModule(module.id)}>
                          <div {...provided.dragHandleProps} style={{ cursor: 'grab' }}>
                            <GripVertical size={20} color="#9ca3af" />
                          </div>
                          {expandedModules.has(module.id) ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                          <div style={{ flex: 1 }}>
                            <h3 style={{ fontSize: '1.125rem', fontWeight: '600' }}>{module.title}</h3>
                            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
                              {module.description}
                            </p>
                            <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.5rem' }}>
                              {module.episodes.length} episodes
                            </p>
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                              style={{
                                padding: '0.5rem',
                                border: 'none',
                                borderRadius: '0.5rem',
                                background: '#e0e7ff',
                                color: '#4f46e5',
                                cursor: 'pointer'
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingModule(module);
                                setModuleFormData({
                                  title: module.title,
                                  description: module.description,
                                  order: module.order
                                });
                                setShowAddModal(true);
                              }}
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              style={{
                                padding: '0.5rem',
                                border: 'none',
                                borderRadius: '0.5rem',
                                background: '#fee2e2',
                                color: '#dc2626',
                                cursor: 'pointer'
                              }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteModule(module.id);
                              }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>

                        {expandedModules.has(module.id) && (
                          <Droppable droppableId={`episodes-${module.id}`} type="episode">
                            {(provided) => (
                              <div
                                {...provided.droppableProps}
                                ref={provided.innerRef}
                                style={styles.episodeList}
                              >
                                {module.episodes.map((episode, epIndex) => (
                                  <Draggable key={episode.id} draggableId={episode.id} index={epIndex}>
                                    {(provided, snapshot) => (
                                      <div
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        style={{
                                          ...styles.episodeCard,
                                          ...provided.draggableProps.style,
                                          opacity: snapshot.isDragging ? 0.8 : 1
                                        }}
                                      >
                                        <div {...provided.dragHandleProps} style={{ cursor: 'grab' }}>
                                          <GripVertical size={16} color="#9ca3af" />
                                        </div>
                                        <div style={{ fontSize: '1.5rem' }}>{episode.thumbnail}</div>
                                        <div style={{ flex: 1 }}>
                                          <h4 style={{ fontSize: '1rem', fontWeight: '600' }}>
                                            {episode.title}
                                            {!episode.videoUrl && (
                                              <span style={{ fontSize: '0.75rem', color: '#ef4444', marginLeft: '0.5rem' }}>
                                                (No video)
                                              </span>
                                            )}
                                          </h4>
                                          <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>{episode.description}</p>
                                          <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', fontSize: '0.75rem', color: '#9ca3af' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                              <Clock size={14} /> {episode.duration}
                                            </span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                              {episode.isLocked ? <Lock size={14} /> : <Unlock size={14} />}
                                              {episode.isLocked ? 'Locked' : 'Unlocked'}
                                            </span>
                                            {episode.isCompleted && (
                                              <span style={{ color: '#10b981' }}>✓ Completed</span>
                                            )}
                                            {episode.videoUrl && (
                                              <span style={{ color: '#667eea', fontSize: '0.7rem' }}>[Has Video]</span>
                                            )}
                                          </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                          {episode.videoUrl && (
                                            <button
                                              style={{
                                                padding: '0.5rem',
                                                border: 'none',
                                                borderRadius: '0.5rem',
                                                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                color: 'white',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.25rem'
                                              }}
                                              onClick={() => {
                                                console.log('Playing episode:', episode.title, 'URL:', episode.videoUrl);
                                                setSelectedEpisodeToPlay(episode);
                                                setShowVideoPlayer(true);
                                              }}
                                              title="Play video"
                                            >
                                              <PlayCircle size={16} />
                                            </button>
                                          )}
                                          <button
                                            style={{
                                              padding: '0.5rem',
                                              border: 'none',
                                              borderRadius: '0.5rem',
                                              background: '#e0e7ff',
                                              color: '#4f46e5',
                                              cursor: 'pointer'
                                            }}
                                            onClick={() => {
                                              setEditingEpisode(episode);
                                              setEpisodeFormData({
                                                title: episode.title,
                                                description: episode.description,
                                                thumbnail: episode.thumbnail,
                                                videoUrl: episode.videoUrl || ''
                                              });
                                              setSelectedModuleForEpisode(module.id);
                                              setShowAddEpisodeModal(true);
                                            }}
                                          >
                                            <Edit size={16} />
                                          </button>
                                          <button
                                            style={{
                                              padding: '0.5rem',
                                              border: 'none',
                                              borderRadius: '0.5rem',
                                              background: '#fee2e2',
                                              color: '#dc2626',
                                              cursor: 'pointer'
                                            }}
                                            onClick={() => handleDeleteEpisode(module.id, episode.id)}
                                          >
                                            <Trash2 size={16} />
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                  </Draggable>
                                ))}
                                {provided.placeholder}
                              </div>
                            )}
                          </Droppable>
                        )}
                      </div>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      )}

      {/* Add/Edit Module Modal */}
      {showAddModal && (
        <div style={styles.modalOverlay} onClick={() => setShowAddModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={{ fontSize: '1.75rem', fontWeight: '700' }}>
                {editingModule ? 'Edit Module' : 'Add New Module'}
              </h2>
            </div>
            <div style={styles.modalBody}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Module Title</label>
                <input
                  type="text"
                  placeholder="e.g., Introduction to Web Development"
                  style={styles.input}
                  value={moduleFormData.title}
                  onChange={(e) => setModuleFormData({ ...moduleFormData, title: e.target.value })}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Description</label>
                <textarea
                  placeholder="Brief description of this module..."
                  style={styles.textarea}
                  value={moduleFormData.description}
                  onChange={(e) => setModuleFormData({ ...moduleFormData, description: e.target.value })}
                />
              </div>
            </div>
            <div style={styles.modalActions}>
              <button style={styles.btnSecondary} onClick={() => setShowAddModal(false)}>
                Cancel
              </button>
              <button 
                style={{
                  ...styles.btnSave,
                  opacity: loading ? 0.5 : 1,
                  cursor: loading ? 'not-allowed' : 'pointer'
                }} 
                onClick={handleAddModule}
                disabled={loading || !moduleFormData.title}
              >
                {loading ? 'Creating...' : (editingModule ? 'Update Module' : 'Create Module')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Episode Modal */}
      {showAddEpisodeModal && (
        <div style={styles.modalOverlay} onClick={() => setShowAddEpisodeModal(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={{ fontSize: '1.75rem', fontWeight: '700' }}>
                {editingEpisode ? 'Edit Episode' : 'Upload New Episode'}
              </h2>
              <p style={{ fontSize: '1rem', opacity: 0.9, marginTop: '0.5rem' }}>
                Upload a video file to create a new episode
              </p>
            </div>
            <div style={styles.modalBody}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Select Module</label>
                <select
                  style={styles.select}
                  value={selectedModuleForEpisode}
                  onChange={(e) => setSelectedModuleForEpisode(e.target.value)}
                >
                  <option value="">Choose a module for this episode</option>
                  {modules.map(module => (
                    <option key={module.id} value={module.id}>{module.title}</option>
                  ))}
                </select>
              </div>

              {!uploadedVideo && !editingEpisode ? (
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*,.mp4,.webm,.mov,.avi,.mkv,.m4v,.mpg,.mpeg"
                    onChange={handleVideoSelect}
                    style={{ display: 'none' }}
                  />
                  <div
                    style={styles.uploadArea}
                    onClick={() => {
                      console.log('Upload area clicked');
                      if (fileInputRef.current) {
                        fileInputRef.current.click();
                      } else {
                        console.error('File input ref is null');
                      }
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.borderColor = '#667eea';
                      e.currentTarget.style.background = '#f3f4ff';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.borderColor = '#e5e7eb';
                      e.currentTarget.style.background = '#f9fafb';
                    }}
                  >
                    <Upload size={48} color="#667eea" style={{ marginBottom: '1rem' }} />
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '0.5rem' }}>
                      Click to upload video
                    </h3>
                    <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                      MP4, WebM, MOV, AVI, MKV up to 500MB
                    </p>
                  </div>
                </div>
              ) : uploadedVideo ? (
                <div style={styles.uploadedVideo}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <FileVideo size={24} color="#667eea" />
                      <div>
                        <p style={{ fontWeight: '600' }}>{uploadedVideo.name}</p>
                        <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                          {(uploadedVideo.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      style={{
                        padding: '0.5rem',
                        border: 'none',
                        background: '#fee2e2',
                        borderRadius: '0.5rem',
                        cursor: 'pointer'
                      }}
                      onClick={handleRemoveVideo}
                    >
                      <X size={16} color="#dc2626" />
                    </button>
                  </div>

                  {videoPreviewUrl && (
                    <div style={{ marginBottom: '1rem' }}>
                      <DRMVideoPlayer 
                        src={videoPreviewUrl}
                        title="Video Preview"
                      />
                    </div>
                  )}

                  <div style={styles.formGroup}>
                    <label style={styles.label}>Episode Title</label>
                    <input
                      type="text"
                      placeholder="e.g., Introduction to HTML"
                      style={styles.input}
                      value={episodeFormData.title}
                      onChange={(e) => setEpisodeFormData({ ...episodeFormData, title: e.target.value })}
                    />
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>Description</label>
                    <textarea
                      placeholder="Brief description of the episode"
                      style={{ ...styles.input, minHeight: '100px', resize: 'vertical' }}
                      value={episodeFormData.description}
                      onChange={(e) => setEpisodeFormData({ ...episodeFormData, description: e.target.value })}
                    />
                  </div>


                  {uploadProgress > 0 && (
                    <div style={{ marginTop: '1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                        {uploadProgress < 100 ? (
                          <Loader size={20} style={{ animation: 'spin 1s linear infinite', color: '#667eea' }} />
                        ) : (
                          <div style={{ 
                            width: '20px', 
                            height: '20px', 
                            borderRadius: '50%', 
                            background: '#10b981',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                            ✓
                          </div>
                        )}
                        <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                          {uploadProgress < 30 ? 'Preparing upload...' :
                           uploadProgress < 90 ? 'Uploading to cloud...' :
                           uploadProgress < 100 ? 'Finalizing...' : 'Upload complete!'}
                        </p>
                      </div>
                      <div style={styles.progressBar}>
                        <div
                          style={{
                            ...styles.progressFill,
                            width: `${uploadProgress}%`,
                            transition: 'width 0.5s ease'
                          }}
                        />
                      </div>
                      <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.5rem', textAlign: 'right' }}>
                        {uploadProgress}%
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  {/* Editing existing episode */}
                  {editingEpisode?.videoUrl && (
                    <div style={{ marginBottom: '1.5rem' }}>
                      <div style={{ 
                        background: '#f3f4f6', 
                        padding: '1rem', 
                        borderRadius: '0.75rem',
                        border: '2px solid #e5e7eb'
                      }}>
                        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>
                          Current video:
                        </p>
                        <DRMVideoPlayer 
                          src={editingEpisode.videoUrl}
                          title="Current Video"
                        />
                      </div>
                    </div>
                  )}

                  <div style={styles.formGroup}>
                    <label style={styles.label}>Episode Title</label>
                    <input
                      type="text"
                      placeholder="e.g., Introduction to HTML"
                      style={styles.input}
                      value={episodeFormData.title}
                      onChange={(e) => setEpisodeFormData({ ...episodeFormData, title: e.target.value })}
                    />
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>Description</label>
                    <textarea
                      placeholder="Brief description of the episode"
                      style={{ ...styles.input, minHeight: '100px', resize: 'vertical' }}
                      value={episodeFormData.description}
                      onChange={(e) => setEpisodeFormData({ ...episodeFormData, description: e.target.value })}
                    />
                  </div>



                  <div style={{ 
                    marginTop: '1rem',
                    padding: '1rem',
                    background: '#fef3c7',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    color: '#92400e'
                  }}>
                    <strong>Note:</strong> To change the video, please create a new episode instead.
                  </div>
                </div>
              )}
            </div>
            <div style={styles.modalActions}>
              <button 
                style={styles.btnSecondary} 
                onClick={() => {
                  setShowAddEpisodeModal(false);
                  handleRemoveVideo();
                  setEditingEpisode(null);
                }}
              >
                Cancel
              </button>
              <button 
                style={{
                  ...styles.btnSave,
                  opacity: (!editingEpisode && (!uploadedVideo || !selectedModuleForEpisode)) || (uploadProgress > 0 && uploadProgress < 100) ? 0.5 : 1,
                  cursor: (!editingEpisode && (!uploadedVideo || !selectedModuleForEpisode)) || (uploadProgress > 0 && uploadProgress < 100) ? 'not-allowed' : 'pointer'
                }} 
                onClick={() => {
                  if (editingEpisode) {
                    handleUpdateEpisode();
                  } else if (uploadedVideo && selectedModuleForEpisode && (uploadProgress === 0 || uploadProgress === 100)) {
                    handleAddEpisode();
                  }
                }}
                disabled={(!editingEpisode && (!uploadedVideo || !selectedModuleForEpisode)) || (uploadProgress > 0 && uploadProgress < 100)}
              >
                {uploadProgress > 0 && uploadProgress < 100 ? 'Uploading...' : (editingEpisode ? 'Update Episode' : 'Upload Episode')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {showVideoPlayer && selectedEpisodeToPlay && (
        <div 
          style={{
            ...styles.modalOverlay,
            backgroundColor: 'rgba(0, 0, 0, 0.95)'
          }} 
          onClick={() => setShowVideoPlayer(false)}
        >
          <div 
            style={{
              width: '90%',
              maxWidth: '1200px',
              margin: 'auto',
              position: 'relative' as 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              style={{
                position: 'absolute' as 'absolute',
                top: '-50px',
                right: '0',
                background: 'none',
                border: 'none',
                color: 'white',
                cursor: 'pointer',
                padding: '0.5rem',
                fontSize: '1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                opacity: 0.8,
                transition: 'opacity 0.3s ease'
              }}
              onClick={() => setShowVideoPlayer(false)}
              onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
              onMouseLeave={(e) => e.currentTarget.style.opacity = '0.8'}
            >
              <X size={24} />
              Close
            </button>
            
            <DRMVideoPlayer 
              src={selectedEpisodeToPlay.videoUrl || ''}
              title={selectedEpisodeToPlay.title}
              onTimeUpdate={(currentTime, duration) => {
                // You can handle progress tracking here
                console.log(`Progress: ${Math.round((currentTime / duration) * 100)}%`);
              }}
              onComplete={() => {
                // Handle video completion
                console.log('Video completed');
                // You could mark the episode as completed here
              }}
            />
            
            <div style={{
              marginTop: '2rem',
              color: 'white'
            }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{selectedEpisodeToPlay.title}</h2>
              {selectedEpisodeToPlay.description && (
                <p style={{ fontSize: '1rem', opacity: 0.8 }}>{selectedEpisodeToPlay.description}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Episodes;