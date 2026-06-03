import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, Car, PenTool, Clock, LogOut, Map, User, Wrench, Search } from 'lucide-react';

const CustomerLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/customer', icon: <Car size={18} />, label: 'Kendaraan Saya' },
    { path: '/customer/bengkel', icon: <Search size={18} />, label: 'Cari Bengkel' },
    { path: '/customer/map', icon: <Map size={18} />, label: 'Peta Bengkel' },
    { path: '/customer/riwayat', icon: <Clock size={18} />, label: 'Riwayat Servis' },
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
              >
                {item.icon}
                {item.label}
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
        {/* <header className="app-topbar">
          <span className="app-topbar-title">
            {menuItems.find(m => m.path === location.pathname)?.label || 'OTTOCARE'}
          </span>
        </header> */}
        <div className="app-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default CustomerLayout;
