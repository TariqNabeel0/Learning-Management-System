import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Video, Calendar, Clock, Users, Plus, Search, 
  Filter, MoreVertical, Play, CalendarDays,
  VideoOff, Trash2, Edit, Copy
} from 'lucide-react';

interface LiveClassData {
  id: string;
  title: string;
  instructor: string;
  courseId: string;
  courseName: string;
  scheduledTime: Date;
  duration: number; // in minutes
  status: 'scheduled' | 'live' | 'completed' | 'cancelled';
  participants: number;
  maxParticipants: number;
  description: string;
  meetingUrl?: string;
  recordingUrl?: string;
}

const LiveClasses: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'scheduled' | 'live' | 'completed'>('all');
  const [selectedClass, setSelectedClass] = useState<string | null>(null);

  const [liveClasses] = useState<LiveClassData[]>([
    {
      id: '1',
      title: 'Introduction to Calculus - Live Session',
      instructor: 'Dr. Sarah Johnson',
      courseId: 'math101',
      courseName: 'Advanced Mathematics',
      scheduledTime: new Date(Date.now() + 3600000), // 1 hour from now
      duration: 90,
      status: 'scheduled',
      participants: 0,
      maxParticipants: 100,
      description: 'Interactive session covering fundamental calculus concepts',
      meetingUrl: '/live-class/1'
    },
    {
      id: '2',
      title: 'Physics Lab Demonstration',
      instructor: 'Prof. Michael Chen',
      courseId: 'phys201',
      courseName: 'Physics Fundamentals',
      scheduledTime: new Date(),
      duration: 60,
      status: 'live',
      participants: 45,
      maxParticipants: 50,
      description: 'Live demonstration of electromagnetic experiments',
      meetingUrl: '/live-class/2'
    },
    {
      id: '3',
      title: 'Chemistry Q&A Session',
      instructor: 'Dr. Emily Brown',
      courseId: 'chem101',
      courseName: 'Organic Chemistry',
      scheduledTime: new Date(Date.now() - 7200000), // 2 hours ago
      duration: 45,
      status: 'completed',
      participants: 78,
      maxParticipants: 100,
      description: 'Q&A session for mid-term preparation',
      recordingUrl: '/recordings/3'
    },
    {
      id: '4',
      title: 'Programming Workshop: React Hooks',
      instructor: 'John Developer',
      courseId: 'cs301',
      courseName: 'Web Development',
      scheduledTime: new Date(Date.now() + 86400000), // Tomorrow
      duration: 120,
      status: 'scheduled',
      participants: 0,
      maxParticipants: 75,
      description: 'Deep dive into React Hooks and state management',
      meetingUrl: '/live-class/4'
    }
  ]);

  const filteredClasses = liveClasses.filter(liveClass => {
    const matchesSearch = liveClass.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         liveClass.instructor.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         liveClass.courseName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || liveClass.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: LiveClassData['status']) => {
    switch (status) {
      case 'live':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
      default:
        return '';
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(date);
  };

  const handleJoinClass = (liveClass: LiveClassData) => {
    if (liveClass.status === 'live' || liveClass.status === 'scheduled') {
      navigate(`/live-class/${liveClass.id}`);
    } else if (liveClass.status === 'completed' && liveClass.recordingUrl) {
      navigate(liveClass.recordingUrl);
    }
  };

  const handleCreateClass = () => {
    navigate('/live-classes/create');
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Live Classes</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage and join live interactive sessions
        </p>
      </div>

      {/* Controls */}
      <div className="mb-6 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search classes, instructors, or courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
            />
          </div>
        </div>

        <div className="flex gap-3 items-center">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white"
          >
            <option value="all">All Classes</option>
            <option value="scheduled">Scheduled</option>
            <option value="live">Live Now</option>
            <option value="completed">Completed</option>
          </select>

          <button
            onClick={handleCreateClass}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Plus size={20} />
            <span>Create Class</span>
          </button>
        </div>
      </div>

      {/* Classes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClasses.map((liveClass) => (
          <div
            key={liveClass.id}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-lg transition-shadow border border-gray-200 dark:border-gray-700"
          >
            {/* Card Header */}
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(liveClass.status)}`}>
                  {liveClass.status === 'live' && (
                    <span className="inline-block w-2 h-2 bg-red-500 rounded-full mr-1 animate-pulse"></span>
                  )}
                  {liveClass.status.toUpperCase()}
                </span>
                <button
                  onClick={() => setSelectedClass(selectedClass === liveClass.id ? null : liveClass.id)}
                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                >
                  <MoreVertical size={16} />
                </button>
                
                {/* Dropdown Menu */}
                {selectedClass === liveClass.id && (
                  <div className="absolute right-6 mt-8 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10">
                    <button className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
                      <Edit size={16} />
                      Edit Class
                    </button>
                    <button className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2">
                      <Copy size={16} />
                      Copy Link
                    </button>
                    <button className="w-full px-4 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 text-red-600">
                      <Trash2 size={16} />
                      Cancel Class
                    </button>
                  </div>
                )}
              </div>

              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {liveClass.title}
              </h3>
              
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                {liveClass.description}
              </p>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Users size={16} />
                  <span>{liveClass.instructor}</span>
                </div>
                
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <CalendarDays size={16} />
                  <span>{formatDate(liveClass.scheduledTime)}</span>
                </div>
                
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Clock size={16} />
                  <span>{liveClass.duration} minutes</span>
                </div>
                
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Video size={16} />
                  <span>{liveClass.courseName}</span>
                </div>
              </div>

              {/* Participants Bar */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Participants</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {liveClass.participants}/{liveClass.maxParticipants}
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all"
                    style={{ width: `${(liveClass.participants / liveClass.maxParticipants) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => handleJoinClass(liveClass)}
                className={`w-full py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
                  liveClass.status === 'live'
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : liveClass.status === 'scheduled'
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : liveClass.status === 'completed'
                    ? 'bg-gray-600 hover:bg-gray-700 text-white'
                    : 'bg-gray-400 cursor-not-allowed text-white'
                }`}
                disabled={liveClass.status === 'cancelled'}
              >
                {liveClass.status === 'live' ? (
                  <>
                    <Play size={16} />
                    Join Now
                  </>
                ) : liveClass.status === 'scheduled' ? (
                  <>
                    <Calendar size={16} />
                    Schedule
                  </>
                ) : liveClass.status === 'completed' ? (
                  <>
                    <VideoOff size={16} />
                    View Recording
                  </>
                ) : (
                  'Cancelled'
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredClasses.length === 0 && (
        <div className="text-center py-12">
          <Video size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No live classes found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {searchTerm ? 'Try adjusting your search terms' : 'Create your first live class to get started'}
          </p>
          {!searchTerm && (
            <button
              onClick={handleCreateClass}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Create Your First Class
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default LiveClasses;