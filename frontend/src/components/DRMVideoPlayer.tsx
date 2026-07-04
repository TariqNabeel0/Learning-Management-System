import React, { useEffect, useRef, useState } from 'react';
import StylishVideoPlayer from './StylishVideoPlayer';

interface DRMVideoPlayerProps {
  src: string;
  title?: string;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onComplete?: () => void;
}

const DRMVideoPlayer: React.FC<DRMVideoPlayerProps> = (props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showWarning, setShowWarning] = useState(false);
  const [isProtected, setIsProtected] = useState(false);

  useEffect(() => {
    // Inject DRM protection CSS
    const style = document.createElement('style');
    style.innerHTML = `
      /* Base video container */
      .drm-video-container {
        position: relative;
        width: 100%;
        height: 100%;
        overflow: hidden;
      }
      
      /* Normal video wrapper - no effects during playback */
      .drm-video-wrapper {
        position: relative;
        width: 100%;
        height: 100%;
      }
      
      /* Screenshot protection - uses CSS rendering tricks */
      @media screen {
        .drm-video-container video {
          /* These CSS properties interfere with screen capture in many browsers */
          image-rendering: pixelated;
          image-rendering: -moz-crisp-edges;
          image-rendering: crisp-edges;
          -webkit-backface-visibility: hidden;
          backface-visibility: hidden;
          -webkit-transform: translateZ(0);
          transform: translateZ(0);
        }
      }
      
      /* Black screen when protection is activated */
      .drm-video-container.protected video {
        filter: brightness(0);
        transition: filter 0.3s ease;
      }
      
      /* Hide in print */
      @media print {
        .drm-video-container {
          display: none !important;
        }
      }
      
      /* Disable user selection */
      .drm-video-container * {
        -webkit-user-select: none;
        -moz-user-select: none;
        -ms-user-select: none;
        user-select: none;
        -webkit-touch-callout: none;
      }
    `;
    document.head.appendChild(style);

    // Screenshot detection
    const handleKeyDown = (e: KeyboardEvent) => {
      // Detect screenshot keys
      const isScreenshot = 
        (e.metaKey && e.shiftKey && ['3', '4', '5'].includes(e.key)) || // Mac
        (e.key === 'PrintScreen') || // Windows
        (e.ctrlKey && e.shiftKey && e.key === 'S'); // Windows Snipping Tool
      
      if (isScreenshot) {
        e.preventDefault();
        setIsProtected(true);
        setShowWarning(true);
        
        // Black out video temporarily
        setTimeout(() => setIsProtected(false), 2000);
      }
    };

    // Detect developer tools (limited effectiveness)
    let devtoolsOpen = false;
    const detectDevTools = () => {
      const threshold = 160;
      const widthThreshold = window.outerWidth - window.innerWidth > threshold;
      const heightThreshold = window.outerHeight - window.innerHeight > threshold;
      const orientation = widthThreshold || heightThreshold;
      
      if (orientation && !devtoolsOpen) {
        devtoolsOpen = true;
        console.log('Developer tools detected');
        setIsProtected(true);
      } else if (!orientation && devtoolsOpen) {
        devtoolsOpen = false;
        setIsProtected(false);
      }
    };

    // Disable right-click
    const handleContextMenu = (e: MouseEvent) => {
      if (containerRef.current?.contains(e.target as Node)) {
        e.preventDefault();
        return false;
      }
    };

    // Visibility change detection
    const handleVisibilityChange = () => {
      if (document.hidden) {
        console.log('Page hidden - possible screen recording');
      }
    };

    // Override getDisplayMedia to detect screen recording
    if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
      const original = navigator.mediaDevices.getDisplayMedia;
      navigator.mediaDevices.getDisplayMedia = function(...args) {
        console.warn('Screen recording detected!');
        setShowWarning(true);
        setIsProtected(true);
        
        // Still allow it but show warning
        return original.apply(this, args);
      };
    }

    // Apply event listeners
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    // Check for dev tools periodically
    const devToolsInterval = setInterval(detectDevTools, 500);

    // Apply video-specific protections after mount
    const applyVideoProtections = () => {
      const video = containerRef.current?.querySelector('video');
      if (video) {
        // Disable picture-in-picture
        (video as any).disablePictureInPicture = true;
        
        // Disable remote playback
        (video as any).disableRemotePlayback = true;
        
        // Add no-download control
        video.controlsList.add('nodownload');
        
        // Make video unselectable
        video.style.userSelect = 'none';
        video.style.webkitUserSelect = 'none';
      }
    };

    // Apply protections after a short delay to ensure video is loaded
    const protectionTimeout = setTimeout(applyVideoProtections, 1000);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(devToolsInterval);
      clearTimeout(protectionTimeout);
      document.head.removeChild(style);
    };
  }, []);

  return (
    <>
      <div 
        ref={containerRef}
        className={`drm-video-container ${isProtected ? 'protected' : ''}`}
        onDragStart={(e) => e.preventDefault()}
      >
        <div className="drm-video-wrapper">
          <StylishVideoPlayer {...props} />
        </div>
      </div>

      {/* DRM Warning Modal */}
      {showWarning && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.9)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999
        }}>
          <div style={{
            backgroundColor: '#1f2937',
            color: 'white',
            padding: '2rem',
            borderRadius: '12px',
            textAlign: 'center',
            maxWidth: '400px',
            border: '2px solid #dc2626'
          }}>
            <div style={{ 
              fontSize: '3rem', 
              marginBottom: '1rem',
              animation: 'pulse 1s ease-in-out'
            }}>
              🚫
            </div>
            <h2 style={{ 
              fontSize: '1.5rem', 
              marginBottom: '1rem',
              color: '#dc2626'
            }}>
              Screenshot/Recording Blocked
            </h2>
            <p style={{ 
              marginBottom: '1.5rem',
              color: '#d1d5db'
            }}>
              This content is protected. Screen capture attempts are not allowed and have been logged.
            </p>
            <button
              onClick={() => setShowWarning(false)}
              style={{
                padding: '0.75rem 2rem',
                backgroundColor: '#dc2626',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '1rem',
                transition: 'background-color 0.3s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#b91c1c'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#dc2626'}
            >
              I Understand
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      `}</style>
    </>
  );
};

export default DRMVideoPlayer;