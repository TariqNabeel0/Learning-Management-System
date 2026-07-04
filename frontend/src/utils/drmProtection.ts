// Advanced DRM and Screen Recording Protection Utilities

export class DRMProtection {
  private static instance: DRMProtection;
  private videoElement: HTMLVideoElement | null = null;
  private isProtected = false;

  static getInstance(): DRMProtection {
    if (!DRMProtection.instance) {
      DRMProtection.instance = new DRMProtection();
    }
    return DRMProtection.instance;
  }

  // Initialize DRM protection for a video element
  initializeProtection(video: HTMLVideoElement) {
    this.videoElement = video;
    
    // 1. Disable picture-in-picture
    if ('pictureInPictureEnabled' in document) {
      (video as any).disablePictureInPicture = true;
    }

    // 2. Disable remote playback (Chromecast, AirPlay)
    if ('remote' in video) {
      (video as any).disableRemotePlayback = true;
    }

    // 3. Add CSS protection
    video.style.userSelect = 'none';
    video.style.webkitUserSelect = 'none';
    video.style.pointerEvents = 'none';
    
    // 4. Disable video download
    video.controlsList = 'nodownload';
    
    // 5. Monitor for screen recording (experimental)
    this.startScreenRecordingDetection();
    
    this.isProtected = true;
  }

  // Detect screen recording attempts
  private startScreenRecordingDetection() {
    // Method 1: Monitor for display capture
    if ('getDisplayMedia' in navigator.mediaDevices) {
      const original = navigator.mediaDevices.getDisplayMedia;
      navigator.mediaDevices.getDisplayMedia = async function(...args) {
        console.warn('Screen capture attempted!');
        // Could emit an event or callback here
        throw new Error('Screen recording is not allowed');
      };
    }

    // Method 2: Monitor screenshot attempts (limited effectiveness)
    document.addEventListener('keyup', (e) => {
      // PrintScreen key
      if (e.key === 'PrintScreen') {
        this.handleScreenshotAttempt();
      }
    });

    // Method 3: Detect common screen recording software
    this.detectScreenRecordingSoftware();
  }

  private handleScreenshotAttempt() {
    console.warn('Screenshot attempt detected');
    
    // Temporarily blank the video
    if (this.videoElement) {
      const originalSrc = this.videoElement.src;
      this.videoElement.style.opacity = '0';
      
      setTimeout(() => {
        if (this.videoElement) {
          this.videoElement.style.opacity = '1';
        }
      }, 100);
    }
  }

  private detectScreenRecordingSoftware() {
    // Check for common screen recording extensions
    const suspiciousExtensions = [
      'screen-capture',
      'screencastify',
      'loom',
      'awesome-screenshot',
      'nimbus-screenshot'
    ];

    // This is limited as we can't directly detect extensions
    // But we can monitor for certain behaviors
    const checkForRecording = () => {
      // Check if video is being captured
      if (this.videoElement && this.videoElement.captureStream) {
        const stream = this.videoElement.captureStream();
        if (stream.getVideoTracks().length > 0) {
          console.warn('Video might be being captured');
        }
      }
    };

    setInterval(checkForRecording, 5000);
  }

  // Add watermark to video
  addWatermark(userId: string, userEmail: string) {
    if (!this.videoElement) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Create watermark with user info
    const watermarkText = `${userId} - ${userEmail}`;
    
    // This would need to be overlaid on the video
    // In practice, this is better done server-side
  }

  // Enable Widevine DRM (requires license server)
  async enableWidevineDRM(licenseServerUrl: string) {
    if (!this.videoElement) return;

    try {
      const config = [{
        initDataTypes: ['cenc'],
        audioCapabilities: [{
          contentType: 'audio/mp4;codecs="mp4a.40.2"',
          robustness: 'SW_SECURE_CRYPTO'
        }],
        videoCapabilities: [{
          contentType: 'video/mp4;codecs="avc1.42E01E"',
          robustness: 'SW_SECURE_DECODE'
        }]
      }];

      const keySystemAccess = await navigator.requestMediaKeySystemAccess(
        'com.widevine.alpha',
        config
      );

      const mediaKeys = await keySystemAccess.createMediaKeys();
      await this.videoElement.setMediaKeys(mediaKeys);

      // Handle license requests
      this.videoElement.addEventListener('encrypted', async (event) => {
        const session = mediaKeys.createSession();
        await session.generateRequest(event.initDataType!, event.initData!);
        
        session.addEventListener('message', async (event) => {
          const response = await fetch(licenseServerUrl, {
            method: 'POST',
            body: event.message,
            headers: {
              'Content-Type': 'application/octet-stream'
            }
          });
          
          const license = await response.arrayBuffer();
          await session.update(license);
        });
      });
    } catch (error) {
      console.error('Widevine DRM initialization failed:', error);
    }
  }

  // Destroy protection
  destroy() {
    this.isProtected = false;
    this.videoElement = null;
  }
}

// CSS styles to make content harder to capture
export const antiScreenCaptureStyles = `
  /* Make text unselectable */
  .drm-protected {
    -webkit-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
    user-select: none;
    
    /* Disable highlighting */
    -webkit-touch-callout: none;
    -webkit-tap-highlight-color: transparent;
    
    /* Disable context menu */
    -webkit-context-menu: none;
  }
  
  /* Hide content when printing */
  @media print {
    .drm-protected {
      display: none !important;
    }
  }
  
  /* Add noise overlay to make OCR harder */
  .drm-protected::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-image: 
      repeating-linear-gradient(
        45deg,
        transparent,
        transparent 2px,
        rgba(255,255,255,.03) 2px,
        rgba(255,255,255,.03) 4px
      ),
      repeating-linear-gradient(
        -45deg,
        transparent,
        transparent 2px,
        rgba(0,0,0,.03) 2px,
        rgba(0,0,0,.03) 4px
      );
    pointer-events: none;
    z-index: 1;
  }
`;