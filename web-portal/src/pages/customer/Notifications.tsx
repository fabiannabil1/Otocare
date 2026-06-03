import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Bell, CheckCheck, Package, Wrench, Truck, AlertCircle,
  CheckCircle, Calendar, Clock, Info, FileText, MessageSquare
} from 'lucide-react';

interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  orderId: string | null;
  isRead: boolean;
  createdAt: string;
}

const NOTIFICATION_ICONS: Record<string, React.ReactNode> = {
  ORDER_CREATED: <FileText size={16} />,
  ORDER_CONFIRMED: <CheckCircle size={16} />,
  PICKUP_ASSIGNED: <Truck size={16} />,
  MOTOR_RECEIVED: <Package size={16} />,
  INSPECTION_COMPLETE: <Wrench size={16} />,
  APPROVAL_REQUESTED: <AlertCircle size={16} />,
  APPROVAL_RESPONSE: <MessageSquare size={16} />,
  JOB_ASSIGNED: <Wrench size={16} />,
  JOB_COMPLETED: <CheckCircle size={16} />,
  SERVICE_COMPLETED: <CheckCircle size={16} />,
  DELIVERY_ASSIGNED: <Truck size={16} />,
  MOTOR_DELIVERED: <CheckCircle size={16} />,
  SCHEDULE_REMINDER: <Calendar size={16} />,
};

const NOTIFICATION_COLORS: Record<string, string> = {
  ORDER_CREATED: '#3b82f6',
  ORDER_CONFIRMED: '#10b981',
  PICKUP_ASSIGNED: '#8b5cf6',
  MOTOR_RECEIVED: '#0ea5e9',
  INSPECTION_COMPLETE: '#f97316',
  APPROVAL_REQUESTED: '#ef4444',
  APPROVAL_RESPONSE: '#10b981',
  JOB_ASSIGNED: '#f97316',
  JOB_COMPLETED: '#10b981',
  SERVICE_COMPLETED: '#10b981',
  DELIVERY_ASSIGNED: '#8b5cf6',
  MOTOR_DELIVERED: '#22c55e',
  SCHEDULE_REMINDER: '#f59e0b',
};

const DEFAULT_ICON = <Bell size={16} />;
const DEFAULT_COLOR = '#64748b';

const timeAgo = (dateStr: string): string => {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Baru saja';
  if (diffMins < 60) return `${diffMins} menit lalu`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} jam lalu`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} hari lalu`;
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
};

const Notifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      const res = await axios.get('/notifications');
      setNotifications(res.data.data || res.data || []);
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleMarkAsRead = async (notifId: string) => {
    try {
      await axios.put(`/notifications/${notifId}/read`);
      setNotifications(prev =>
        prev.map(n => n.id === notifId ? { ...n, isRead: true } : n)
      );
    } catch (err) {
      console.error('Failed to mark as read', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    setIsMarkingAll(true);
    try {
      await axios.put('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Failed to mark all as read', err);
    } finally {
      setIsMarkingAll(false);
    }
  };

  const handleNotifClick = (notif: Notification) => {
    // Mark as read
    if (!notif.isRead) {
      handleMarkAsRead(notif.id);
    }
    // Navigate if orderId exists
    if (notif.orderId) {
      navigate(`/customer/order/${notif.orderId}`);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
        flexWrap: 'wrap',
        gap: '8px'
      }}>
        <div>
          <h1 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#0f172a', margin: 0 }}>
            Notifikasi
          </h1>
          {unreadCount > 0 && (
            <p style={{ fontSize: '0.74rem', color: '#64748b', margin: '4px 0 0' }}>
              {unreadCount} belum dibaca
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            disabled={isMarkingAll}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              background: '#fff',
              color: '#64748b',
              fontWeight: 700,
              fontSize: '0.74rem',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              opacity: isMarkingAll ? 0.6 : 1,
            }}
          >
            <CheckCheck size={14} />
            {isMarkingAll ? 'Menandai...' : 'Tandai Semua Dibaca'}
          </button>
        )}
      </div>

      {/* Notifications List */}
      {isLoading ? (
        <div className="flex justify-center items-center py-16" style={{ flexDirection: 'column', gap: '12px' }}>
          <div style={{
            width: '32px', height: '32px',
            border: '3px solid #fed7aa', borderTopColor: '#ff6b2c',
            borderRadius: '50%', animation: 'spin 1s linear infinite'
          }} />
          <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#64748b' }}>Memuat notifikasi...</div>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : notifications.length === 0 ? (
        <div style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: '16px',
          padding: '48px 24px',
          textAlign: 'center',
          boxShadow: 'var(--shadow-sm)',
        }}>
          <div style={{
            width: '64px', height: '64px',
            borderRadius: '50%', background: '#f1f5f9',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
          }}>
            <Bell size={28} color="#94a3b8" />
          </div>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#475569', marginBottom: '8px' }}>
            Belum Ada Notifikasi
          </h3>
          <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0 }}>
            Notifikasi akan muncul di sini saat ada update dari order servis Anda.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {notifications.map(notif => {
            const icon = NOTIFICATION_ICONS[notif.type] || DEFAULT_ICON;
            const color = NOTIFICATION_COLORS[notif.type] || DEFAULT_COLOR;

            return (
              <div
                key={notif.id}
                onClick={() => handleNotifClick(notif)}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '12px',
                  padding: '14px 16px',
                  background: notif.isRead ? '#fff' : '#f8fafc',
                  border: `1px solid ${notif.isRead ? '#e2e8f0' : '#e2e8f0'}`,
                  borderLeft: notif.isRead ? '1px solid #e2e8f0' : `3px solid ${color}`,
                  borderRadius: '12px',
                  cursor: notif.orderId ? 'pointer' : 'default',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'all 0.15s ease',
                  opacity: notif.isRead ? 0.75 : 1,
                }}
                onMouseEnter={(e) => {
                  if (notif.orderId) {
                    e.currentTarget.style.background = '#f8fafc';
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = notif.isRead ? '#fff' : '#f8fafc';
                }}
              >
                {/* Icon */}
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: `${color}14`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  color: color,
                }}>
                  {icon}
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '8px'
                  }}>
                    <div style={{
                      fontWeight: 800,
                      fontSize: '0.82rem',
                      color: notif.isRead ? '#64748b' : '#1e293b',
                      lineHeight: 1.3,
                    }}>
                      {notif.title}
                    </div>
                    {/* Unread indicator */}
                    {!notif.isRead && (
                      <div style={{
                        width: '8px', height: '8px',
                        borderRadius: '50%', background: '#ff6b2c',
                        flexShrink: 0, marginTop: '4px',
                      }} />
                    )}
                  </div>
                  <div style={{
                    fontSize: '0.72rem',
                    color: '#94a3b8',
                    marginTop: '3px',
                    lineHeight: 1.4,
                  }}>
                    {notif.message}
                  </div>
                  <div style={{
                    fontSize: '0.64rem',
                    color: '#cbd5e1',
                    fontWeight: 600,
                    marginTop: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}>
                    <Clock size={10} />
                    {timeAgo(notif.createdAt)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Notifications;
