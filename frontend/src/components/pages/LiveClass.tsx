import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, MicOff, Video, VideoOff, PhoneOff, Share2, 
  MessageSquare, Users, Grid, Speaker, Settings,
  Hand, MoreVertical, Maximize2, Minimize2, Clock,
  ScreenShare, ScreenShareOff
} from 'lucide-react';
import '../../styles/liveclass.css';

interface Participant {
  id: string;
  name: string;
  isMuted: boolean;
  isVideoOff: boolean;
  isScreenSharing: boolean;
  isHandRaised: boolean;
  stream?: MediaStream;
}

const LiveClass: React.FC = () => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedLayout, setSelectedLayout] = useState<'grid' | 'speaker'>('grid');
  const [participants, setParticipants] = useState<Participant[]>([
    { id: '1', name: 'You', isMuted: false, isVideoOff: false, isScreenSharing: false, isHandRaised: false },
    { id: '2', name: 'John Doe', isMuted: true, isVideoOff: false, isScreenSharing: false, isHandRaised: false },
    { id: '3', name: 'Jane Smith', isMuted: false, isVideoOff: true, isScreenSharing: false, isHandRaised: true },
    { id: '4', name: 'Mike Johnson', isMuted: true, isVideoOff: false, isScreenSharing: false, isHandRaised: false },
  ]);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    // Initialize local video stream
    const initializeMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: true, 
          audio: true 
        });
        setLocalStream(stream);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing media devices:', error);
      }
    };

    initializeMedia();

    return () => {
      // Cleanup
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const toggleMute = () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoOff(!videoTrack.enabled);
      }
    }
  };

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ 
          video: true 
        });
        setIsScreenSharing(true);
        // Handle screen share stream
      } catch (error) {
        console.error('Error sharing screen:', error);
      }
    } else {
      setIsScreenSharing(false);
      // Stop screen sharing
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const leaveCall = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }
    // Navigate back or show end screen
    window.history.back();
  };

  // Calculate elapsed time
  const [elapsedTime, setElapsedTime] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="live-class-container">
      {/* Header */}
      <div className="live-class-header">
        <div className="flex items-center gap-4">
          <div className="live-indicator">
            <span className="live-dot"></span>
            <span className="text-sm font-medium text-red-500">LIVE</span>
          </div>
          <h1 className="text-xl font-semibold text-white">Advanced Mathematics - Live Class</h1>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Clock size={16} />
            <span>{formatTime(elapsedTime)}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedLayout(selectedLayout === 'grid' ? 'speaker' : 'grid')}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            title="Change layout"
          >
            {selectedLayout === 'grid' ? <Speaker size={20} /> : <Grid size={20} />}
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
          </button>
          <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
            <Settings size={20} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="live-class-content">
        {/* Video Area */}
        <div className="video-area">
          {selectedLayout === 'grid' ? (
            <div className={`video-grid ${participants.length <= 2 ? 'video-grid-2' : participants.length === 3 ? 'video-grid-3' : 'video-grid-4'}`}>
              {participants.map((participant) => (
                <div
                  key={participant.id}
                  className={`video-tile ${participant.id === '2' ? 'speaking' : ''}`}
                >
                  {participant.id === '1' ? (
                    <video
                      ref={localVideoRef}
                      autoPlay
                      muted
                      className={`video-stream ${isVideoOff ? 'hidden' : ''}`}
                    />
                  ) : (
                    <div className="video-placeholder">
                      {participant.name.split(' ').map(n => n[0]).join('')}
                    </div>
                  )}
                  
                  {/* Participant Info */}
                  <div className="participant-info">
                    <div className="participant-name">
                      <span className="name-badge">
                        {participant.name}
                      </span>
                    </div>
                    <div className="participant-status">
                      {participant.isMuted && (
                        <div className="status-icon">
                          <MicOff size={14} className="text-red-500" />
                        </div>
                      )}
                      {participant.isHandRaised && (
                        <div className="status-icon">
                          <Hand size={14} className="text-yellow-500" />
                        </div>
                      )}
                    </div>
                  </div>
                  
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col h-full gap-4">
              {/* Main Speaker */}
              <div className="flex-1 relative bg-gray-800 rounded-lg overflow-hidden flex items-center justify-center">
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  className={`w-full h-full object-cover ${isVideoOff ? 'hidden' : ''}`}
                />
                <div className="absolute bottom-4 left-4">
                  <span className="bg-gray-900/80 px-3 py-1 rounded-full text-sm">
                    You (Speaker)
                  </span>
                </div>
              </div>
              
              {/* Other Participants */}
              <div className="flex gap-2 overflow-x-auto pb-2">
                {participants.slice(1).map((participant) => (
                  <div
                    key={participant.id}
                    className="relative bg-gray-800 rounded-lg overflow-hidden flex-shrink-0 w-48 h-36 flex items-center justify-center"
                  >
                    <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center">
                      <span className="text-xl font-semibold">
                        {participant.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div className="absolute bottom-2 left-2 right-2">
                      <span className="bg-gray-900/80 px-2 py-1 rounded text-xs block text-center truncate">
                        {participant.name}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className={`live-class-sidebar ${(isChatOpen || isParticipantsOpen) ? 'open' : ''}`}>
          {/* Tabs */}
          <div className="sidebar-tabs">
            <button
              onClick={() => setIsChatOpen(true)}
              className={`sidebar-tab ${isChatOpen ? 'active' : ''}`}
            >
              <MessageSquare size={18} />
              <span>Chat</span>
            </button>
            <button
              onClick={() => setIsChatOpen(false)}
              className={`sidebar-tab ${!isChatOpen ? 'active' : ''}`}
            >
              <Users size={18} />
              <span>Participants ({participants.length})</span>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-hidden">
            {isChatOpen ? (
              <div className="chat-container">
                {/* Messages */}
                <div className="chat-messages">
                  <div className="chat-message">
                    <div className="message-avatar" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                      JD
                    </div>
                    <div className="message-content">
                      <div className="message-header">
                        <span className="message-author">John Doe</span>
                        <span className="message-time">10:23 AM</span>
                      </div>
                      <p className="message-text">
                        Can you explain the last concept again?
                      </p>
                    </div>
                  </div>
                  
                  <div className="chat-message">
                    <div className="message-avatar" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                      YO
                    </div>
                    <div className="message-content">
                      <div className="message-header">
                        <span className="message-author">You</span>
                        <span className="message-time">10:24 AM</span>
                      </div>
                      <p className="message-text">
                        Sure, let me go over it once more.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Input */}
                <div className="chat-input-container">
                  <div className="chat-input-wrapper">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      className="chat-input"
                    />
                    <button className="chat-send-btn">
                      Send
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="participants-container">
                <div className="participants-list">
                  {participants.map((participant) => (
                    <div
                      key={participant.id}
                      className="participant-item"
                    >
                      <div className="participant-details">
                        <div className="participant-avatar">
                          {participant.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className="participant-name-text">{participant.name}</span>
                      </div>
                      <div className="participant-icons">
                        {participant.isHandRaised && <Hand size={16} className="text-yellow-500" />}
                        {participant.isMuted && <MicOff size={16} className="text-red-500" />}
                        {participant.isVideoOff && <VideoOff size={16} className="text-red-500" />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="live-class-controls">
        <div className="controls-wrapper">
          <button
            onClick={toggleMute}
            className={`control-btn ${isMuted ? 'danger' : ''}`}
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
          </button>
          
          <button
            onClick={toggleVideo}
            className={`control-btn ${isVideoOff ? 'danger' : ''}`}
            title={isVideoOff ? "Turn on camera" : "Turn off camera"}
          >
            {isVideoOff ? <VideoOff size={24} /> : <Video size={24} />}
          </button>
          
          <button
            onClick={toggleScreenShare}
            className={`control-btn ${isScreenSharing ? 'active' : ''}`}
            title={isScreenSharing ? "Stop sharing" : "Share screen"}
          >
            <Share2 size={24} />
          </button>
          
          <button
            onClick={leaveCall}
            className="leave-btn"
          >
            <PhoneOff size={24} />
            <span>Leave</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default LiveClass;