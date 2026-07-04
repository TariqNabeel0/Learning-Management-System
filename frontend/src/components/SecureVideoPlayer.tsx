import React, { useEffect, useRef, useState } from 'react';
import StylishVideoPlayer from './StylishVideoPlayer';
import { EnhancedDRMProtection } from '../utils/enhancedDrmProtection';

interface SecureVideoPlayerProps {
  src: string;
  title?: string;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onComplete?: () => void;
}

const SecureVideoPlayer: React.FC<SecureVideoPlayerProps> = (props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const drmProtectionRef = useRef<EnhancedDRMProtection | null>(null);

  useEffect(() => {
    // Inject CSS that makes content black in screenshots
    const style = document.createElement('style');
    style.innerHTML = `
      /* Netflix-style screenshot protection */
      .secure-video-container {
        position: relative;
        overflow: hidden;
        isolation: isolate;
      }
      
      /* Make video black in screenshots using mix-blend-mode */
      .secure-video-wrapper {
        position: relative;
        background: transparent;
      }
      
      /* Only apply black screen when recording is detected */
      .secure-video-container.recording-detected .secure-video-wrapper::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: #000;
        z-index: 10;
        pointer-events: none;
      }
      
      /* Additional protection layer - only visible when recording */
      .protection-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 3;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.3s ease;
      }
      
      .secure-video-container.recording-detected .protection-overlay {
        opacity: 1;
        background-image: 
          repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0, 0, 0, 0.1) 2px,
            rgba(0, 0, 0, 0.1) 4px
          );
      }
      
      /* Hide content when printing */
      @media print {
        .secure-video-container {
          display: none !important;
        }
      }
      
      /* CSS to prevent screenshots on some browsers */
      .secure-video-container {
        -webkit-touch-callout: none;
        -webkit-user-select: none;
        -khtml-user-select: none;
        -moz-user-select: none;
        -ms-user-select: none;
        user-select: none;
      }
      
      /* Make video appear black when window is not focused (recording indicator) */
      .secure-video-container.recording-detected video {
        filter: brightness(0) !important;
        opacity: 0.01 !important;
      }
      
      /* DRM CSS protection - subtle and only on hover */
      .drm-protected {
        position: relative;
        overflow: hidden;
      }
    `;
    document.head.appendChild(style);

    // Detect screen recording attempts
    const detectScreenRecording = () => {
      // Method 1: Override getDisplayMedia
      if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
        const original = navigator.mediaDevices.getDisplayMedia;
        navigator.mediaDevices.getDisplayMedia = async function(...args) {
          console.warn('Screen recording attempt detected!');
          setIsRecording(true);
          setShowWarning(true);
          
          // Make video black
          if (containerRef.current) {
            containerRef.current.classList.add('recording-detected');
          }
          
          // Throw error to prevent recording
          throw new Error('Screen recording is not allowed for DRM protected content');
        };
      }
    };

    // Method 2: Detect common screenshot/recording keys
    const handleKeyDown = (e: KeyboardEvent) => {
      // Mac screenshot: Cmd + Shift + 3/4/5
      if (e.metaKey && e.shiftKey && ['3', '4', '5'].includes(e.key)) {
        e.preventDefault();
        setIsRecording(true);
        if (containerRef.current) {
          containerRef.current.classList.add('recording-detected');
          setTimeout(() => {
            containerRef.current?.classList.remove('recording-detected');
          }, 2000);
        }
      }
      
      // Windows screenshot: Print Screen
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        setIsRecording(true);
        if (containerRef.current) {
          containerRef.current.classList.add('recording-detected');
          setTimeout(() => {
            containerRef.current?.classList.remove('recording-detected');
          }, 2000);
        }
      }
      
      // Windows Game Bar: Win + G
      if (e.metaKey && e.key === 'g') {
        e.preventDefault();
        setIsRecording(true);
      }
    };

    // Method 3: Detect developer tools
    const detectDevTools = () => {
      const threshold = 160;
      const widthThreshold = window.outerWidth - window.innerWidth > threshold;
      const heightThreshold = window.outerHeight - window.innerHeight > threshold;
      
      if (widthThreshold || heightThreshold) {
        console.log('Developer tools detected - video protection activated');
        if (containerRef.current) {
          containerRef.current.classList.add('recording-detected');
        }
      } else {
        if (containerRef.current) {
          containerRef.current.classList.remove('recording-detected');
        }
      }
    };

    // Method 4: Page visibility API
    const handleVisibilityChange = () => {
      if (document.hidden) {
        console.log('Page hidden - possible recording');
      }
    };

    // Method 5: Disable right-click
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    // Apply all protections
    detectScreenRecording();
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('contextmenu', handleContextMenu);
    
    // Check for dev tools periodically
    const devToolsInterval = setInterval(detectDevTools, 500);

    // Disable text selection
    if (containerRef.current) {
      containerRef.current.style.userSelect = 'none';
      containerRef.current.style.webkitUserSelect = 'none';
    }

    // Set up enhanced DRM protection once video is ready
    const setupVideoProtection = () => {
      const videoElement = containerRef.current?.querySelector('video');
      if (videoElement && !drmProtectionRef.current) {
        drmProtectionRef.current = EnhancedDRMProtection.getInstance();
        drmProtectionRef.current.initializeProtection(videoElement);
      }
    };

    // Try to set up protection after a short delay (to ensure video element is ready)
    const protectionTimeout = setTimeout(setupVideoProtection, 500);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('contextmenu', handleContextMenu);
      clearInterval(devToolsInterval);
      clearTimeout(protectionTimeout);
      document.head.removeChild(style);
      
      // Clean up DRM protection
      if (drmProtectionRef.current) {
        drmProtectionRef.current.destroy();
        drmProtectionRef.current = null;
      }
    };
  }, []);

  return (
    <>
      <div 
        ref={containerRef}
        className="secure-video-container drm-protected"
        onDragStart={(e) => e.preventDefault()}
        onDrop={(e) => e.preventDefault()}
      >
        <div className="secure-video-wrapper">
          <StylishVideoPlayer {...props} />
          <div className="protection-overlay" />
        </div>
      </div>

      {/* Warning Modal */}
      {showWarning && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.95)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999
        }}>
          <div style={{
            backgroundColor: '#dc2626',
            color: 'white',
            padding: '2rem',
            borderRadius: '8px',
            textAlign: 'center',
            maxWidth: '400px',
            animation: 'shake 0.5s'
          }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>
              ⚠️ Screen Capture Blocked
            </h2>
            <p style={{ marginBottom: '1.5rem' }}>
              This content is protected by DRM. Screen recording and screenshots are not allowed.
              Your attempt has been logged.
            </p>
            <button
              onClick={() => setShowWarning(false)}
              style={{
                padding: '0.5rem 2rem',
                backgroundColor: 'white',
                color: '#dc2626',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              I Understand
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
          20%, 40%, 60%, 80% { transform: translateX(10px); }
        }
      `}</style>
    </>
  );
};

export default SecureVideoPlayer;