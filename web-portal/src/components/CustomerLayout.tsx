import { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, Car, PenTool, Clock, LogOut, Map, User, Wrench, Search, Bell } from 'lucide-react';
import axios from 'axios';

const CustomerLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Poll unread notification count every 30s
  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const res = await axios.get('/notifications/unread-count');
        setUnreadCount(res.data.count ?? res.data.data?.count ?? 0);
      } catch {
        // Ignore if endpoint not available
      }
    };
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    { path: '/customer', icon: <Car size={18} />, label: 'Kendaraan Saya' },
    { path: '/customer/bengkel', icon: <Search size={18} />, label: 'Cari Bengkel' },
    { path: '/customer/riwayat', icon: <Clock size={18} />, label: 'Riwayat Servis' },
    { path: '/customer/notifications', icon: <Bell size={18} />, label: 'Notifikasi', badge: unreadCount },
    { path: '/customer/profile', icon: <User size={18} />, label: 'Profil Saya' },
  ];

  return (
    <div className="app-shell shell-customer">
      <aside className="app-sidebar">
        <div className="app-sidebar-brand">
          <span className="app-sidebar-mark">
            <Wrench size={20} />
          </span>
          <div>
            <h2 className="app-sidebar-title">Ottocare</h2>
            <div className="app-sidebar-kicker">Customer Portal</div>
          </div>
        </div>

        <nav className="app-nav">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`app-nav-link ${isActive ? 'active' : ''}`}
                style={{ position: 'relative' }}
              >
                {item.icon}
                {item.label}
                {'badge' in item && item.badge > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '6px',
                    right: '12px',
                    background: '#ef4444',
                    color: '#fff',
                    minWidth: '18px',
                    height: '18px',
                    borderRadius: '99px',
                    fontSize: '0.6rem',
                    fontWeight: 800,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 4px',
                  }}>
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="app-sidebar-footer">
          <div className="app-user-card">
             <div className="app-user-role">User</div>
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
        <div className="app-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default CustomerLayout;
