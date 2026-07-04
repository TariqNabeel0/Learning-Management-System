import { UploadVideo } from '../../wailsjs/go/main/App';

export interface VideoUploadProgress {
  percentage: number;
  loaded: number;
  total: number;
}

class VideoService {
  /**
   * Upload a video file to S3
   * @param file The video file to upload
   * @param onProgress Progress callback
   * @returns The URL of the uploaded video
   */
  async uploadVideo(
    file: File,
    onProgress?: (progress: VideoUploadProgress) => void
  ): Promise<string> {
    try {
      // Convert file to base64 for Wails
      // Note: For large files, we should use file path instead
      const reader = new FileReader();
      
      return new Promise((resolve, reject) => {
        reader.onload = async () => {
          try {
            // Get file path from File object if available
            // @ts-ignore - webkitRelativePath might not be in types
            const filePath = file.path || file.webkitRelativePath || '';
            
            if (filePath) {
              // Use file path method for better performance with large files
              const url = await UploadVideo(filePath);
              resolve(url);
            } else {
              // For browser File objects without path, we need a different approach
              // Create a temporary file path or use chunked upload
              reject(new Error('File path not available. Please use file dialog to select video.'));
            }
          } catch (error) {
            reject(error);
          }
        };

        reader.onerror = () => {
          reject(new Error('Failed to read file'));
        };

        // Track progress
        reader.onprogress = (event) => {
          if (event.lengthComputable && onProgress) {
            const progress: VideoUploadProgress = {
              percentage: Math.round((event.loaded / event.total) * 100),
              loaded: event.loaded,
              total: event.total
            };
            onProgress(progress);
          }
        };

        // Start reading file
        reader.readAsDataURL(file);
      });
    } catch (error) {
      console.error('Video upload error:', error);
      throw error;
    }
  }

  /**
   * Get video duration from file
   * @param file The video file
   * @returns Duration in seconds
   */
  async getVideoDuration(file: File): Promise<number> {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.preload = 'metadata';

      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src);
        resolve(video.duration);
      };

      video.onerror = () => {
        reject(new Error('Failed to load video metadata'));
      };

      video.src = URL.createObjectURL(file);
    });
  }

  /**
   * Generate video thumbnail
   * @param file The video file
   * @param time Time in seconds to capture thumbnail
   * @returns Base64 thumbnail image
   */
  async generateThumbnail(file: File, time: number = 1): Promise<string> {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      if (!context) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      video.onloadedmetadata = () => {
        video.currentTime = Math.min(time, video.duration);
      };

      video.onseeked = () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const thumbnail = canvas.toDataURL('image/jpeg', 0.8);
        window.URL.revokeObjectURL(video.src);
        resolve(thumbnail);
      };

      video.onerror = () => {
        reject(new Error('Failed to load video for thumbnail'));
      };

      video.src = URL.createObjectURL(file);
    });
  }

  /**
   * Validate video file
   * @param file The video file
   * @returns True if valid, throws error if not
   */
  validateVideo(file: File): boolean {
    const allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];
    const maxSize = 500 * 1024 * 1024; // 500MB

    if (!allowedTypes.includes(file.type)) {
      throw new Error('Invalid file type. Allowed types: MP4, WebM, MOV, AVI, MKV');
    }

    if (file.size > maxSize) {
      throw new Error('File size exceeds 500MB limit');
    }

    return true;
  }
}

export default new VideoService();