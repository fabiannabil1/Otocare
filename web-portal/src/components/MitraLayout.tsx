import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, ClipboardList, LogOut, Package, Settings, User } from 'lucide-react';

const MitraLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/mitra', icon: <LayoutDashboard size={18} />, label: 'ANTREAN SERVIS' },
    { path: '/mitra/products', icon: <Package size={18} />, label: 'PRODUK & JASA' },
    { path: '/mitra/mechanics', icon: <User size={18} />, label: 'TIM MEKANIK' },
    { path: '/mitra/profile', icon: <Settings size={18} />, label: 'PROFIL BENGKEL' },
    { path: '/mitra/history', icon: <ClipboardList size={18} />, label: 'RIWAYAT SELESAI' },
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Sidebar - Industrial Catalog Sidebar */}
      <div style={{ 
        width: '240px', 
        background: 'var(--brand-charcoal)',
        borderRight: '2px solid #000',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 0',
        color: '#fff'
      }}>
        <div className="mb-4 px-4" style={{ padding: '0 24px' }}>
          <div className="flex items-center gap-2 mb-2">
            <div style={{ width: '24px', height: '24px', background: 'var(--success)', borderRadius: '0' }}></div>
            <h2 className="mb-0" style={{ fontSize: '1.25rem', color: '#fff', border: 'none', padding: 0 }}>OTTOCARE</h2>
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--success)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em' }}>
            MITRA WORKSHOP
          </div>
        </div>

        <nav style={{ flex: 1, marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '0' }}>
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link 
                key={item.path} 
                to={item.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 24px',
                  textDecoration: 'none',
                  color: isActive ? '#000' : '#ccc',
                  background: isActive ? 'var(--brand-primary)' : 'transparent',
                  fontWeight: 800,
                  fontSize: '0.75rem',
                  letterSpacing: '0.05em',
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                  transition: 'none'
                }}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div style={{ padding: '16px', marginTop: 'auto' }}>
          <div className="mb-4 px-3 py-2" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
             <div style={{ fontSize: '0.65rem', color: '#888', textTransform: 'uppercase', fontWeight: 800 }}>WORKSHOP</div>
             <div style={{ fontWeight: 800, fontSize: '0.85rem', color: '#fff' }}>{user?.name}</div>
          </div>
          <button 
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              width: '100%',
              padding: '10px 16px',
              border: '1px solid var(--danger)',
              background: 'transparent',
              color: 'var(--danger)',
              cursor: 'pointer',
              fontWeight: 800,
              fontSize: '0.75rem',
              textTransform: 'uppercase'
            }}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--bg-primary)', overflow: 'hidden' }}>
        <header style={{ 
          height: '60px', 
          borderBottom: '2px solid #000', 
          display: 'flex', 
          alignItems: 'center', 
          padding: '0 24px',
          background: '#fff',
          flexShrink: 0
        }}>
          <span style={{ fontWeight: 800, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            {menuItems.find(m => m.path === location.pathname)?.label || 'WORKSHOP CONTROL'}
          </span>
        </header>
        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          <div style={{ width: '100%', height: '100%' }}>
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MitraLayout;
