import React, { useState, useRef, useEffect } from 'react';
import { Bell, User, Moon, Sun, Settings, LogOut, UserCircle } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const Header: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [hoveredButton, setHoveredButton] = useState<string | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  const buttonStyle = (buttonId: string) => ({
    padding: '8px',
    borderRadius: '8px',
    transition: 'all 0.2s',
    backgroundColor: hoveredButton === buttonId ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
    border: hoveredButton === buttonId ? '1px solid rgba(255, 255, 255, 0.5)' : '1px solid transparent',
    cursor: 'pointer'
  });

  const profileButtonStyle = {
    padding: '8px',
    borderRadius: '50%',
    transition: 'all 0.2s',
    backgroundColor: hoveredButton === 'profile' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.1)',
    border: hoveredButton === 'profile' ? '1px solid rgba(255, 255, 255, 0.5)' : '1px solid transparent',
    cursor: 'pointer'
  };
  
  return (
    <header style={{ 
      background: 'linear-gradient(to right, #0f0f0f, #1a1a1a, #0d0d0d)',
      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.8)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '16px 24px' }}>
        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            style={buttonStyle('theme')}
            onMouseEnter={() => setHoveredButton('theme')}
            onMouseLeave={() => setHoveredButton(null)}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {theme === 'light' ? (
              <Moon size={20} style={{ color: 'rgba(255, 255, 255, 0.8)' }} />
            ) : (
              <Sun size={20} style={{ color: 'rgba(255, 255, 255, 0.8)' }} />
            )}
          </button>
          
          <button 
            className="relative"
            style={buttonStyle('bell')}
            onMouseEnter={() => setHoveredButton('bell')}
            onMouseLeave={() => setHoveredButton(null)}
          >
            <Bell size={20} style={{ color: 'rgba(255, 255, 255, 0.8)' }} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          <div className="relative" ref={profileRef}>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-medium" style={{ color: 'white' }}>Admin User</p>
                <p className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>admin@example.com</p>
              </div>
              <button 
                style={profileButtonStyle}
                onMouseEnter={() => setHoveredButton('profile')}
                onMouseLeave={() => setHoveredButton(null)}
                onClick={() => setShowProfileMenu(!showProfileMenu)}
              >
                <User size={20} style={{ color: 'rgba(255, 255, 255, 0.8)' }} />
              </button>
            </div>

            {showProfileMenu && (
              <div style={{
                position: 'absolute',
                right: 0,
                top: '100%',
                marginTop: '8px',
                width: '200px',
                backgroundColor: '#1a1a1a',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px',
                boxShadow: '0 10px 40px rgba(0, 0, 0, 0.8)',
                padding: '8px',
                zIndex: 50
              }}>
                <button
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    backgroundColor: hoveredButton === 'profile-item' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                    border: 'none',
                    borderRadius: '6px',
                    color: 'white',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    fontSize: '14px'
                  }}
                  onMouseEnter={() => setHoveredButton('profile-item')}
                  onMouseLeave={() => setHoveredButton(null)}
                >
                  <UserCircle size={18} />
                  My Profile
                </button>
                
                <button
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    backgroundColor: hoveredButton === 'settings-item' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                    border: 'none',
                    borderRadius: '6px',
                    color: 'white',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    fontSize: '14px'
                  }}
                  onMouseEnter={() => setHoveredButton('settings-item')}
                  onMouseLeave={() => setHoveredButton(null)}
                >
                  <Settings size={18} />
                  Settings
                </button>
                
                <div style={{
                  height: '1px',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  margin: '8px 0'
                }} />
                
                <button
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    backgroundColor: hoveredButton === 'logout-item' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                    border: 'none',
                    borderRadius: '6px',
                    color: '#ef4444',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    fontSize: '14px'
                  }}
                  onMouseEnter={() => setHoveredButton('logout-item')}
                  onMouseLeave={() => setHoveredButton(null)}
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;