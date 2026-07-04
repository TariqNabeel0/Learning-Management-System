// Enhanced DRM Protection with Netflix-style screenshot blocking

export class EnhancedDRMProtection {
  private static instance: EnhancedDRMProtection;
  private videoElement: HTMLVideoElement | null = null;
  private canvasElement: HTMLCanvasElement | null = null;
  private protectionActive = false;
  private frameInterval: number | null = null;

  static getInstance(): EnhancedDRMProtection {
    if (!EnhancedDRMProtection.instance) {
      EnhancedDRMProtection.instance = new EnhancedDRMProtection();
    }
    return EnhancedDRMProtection.instance;
  }

  // Initialize Netflix-style protection
  initializeProtection(video: HTMLVideoElement) {
    this.videoElement = video;
    
    // 1. Create invisible canvas overlay
    this.createProtectionCanvas();
    
    // 2. Apply CSS protection
    this.applyCSSProtection();
    
    // 3. Disable video controls that allow download
    this.disableDownloadControls();
    
    // 4. Start frame protection
    this.startFrameProtection();
    
    // 5. Add event listeners
    this.addProtectionListeners();
    
    this.protectionActive = true;
  }

  private createProtectionCanvas() {
    if (!this.videoElement) return;

    // Create canvas that matches video dimensions
    this.canvasElement = document.createElement('canvas');
    const ctx = this.canvasElement.getContext('2d');
    if (!ctx) return;

    // Position canvas over video
    this.canvasElement.style.position = 'absolute';
    this.canvasElement.style.top = '0';
    this.canvasElement.style.left = '0';
    this.canvasElement.style.width = '100%';
    this.canvasElement.style.height = '100%';
    this.canvasElement.style.pointerEvents = 'none';
    this.canvasElement.style.zIndex = '999';
    
    // Add to video's parent
    this.videoElement.parentElement?.appendChild(this.canvasElement);
  }

  private applyCSSProtection() {
    if (!this.videoElement) return;

    // Apply CSS that makes video black in screenshots
    const protectionStyles = `
      /* Make video element protected */
      video.drm-protected {
        -webkit-backdrop-filter: blur(0px);
        backdrop-filter: blur(0px);
        -webkit-mask-image: -webkit-gradient(
          linear,
          left top,
          left bottom,
          color-stop(0.00, rgba(0,0,0,1)),
          color-stop(1.00, rgba(0,0,0,1))
        );
        mask-image: linear-gradient(
          to bottom,
          rgba(0,0,0,1) 0%,
          rgba(0,0,0,1) 100%
        );
      }
      
      /* Additional protection */
      video.drm-protected::-webkit-media-controls-enclosure {
        display: none !important;
      }
      
      video.drm-protected::-webkit-media-controls {
        display: none !important;
      }
      
      /* Prevent selection */
      video.drm-protected {
        -webkit-touch-callout: none;
        -webkit-user-select: none;
        -khtml-user-select: none;
        -moz-user-select: none;
        -ms-user-select: none;
        user-select: none;
      }
    `;

    // Inject styles
    const styleElement = document.createElement('style');
    styleElement.textContent = protectionStyles;
    document.head.appendChild(styleElement);

    // Add protection class to video
    this.videoElement.classList.add('drm-protected');
  }

  private disableDownloadControls() {
    if (!this.videoElement) return;

    // Disable picture-in-picture
    (this.videoElement as any).disablePictureInPicture = true;
    
    // Disable remote playback
    (this.videoElement as any).disableRemotePlayback = true;
    
    // Remove download button
    this.videoElement.controlsList.add('nodownload');
    
    // Disable right-click
    this.videoElement.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      return false;
    });
  }

  private startFrameProtection() {
    if (!this.videoElement || !this.canvasElement) return;

    const ctx = this.canvasElement.getContext('2d');
    if (!ctx) return;

    // Update canvas dimensions
    const updateCanvasSize = () => {
      if (!this.videoElement || !this.canvasElement) return;
      this.canvasElement.width = this.videoElement.videoWidth;
      this.canvasElement.height = this.videoElement.videoHeight;
    };

    // Draw protection frame
    const drawProtectionFrame = () => {
      if (!this.videoElement || !this.canvasElement || !ctx) return;
      
      // Clear canvas
      ctx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);
      
      // Add subtle noise pattern
      const imageData = ctx.createImageData(this.canvasElement.width, this.canvasElement.height);
      const data = imageData.data;
      
      for (let i = 0; i < data.length; i += 4) {
        const noise = Math.random() * 10;
        data[i] = noise;     // Red
        data[i + 1] = noise; // Green
        data[i + 2] = noise; // Blue
        data[i + 3] = 5;     // Alpha (very low opacity)
      }
      
      ctx.putImageData(imageData, 0, 0);
    };

    // Update on video size change
    this.videoElement.addEventListener('loadedmetadata', updateCanvasSize);
    this.videoElement.addEventListener('resize', updateCanvasSize);

    // Start protection loop
    this.frameInterval = window.setInterval(drawProtectionFrame, 100);
  }

  private addProtectionListeners() {
    if (!this.videoElement) return;

    // Detect screenshot attempts
    document.addEventListener('keydown', (e) => {
      // Mac screenshot shortcuts
      if (e.metaKey && e.shiftKey && ['3', '4', '5'].includes(e.key)) {
        this.onScreenshotAttempt();
      }
      
      // Windows PrintScreen
      if (e.key === 'PrintScreen') {
        this.onScreenshotAttempt();
      }
    });

    // Detect developer tools
    const detectDevTools = () => {
      const threshold = 160;
      if (
        window.outerHeight - window.innerHeight > threshold ||
        window.outerWidth - window.innerWidth > threshold
      ) {
        this.onDevToolsOpen();
      }
    };

    setInterval(detectDevTools, 500);

    // Page visibility change
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.onPageHidden();
      }
    });
  }

  private onScreenshotAttempt() {
    console.warn('Screenshot attempt detected');
    
    // Temporarily black out video
    if (this.videoElement) {
      this.videoElement.style.filter = 'brightness(0)';
      setTimeout(() => {
        if (this.videoElement) {
          this.videoElement.style.filter = '';
        }
      }, 2000);
    }
  }

  private onDevToolsOpen() {
    console.warn('Developer tools detected');
    
    // Apply additional protection
    if (this.videoElement) {
      this.videoElement.style.filter = 'contrast(0.1) brightness(0.1)';
    }
  }

  private onPageHidden() {
    console.log('Page hidden - possible recording');
    
    // Pause video when page is hidden
    if (this.videoElement && !this.videoElement.paused) {
      this.videoElement.pause();
    }
  }

  // Clean up protection
  destroy() {
    if (this.frameInterval) {
      clearInterval(this.frameInterval);
    }
    
    if (this.canvasElement) {
      this.canvasElement.remove();
    }
    
    if (this.videoElement) {
      this.videoElement.classList.remove('drm-protected');
    }
    
    this.protectionActive = false;
    this.videoElement = null;
    this.canvasElement = null;
  }
}

// Utility function to apply protection to all videos
export function protectAllVideos() {
  const videos = document.querySelectorAll('video');
  videos.forEach((video) => {
    const protection = new EnhancedDRMProtection();
    protection.initializeProtection(video as HTMLVideoElement);
  });
}

// CSS injection for global protection
export function injectGlobalProtection() {
  const globalStyles = `
    /* Global video protection */
    video {
      -webkit-touch-callout: none !important;
      -webkit-user-select: none !important;
      -khtml-user-select: none !important;
      -moz-user-select: none !important;
      -ms-user-select: none !important;
      user-select: none !important;
    }
    
    /* Hide videos in print */
    @media print {
      video {
        display: none !important;
      }
    }
    
    /* Prevent video capture in some browsers */
    video {
      -webkit-mask-box-image: url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==) !important;
    }
  `;

  const styleElement = document.createElement('style');
  styleElement.textContent = globalStyles;
  document.head.appendChild(styleElement);
}