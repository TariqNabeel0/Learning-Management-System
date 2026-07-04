import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout: React.FC = () => {
  return (
    <div style={{ 
      display: 'flex', 
      height: '100vh', 
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e9ecef 100%)',
      fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    }}>
      <Sidebar />
      
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        overflow: 'hidden',
        marginLeft: '0'
      }}>
        <Header />
        
        <main style={{ 
          flex: 1, 
          overflowY: 'auto',
          overflowX: 'hidden',
          backgroundColor: '#f0f2f5',
          padding: '1rem'
        }}>
          <div style={{ 
            maxWidth: '1400px', 
            margin: '0 auto', 
            padding: '1rem',
            minHeight: 'calc(100vh - 120px)'
          }}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;