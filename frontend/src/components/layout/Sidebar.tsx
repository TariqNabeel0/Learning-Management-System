import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ChevronDown,
  BookOpen,
  Globe,
  Video,
  Grid3X3,
  Menu,
  X,
  Sparkles,
  GraduationCap,
  Zap,
  FileText,
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  VideoIcon
} from 'lucide-react';
import '../../styles/sidebar.css';

interface SubMenuItem {
  id: string;
  label: string;
  path: string;
  icon: React.ReactNode;
}

interface MenuItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path?: string;
  submenu?: SubMenuItem[];
}

const Sidebar: React.FC = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['quizzes']);

  const toggleMenu = (menuId: string) => {
    setExpandedMenus(prev => 
      prev.includes(menuId) 
        ? prev.filter(id => id !== menuId)
        : [...prev, menuId]
    );
  };

  const menuItems: MenuItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutDashboard size={20} />,
      path: '/',
    },
    {
      id: 'categories',
      label: 'Categories', 
      icon: <Grid3X3 size={20} />,
      path: '/categories'
    },
    {
      id: 'language',
      label: 'Languages',
      icon: <Globe size={20} />,
      path: '/language'
    },
    {
      id: 'course',
      label: 'Courses',
      icon: <BookOpen size={20} />,
      path: '/course'
    },
    {
      id: 'episodes',
      label: 'Episodes',
      icon: <Video size={20} />,
      path: '/episodes'
    },
    {
      id: 'live-classes',
      label: 'Live Classes',
      icon: <VideoIcon size={20} />,
      path: '/live-classes'
    },
    {
      id: 'quizzes',
      label: 'Quizzes',
      icon: <Zap size={20} />,
      submenu: [
        {
          id: 'interactive-quiz',
          label: 'Interactive Quiz',
          path: '/interactive-quiz',
          icon: <Zap size={18} />
        },
        {
          id: 'interactive-quizzes',
          label: 'Interactive Quizzes',
          path: '/interactive-quizzes',
          icon: <Sparkles size={18} />
        },
        {
          id: 'assessment-quiz',
          label: 'Assessment Quiz',
          path: '/assessment-quiz',
          icon: <FileText size={18} />
        }
      ]
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: <BarChart3 size={20} />,
      submenu: [
        {
          id: 'analytics',
          label: 'Analytics Overview',
          path: '/reports/analytics',
          icon: <TrendingUp size={18} />
        },
        {
          id: 'student-reports',
          label: 'Student Reports',
          path: '/reports/students',
          icon: <Users size={18} />
        },
        {
          id: 'revenue-reports',
          label: 'Revenue Reports',
          path: '/reports/revenue',
          icon: <DollarSign size={18} />
        }
      ]
    }
  ];

  const isActive = (path?: string): boolean => {
    if (!path) return false;
    return location.pathname === path;
  };

  return (
    <>
      <button 
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-white shadow-md hover:shadow-lg transition-shadow"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <div className={`sidebar-container fixed lg:static inset-y-0 left-0 z-40 w-72 transform transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`} style={{
        fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
      }}>
        {/* Gradient Background */}
        <div className="sidebar-gradient absolute inset-0"></div>
        
        {/* Content */}
        <div className="relative h-full flex flex-col">
          {/* Header */}
          <div className="sidebar-header p-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="logo-container">
                <GraduationCap size={32} className="text-white" />
                <Sparkles size={16} className="sparkle-icon" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white tracking-wider">LMS Admin</h1>
                <p className="text-xs text-white/60">Learning Management</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto px-4 py-6">
            {menuItems.map((item) => (
              <div key={item.id} className="mb-2">
                {item.submenu ? (
                  <>
                    <button
                      onClick={() => toggleMenu(item.id)}
                      className={`menu-item w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 ${
                        expandedMenus.includes(item.id) ? 'menu-item-expanded' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="menu-icon">{item.icon}</div>
                        <span className="font-medium text-white/90">{item.label}</span>
                      </div>
                      <div className={`chevron-icon transition-transform duration-200 ${
                        expandedMenus.includes(item.id) ? 'rotate-180' : ''
                      }`}>
                        <ChevronDown size={16} className="text-white/60" />
                      </div>
                    </button>
                    
                    {expandedMenus.includes(item.id) && (
                      <div className="submenu-container mt-2 ml-2">
                        {item.submenu.map((subItem) => (
                          <Link
                            key={subItem.id}
                            to={subItem.path}
                            className={`submenu-item flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 ${
                              isActive(subItem.path) ? 'submenu-item-active' : ''
                            }`}
                            onClick={() => setIsOpen(false)}
                          >
                            <div className="submenu-icon">{subItem.icon}</div>
                            <span className="text-sm font-medium">{subItem.label}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <Link
                    to={item.path!}
                    className={`menu-item flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                      isActive(item.path) ? 'menu-item-active' : ''
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    <div className="menu-icon">{item.icon}</div>
                    <span className="font-medium text-white/90">{item.label}</span>
                  </Link>
                )}
              </div>
            ))}
          </nav>

        </div>
      </div>

      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-30 transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

    </>
  );
};

export default Sidebar;