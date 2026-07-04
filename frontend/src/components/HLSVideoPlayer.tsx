import React, { useState, useRef, useEffect } from 'react';
import Hls from 'hls.js';
import { Play, Pause, Volume2, VolumeX, Maximize, SkipBack, SkipForward, Settings } from 'lucide-react';

interface HLSVideoPlayerProps {
  src: string;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
}

const HLSVideoPlayer: React.FC<HLSVideoPlayerProps> = ({ src, onTimeUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const volumeSliderRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [isHovering, setIsHovering] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [availableQualities, setAvailableQualities] = useState<{height: number, level: number}[]>([]);
  const [currentQuality, setCurrentQuality] = useState(-1);
  const [isBuffering, setIsBuffering] = useState(false);
  
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    // Clean up previous HLS instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
    }

    // Check if it's an HLS stream
    if (src.endsWith('.m3u8')) {
      if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: false,
          backBufferLength: 90
        });
        
        hlsRef.current = hls;
        
        hls.loadSource(src);
        hls.attachMedia(video);
        
        hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
          // Set available quality levels
          const qualities = hls.levels.map((level, index) => ({
            height: level.height,
            level: index
          }));
          setAvailableQualities(qualities);
          
          // Start playback
          video.play().catch(e => console.log('Autoplay failed:', e));
        });
        
        hls.on(Hls.Events.LEVEL_SWITCHED, (event, data) => {
          setCurrentQuality(data.level);
        });
        
        hls.on(Hls.Events.ERROR, (event, data) => {
          if (data.fatal) {
            switch(data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR:
                console.error('Fatal network error encountered, trying to recover');
                hls.startLoad();
                break;
              case Hls.ErrorTypes.MEDIA_ERROR:
                console.error('Fatal media error encountered, trying to recover');
                hls.recoverMediaError();
                break;
              default:
                console.error('Fatal error:', data);
                hls.destroy();
                break;
            }
          }
        });
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // For Safari which has native HLS support
        video.src = src;
      }
    } else {
      // Regular video file
      video.src = src;
    }

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      if (onTimeUpdate) {
        onTimeUpdate(video.currentTime, video.duration);
      }
    };

    const handleWaiting = () => setIsBuffering(true);
    const handlePlaying = () => setIsBuffering(false);
    const handleCanPlay = () => setIsBuffering(false);

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('canplay', handleCanPlay);

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('canplay', handleCanPlay);
      
      if (hlsRef.current) {
        hlsRef.current.destroy();
      }
    };
  }, [src, onTimeUpdate]);

  useEffect(() => {
    if (isPlaying || isHovering) {
      setShowControls(true);
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      if (isPlaying && !isHovering) {
        controlsTimeoutRef.current = setTimeout(() => {
          setShowControls(false);
          setShowQualityMenu(false);
        }, 3000);
      }
    } else {
      setShowControls(true);
    }

    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, [isPlaying, isHovering]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    const progressBar = progressBarRef.current;
    if (!video || !progressBar) return;

    const rect = progressBar.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const newTime = percentage * duration;
    video.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleProgressDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    handleProgressClick(e);
  };

  const handleVolumeChange = (e: React.MouseEvent<HTMLDivElement>) => {
    const slider = volumeSliderRef.current;
    const video = videoRef.current;
    if (!slider || !video) return;

    const rect = slider.getBoundingClientRect();
    const y = rect.bottom - e.clientY;
    const percentage = Math.max(0, Math.min(1, y / rect.height));
    setVolume(percentage);
    video.volume = percentage;
    setIsMuted(percentage === 0);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isMuted) {
      video.volume = volume || 0.5;
      setVolume(volume || 0.5);
      setIsMuted(false);
    } else {
      video.volume = 0;
      setIsMuted(true);
    }
  };

  const skip = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;

    video.currentTime = Math.max(0, Math.min(duration, video.currentTime + seconds));
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  const changeQuality = (level: number) => {
    if (hlsRef.current) {
      hlsRef.current.currentLevel = level;
      setShowQualityMenu(false);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getQualityLabel = (height: number) => {
    if (height >= 2160) return '4K';
    if (height >= 1440) return '1440p';
    if (height >= 1080) return '1080p';
    if (height >= 720) return '720p';
    if (height >= 480) return '480p';
    if (height >= 360) return '360p';
    return `${height}p`;
  };

  const styles = {
    container: {
      position: 'relative' as 'relative',
      width: '100%',
      backgroundColor: '#000',
      borderRadius: '0.5rem',
      overflow: 'hidden',
      cursor: showControls ? 'default' : 'none',
      aspectRatio: '16 / 9'
    },
    video: {
      width: '100%',
      height: '100%',
      display: 'block',
      objectFit: 'contain' as 'contain'
    },
    overlay: {
      position: 'absolute' as 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: showControls 
        ? 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 30%, transparent 70%, rgba(0,0,0,0.7) 100%)'
        : 'transparent',
      transition: 'opacity 0.3s ease',
      opacity: showControls ? 1 : 0
    },
    loadingSpinner: {
      position: 'absolute' as 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      width: '60px',
      height: '60px',
      border: '3px solid rgba(255, 255, 255, 0.2)',
      borderTopColor: '#fff',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite'
    },
    centerControls: {
      position: 'absolute' as 'absolute',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      display: 'flex',
      gap: '2rem',
      alignItems: 'center'
    },
    playButton: {
      width: '80px',
      height: '80px',
      borderRadius: '50%',
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      backdropFilter: 'blur(10px)',
      border: '2px solid rgba(255, 255, 255, 0.3)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    skipButton: {
      width: '50px',
      height: '50px',
      borderRadius: '50%',
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    bottomControls: {
      position: 'absolute' as 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: '1.5rem',
      paddingTop: '3rem'
    },
    progressContainer: {
      marginBottom: '1rem',
      cursor: 'pointer'
    },
    progressBar: {
      height: '4px',
      backgroundColor: 'rgba(255, 255, 255, 0.3)',
      borderRadius: '2px',
      position: 'relative' as 'relative',
      overflow: 'hidden'
    },
    progressFill: {
      height: '100%',
      backgroundColor: '#e50914',
      borderRadius: '2px',
      position: 'relative' as 'relative',
      transition: isDragging ? 'none' : 'width 0.1s ease'
    },
    progressThumb: {
      position: 'absolute' as 'absolute',
      right: '-8px',
      top: '50%',
      transform: 'translateY(-50%)',
      width: '16px',
      height: '16px',
      backgroundColor: '#fff',
      borderRadius: '50%',
      boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
      opacity: showControls ? 1 : 0,
      transition: 'opacity 0.3s ease'
    },
    controlsBar: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    leftControls: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem'
    },
    rightControls: {
      display: 'flex',
      alignItems: 'center',
      gap: '1rem'
    },
    controlButton: {
      background: 'none',
      border: 'none',
      color: 'white',
      cursor: 'pointer',
      padding: '0.5rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'transform 0.2s ease'
    },
    volumeContainer: {
      position: 'relative' as 'relative',
      display: 'flex',
      alignItems: 'center'
    },
    volumeSlider: {
      position: 'absolute' as 'absolute',
      bottom: '100%',
      left: '50%',
      transform: 'translateX(-50%)',
      width: '40px',
      height: '100px',
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      borderRadius: '4px',
      padding: '10px',
      marginBottom: '10px',
      display: showVolumeSlider ? 'block' : 'none'
    },
    volumeTrack: {
      width: '4px',
      height: '80px',
      backgroundColor: 'rgba(255, 255, 255, 0.3)',
      borderRadius: '2px',
      margin: '0 auto',
      position: 'relative' as 'relative',
      cursor: 'pointer'
    },
    volumeFill: {
      position: 'absolute' as 'absolute',
      bottom: 0,
      width: '100%',
      backgroundColor: '#fff',
      borderRadius: '2px',
      transition: 'height 0.1s ease'
    },
    timeDisplay: {
      color: 'white',
      fontSize: '0.875rem',
      fontWeight: '500'
    },
    qualityMenu: {
      position: 'absolute' as 'absolute',
      bottom: '100%',
      right: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.9)',
      borderRadius: '4px',
      padding: '0.5rem 0',
      marginBottom: '10px',
      minWidth: '120px',
      display: showQualityMenu ? 'block' : 'none'
    },
    qualityOption: {
      padding: '0.5rem 1rem',
      cursor: 'pointer',
      color: 'white',
      fontSize: '0.875rem',
      transition: 'background-color 0.2s ease'
    }
  };

  return (
    <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto' }}>
      <style>
        {`
          @keyframes spin {
            to {
              transform: translate(-50%, -50%) rotate(360deg);
            }
          }
        `}
      </style>
      <div 
        ref={containerRef}
        style={styles.container}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onMouseMove={() => {
          setShowControls(true);
          setIsHovering(true);
        }}
      >
        <video
          ref={videoRef}
          style={styles.video}
          onClick={togglePlay}
        />

        {/* Buffering Spinner */}
        {isBuffering && (
          <div style={styles.loadingSpinner} />
        )}

        <div style={styles.overlay}>
          {/* Center Controls */}
          <div style={{ ...styles.centerControls, opacity: showControls && !isBuffering ? 1 : 0, transition: 'opacity 0.3s ease' }}>
            <button
              style={styles.skipButton}
              onClick={() => skip(-10)}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
            >
              <SkipBack size={24} color="white" />
            </button>

            <button
              style={styles.playButton}
              onClick={togglePlay}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
                e.currentTarget.style.transform = 'scale(1.05)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              {isPlaying ? <Pause size={36} color="white" /> : <Play size={36} color="white" style={{ marginLeft: '4px' }} />}
            </button>

            <button
              style={styles.skipButton}
              onClick={() => skip(10)}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.2)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
            >
              <SkipForward size={24} color="white" />
            </button>
          </div>

          {/* Bottom Controls */}
          <div style={{ ...styles.bottomControls, opacity: showControls ? 1 : 0, transition: 'opacity 0.3s ease' }}>
            {/* Progress Bar */}
            <div 
              ref={progressBarRef}
              style={styles.progressContainer}
              onClick={handleProgressClick}
              onMouseDown={() => setIsDragging(true)}
              onMouseUp={() => setIsDragging(false)}
              onMouseMove={handleProgressDrag}
              onMouseLeave={() => setIsDragging(false)}
            >
              <div style={styles.progressBar}>
                <div 
                  style={{
                    ...styles.progressFill,
                    width: `${(currentTime / duration) * 100}%`
                  }}
                >
                  <div style={styles.progressThumb} />
                </div>
              </div>
            </div>

            {/* Controls Bar */}
            <div style={styles.controlsBar}>
              <div style={styles.leftControls}>
                <button
                  style={styles.controlButton}
                  onClick={togglePlay}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                  {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                </button>

                <div 
                  style={styles.volumeContainer}
                  onMouseEnter={() => setShowVolumeSlider(true)}
                  onMouseLeave={() => setShowVolumeSlider(false)}
                >
                  <button
                    style={styles.controlButton}
                    onClick={toggleMute}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    {isMuted || volume === 0 ? <VolumeX size={24} /> : <Volume2 size={24} />}
                  </button>

                  <div style={styles.volumeSlider}>
                    <div 
                      ref={volumeSliderRef}
                      style={styles.volumeTrack}
                      onClick={handleVolumeChange}
                    >
                      <div 
                        style={{
                          ...styles.volumeFill,
                          height: `${volume * 100}%`
                        }}
                      />
                    </div>
                  </div>
                </div>

                <span style={styles.timeDisplay}>
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              <div style={styles.rightControls}>
                {/* Quality Selector */}
                {availableQualities.length > 0 && (
                  <div style={{ position: 'relative' }}>
                    <button
                      style={styles.controlButton}
                      onClick={() => setShowQualityMenu(!showQualityMenu)}
                      onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    >
                      <Settings size={24} />
                    </button>
                    <div style={styles.qualityMenu}>
                      <div
                        style={{
                          ...styles.qualityOption,
                          backgroundColor: currentQuality === -1 ? 'rgba(255, 255, 255, 0.1)' : 'transparent'
                        }}
                        onClick={() => changeQuality(-1)}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = currentQuality === -1 ? 'rgba(255, 255, 255, 0.1)' : 'transparent'}
                      >
                        Auto
                      </div>
                      {availableQualities.map((quality) => (
                        <div
                          key={quality.level}
                          style={{
                            ...styles.qualityOption,
                            backgroundColor: currentQuality === quality.level ? 'rgba(255, 255, 255, 0.1)' : 'transparent'
                          }}
                          onClick={() => changeQuality(quality.level)}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)'}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = currentQuality === quality.level ? 'rgba(255, 255, 255, 0.1)' : 'transparent'}
                        >
                          {getQualityLabel(quality.height)}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  style={styles.controlButton}
                  onClick={toggleFullscreen}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <Maximize size={24} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HLSVideoPlayer;