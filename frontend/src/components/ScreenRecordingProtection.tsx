import React, { useEffect, useState } from 'react';

interface ScreenRecordingProtectionProps {
  children: React.ReactNode;
  onRecordingDetected?: () => void;
}

const ScreenRecordingProtection: React.FC<ScreenRecordingProtectionProps> = ({ 
  children, 
  onRecordingDetected 
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [showWarning, setShowWarning] = useState(false);

  useEffect(() => {
    // Method 1: Detect common screen recording shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      // Mac screen recording: Cmd + Shift + 5
      if (e.metaKey && e.shiftKey && e.key === '5') {
        setIsRecording(true);
        onRecordingDetected?.();
      }
      // Windows Game Bar: Win + Alt + R
      if (e.metaKey && e.altKey && e.key === 'r') {
        setIsRecording(true);
        onRecordingDetected?.();
      }
    };

    // Method 2: Detect visibility changes (user switching apps)
    const handleVisibilityChange = () => {
      if (document.hidden) {
        console.log('User switched away - possible recording');
      }
    };

    // Method 3: Detect display capture API usage (limited effectiveness)
    if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
      const originalGetDisplayMedia = navigator.mediaDevices.getDisplayMedia;
      navigator.mediaDevices.getDisplayMedia = function(...args) {
        console.warn('Screen recording detected!');
        setIsRecording(true);
        setShowWarning(true);
        onRecordingDetected?.();
        return originalGetDisplayMedia.apply(this, args);
      };
    }

    // Method 4: Periodic screenshot protection (CSS)
    const style = document.createElement('style');
    style.textContent = `
      .screenshot-protected {
        position: relative;
      }
      
      .screenshot-protected::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background-image: repeating-linear-gradient(
          45deg,
          transparent,
          transparent 10px,
          rgba(255, 255, 255, 0.03) 10px,
          rgba(255, 255, 255, 0.03) 20px
        );
        pointer-events: none;
        z-index: 1;
      }
      
      @media print {
        .screenshot-protected {
          display: none !important;
        }
      }
    `;
    document.head.appendChild(style);

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Method 5: Disable right-click
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };
    document.addEventListener('contextmenu', handleContextMenu);

    // Method 6: Detect developer tools (limited effectiveness)
    const detectDevTools = () => {
      const threshold = 160;
      if (
        window.outerHeight - window.innerHeight > threshold ||
        window.outerWidth - window.innerWidth > threshold
      ) {
        console.warn('Developer tools might be open');
      }
    };
    
    const devToolsInterval = setInterval(detectDevTools, 500);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('contextmenu', handleContextMenu);
      clearInterval(devToolsInterval);
      document.head.removeChild(style);
    };
  }, [onRecordingDetected]);

  return (
    <div className="screenshot-protected" style={{ position: 'relative' }}>
      {children}
      
      {/* Watermark Overlay */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%) rotate(-45deg)',
        fontSize: '2rem',
        color: 'rgba(255, 255, 255, 0.1)',
        fontWeight: 'bold',
        pointerEvents: 'none',
        userSelect: 'none',
        zIndex: 2,
        whiteSpace: 'nowrap'
      }}>
        PROTECTED CONTENT
      </div>

      {/* Warning Modal */}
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
          zIndex: 9999
        }}>
          <div style={{
            backgroundColor: '#dc2626',
            color: 'white',
            padding: '2rem',
            borderRadius: '8px',
            textAlign: 'center',
            maxWidth: '400px'
          }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>
              ⚠️ Screen Recording Detected
            </h2>
            <p style={{ marginBottom: '1.5rem' }}>
              Screen recording is not allowed. This content is protected by copyright.
              Your session has been logged.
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
    </div>
  );
};

export default ScreenRecordingProtection;