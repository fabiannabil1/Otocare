import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, History, LogOut, Truck } from 'lucide-react';

const DriverLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/driver/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
    { path: '/driver/history', icon: <History size={18} />, label: 'Riwayat' },
  ];

  const currentLabel = menuItems.find(m => location.pathname === m.path)?.label || 'Tugas Aktif';

  return (
    <div className="app-shell shell-mitra">
      <aside className="app-sidebar">
        <div className="app-sidebar-brand">
          <span className="app-sidebar-mark">
            <Truck size={20} />
          </span>
          <div>
            <h2 className="app-sidebar-title">Ottocare</h2>
            <div className="app-sidebar-kicker">Driver Portal</div>
          </div>
        </div>

        <nav className="app-nav">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path ||
              (item.path === '/driver/dashboard' && location.pathname === '/driver');
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`app-nav-link ${isActive ? 'active' : ''}`}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="app-sidebar-footer">
          <div className="app-user-card">
             <div className="app-user-role">Driver</div>
             <div className="app-user-name">{user?.name}</div>
          </div>
          <button
            onClick={handleLogout}
            className="app-logout"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="app-main">
        <header className="app-topbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="app-topbar-title">{currentLabel}</span>
          <button 
            onClick={handleLogout}
            className="mobile-only-logout-btn"
            style={{
              alignItems: 'center', gap: '6px',
              padding: '6px 12px', color: '#ef4444',
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.15)',
              borderRadius: 'var(--radius-sm)', cursor: 'pointer',
              fontWeight: 800, fontSize: '0.75rem'
            }}
          >
            <LogOut size={14} />
            Logout
          </button>
        </header>
        <div className="app-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DriverLayout;
