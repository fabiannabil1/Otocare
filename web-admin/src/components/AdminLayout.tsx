import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Users, ShoppingBag, Settings, LogOut, ShieldCheck } from 'lucide-react';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { path: '/', icon: <LayoutDashboard size={18} />, label: 'Dashboard Sistem' },
    { path: '/mitra', icon: <Users size={18} />, label: 'Kelola Mitra' },
    { path: '/orders', icon: <ShoppingBag size={18} />, label: 'Transaksi Bengkel' },
    { path: '/master-data', icon: <Settings size={18} />, label: 'Master Harga' },
  ];

  return (
    <div className="app-shell shell-admin">
      <aside className="app-sidebar">
        <div className="app-sidebar-brand">
          <span className="app-sidebar-mark">
            <ShieldCheck size={20} />
          </span>
          <div>
            <h2 className="app-sidebar-title">Ottocare HQ</h2>
            <div className="app-sidebar-kicker">Central Administration</div>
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
             <div className="app-user-role">Administrator</div>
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
        <header className="app-topbar">
          <span className="app-topbar-title">
            {menuItems.find(m => m.path === location.pathname)?.label || 'COMMAND CENTER'}
          </span>
        </header>
        <div className="app-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
