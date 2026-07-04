import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  AlertCircle, 
  Loader, 
  X, 
  Play, 
  Download,
  FileVideo,
  Monitor,
  Headphones,
  Subtitles,
  RefreshCw
} from 'lucide-react';
import { 
  GetVideoProcessingStatus, 
  CancelVideoProcessing 
} from '../../../wailsjs/go/main/App';

interface VideoProcessingStatusProps {
  videoId: string;
  onComplete?: (result: any) => void;
  onCancel?: () => void;
}

interface ProcessingStatus {
  videoId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  message: string;
  startedAt: string;
  completedAt?: string;
  error?: string;
  result?: {
    videoId: string;
    metadata: {
      duration: number;
      width: number;
      height: number;
      hasAudio: boolean;
      format: string;
      size: number;
    };
    hlsOutputs: Array<{
      quality: string;
      playlistUrl: string;
      segmentUrls: string[];
      segmentCount: number;
    }>;
    masterPlaylist?: string;
    thumbnailUrl?: string;
    audioUrl?: string;
    subtitles?: Array<{
      language: string;
      url: string;
      format: string;
    }>;
  };
}

const VideoProcessingStatus: React.FC<VideoProcessingStatusProps> = ({
  videoId,
  onComplete,
  onCancel
}) => {
  const [status, setStatus] = useState<ProcessingStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = async () => {
    try {
      const result = await GetVideoProcessingStatus(videoId);
      setStatus(result as ProcessingStatus);
      setError(null);
      
      // Call onComplete when processing is done
      if (result.status === 'completed' && onComplete) {
        onComplete(result.result);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();

    // Poll for status updates every 2 seconds if processing
    const interval = setInterval(() => {
      if (status?.status === 'pending' || status?.status === 'processing') {
        fetchStatus();
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [videoId, status?.status]);

  const handleCancel = async () => {
    try {
      setLoading(true);
      await CancelVideoProcessing(videoId);
      await fetchStatus(); // Refresh status
      if (onCancel) onCancel();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to cancel processing');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#10b981';
      case 'failed': return '#ef4444';
      case 'cancelled': return '#6b7280';
      case 'processing': return '#3b82f6';
      default: return '#f59e0b';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle size={24} color="#10b981" />;
      case 'failed': return <AlertCircle size={24} color="#ef4444" />;
      case 'cancelled': return <X size={24} color="#6b7280" />;
      case 'processing': return <Loader size={24} color="#3b82f6" className="animate-spin" />;
      default: return <RefreshCw size={24} color="#f59e0b" />;
    }
  };

  if (loading && !status) {
    return (
      <div style={{
        padding: '2rem',
        textAlign: 'center',
        background: 'white',
        borderRadius: '0.5rem',
        border: '1px solid #e5e7eb'
      }}>
        <Loader size={32} className="animate-spin" style={{ margin: '0 auto 1rem' }} />
        <p>Loading processing status...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        padding: '2rem',
        background: '#fef2f2',
        border: '1px solid #fecaca',
        borderRadius: '0.5rem',
        color: '#dc2626'
      }}>
        <AlertCircle size={24} style={{ marginBottom: '1rem' }} />
        <p><strong>Error:</strong> {error}</p>
        <button
          onClick={() => fetchStatus()}
          style={{
            marginTop: '1rem',
            padding: '0.5rem 1rem',
            background: '#dc2626',
            color: 'white',
            border: 'none',
            borderRadius: '0.25rem',
            cursor: 'pointer'
          }}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!status) return null;

  return (
    <div style={{
      background: 'white',
      borderRadius: '0.5rem',
      border: '1px solid #e5e7eb',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{
        padding: '1.5rem',
        borderBottom: '1px solid #e5e7eb',
        background: '#f9fafb'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {getStatusIcon(status.status)}
          <div>
            <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: '600' }}>
              Video Processing Status
            </h3>
            <p style={{ margin: '0.25rem 0 0', color: '#6b7280', fontSize: '0.875rem' }}>
              Video ID: {status.videoId}
            </p>
          </div>
        </div>
      </div>

      {/* Progress */}
      <div style={{ padding: '1.5rem' }}>
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: '500', textTransform: 'capitalize' }}>
              {status.status}
            </span>
            <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
              {status.progress}%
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
              width: `${status.progress}%`,
              height: '100%',
              background: getStatusColor(status.status),
              transition: 'width 0.5s ease'
            }} />
          </div>
        </div>

        <p style={{ margin: '0 0 1rem', color: '#374151' }}>
          {status.message}
        </p>

        {/* Action Buttons */}
        {(status.status === 'pending' || status.status === 'processing') && (
          <button
            onClick={handleCancel}
            disabled={loading}
            style={{
              padding: '0.5rem 1rem',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '0.25rem',
              cursor: loading ? 'not-allowed' : 'pointer',
              opacity: loading ? 0.5 : 1
            }}
          >
            {loading ? 'Cancelling...' : 'Cancel Processing'}
          </button>
        )}
      </div>

      {/* Results */}
      {status.status === 'completed' && status.result && (
        <div style={{
          padding: '1.5rem',
          borderTop: '1px solid #e5e7eb',
          background: '#f0fdf4'
        }}>
          <h4 style={{ margin: '0 0 1rem', color: '#15803d', fontSize: '1rem', fontWeight: '600' }}>
            Processing Results
          </h4>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
            {/* Video Info */}
            <div style={{
              padding: '1rem',
              background: 'white',
              borderRadius: '0.5rem',
              border: '1px solid #d1fae5'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <FileVideo size={16} color="#10b981" />
                <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>Video Details</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                <p>Duration: {Math.round(status.result.metadata.duration)}s</p>
                <p>Resolution: {status.result.metadata.width}x{status.result.metadata.height}</p>
                <p>Size: {(status.result.metadata.size / (1024 * 1024)).toFixed(1)} MB</p>
                <p>Audio: {status.result.metadata.hasAudio ? 'Yes' : 'No'}</p>
              </div>
            </div>

            {/* HLS Outputs */}
            {status.result.hlsOutputs.length > 0 && (
              <div style={{
                padding: '1rem',
                background: 'white',
                borderRadius: '0.5rem',
                border: '1px solid #d1fae5'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <Monitor size={16} color="#10b981" />
                  <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>HLS Qualities</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                  {status.result.hlsOutputs.map(output => (
                    <p key={output.quality}>
                      {output.quality}: {output.segmentCount} segments
                    </p>
                  ))}
                </div>
              </div>
            )}

            {/* Thumbnail */}
            {status.result.thumbnailUrl && (
              <div style={{
                padding: '1rem',
                background: 'white',
                borderRadius: '0.5rem',
                border: '1px solid #d1fae5'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <Play size={16} color="#10b981" />
                  <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>Thumbnail</span>
                </div>
                <img 
                  src={status.result.thumbnailUrl} 
                  alt="Video thumbnail"
                  style={{ 
                    width: '100%', 
                    height: '100px', 
                    objectFit: 'cover', 
                    borderRadius: '0.25rem' 
                  }}
                />
              </div>
            )}

            {/* Audio */}
            {status.result.audioUrl && (
              <div style={{
                padding: '1rem',
                background: 'white',
                borderRadius: '0.5rem',
                border: '1px solid #d1fae5'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <Headphones size={16} color="#10b981" />
                  <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>Audio Track</span>
                </div>
                <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                  Extracted audio available
                </p>
              </div>
            )}

            {/* Subtitles */}
            {status.result.subtitles && status.result.subtitles.length > 0 && (
              <div style={{
                padding: '1rem',
                background: 'white',
                borderRadius: '0.5rem',
                border: '1px solid #d1fae5'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <Subtitles size={16} color="#10b981" />
                  <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>Subtitles</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                  {status.result.subtitles.map(subtitle => (
                    <p key={subtitle.language}>
                      {subtitle.language} ({subtitle.format})
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Master Playlist Link */}
          {status.result.masterPlaylist && (
            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
              <a
                href={status.result.masterPlaylist}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem 1rem',
                  background: '#10b981',
                  color: 'white',
                  textDecoration: 'none',
                  borderRadius: '0.25rem',
                  fontSize: '0.875rem',
                  fontWeight: '500'
                }}
              >
                <Play size={16} />
                View Master Playlist
              </a>
            </div>
          )}
        </div>
      )}

      {/* Error Details */}
      {status.status === 'failed' && status.error && (
        <div style={{
          padding: '1.5rem',
          borderTop: '1px solid #e5e7eb',
          background: '#fef2f2'
        }}>
          <h4 style={{ margin: '0 0 1rem', color: '#dc2626', fontSize: '1rem', fontWeight: '600' }}>
            Processing Failed
          </h4>
          <p style={{ margin: 0, color: '#dc2626', fontSize: '0.875rem' }}>
            {status.error}
          </p>
        </div>
      )}
    </div>
  );
};

export default VideoProcessingStatus;