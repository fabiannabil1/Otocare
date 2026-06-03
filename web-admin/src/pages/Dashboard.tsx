import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  ShoppingBag,
  TrendingUp,
  Users,
  Truck,
  Package,
  Store,
  ShieldX,
  XCircle,
} from 'lucide-react';

const currency = (value?: number) => `Rp ${(value || 0).toLocaleString('id-ID')}`;

const getStatusClass = (status?: string) => {
  if (status === 'FINISHED' || status === 'COMPLETED' || status === 'DELIVERED') return 'badge-success';
  if (status === 'CANCELLED') return 'badge-danger';
  if (status === 'PENDING' || status === 'WAITING_APPROVAL' || status === 'AWAITING_APPROVAL') return 'badge-warning';
  return 'badge-progress';
};

const AdminDashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('/admin/dashboard');
        setStats(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="soft-card soft-card-pad text-center" style={{ fontWeight: 800 }}>
        Memuat statistik platform...
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div>
          <div className="dashboard-eyebrow">Ringkasan Admin</div>
          <h1 className="dashboard-title">Executive Dashboard</h1>
          <p className="dashboard-subtitle">
            Pantau performa transaksi, pendapatan, customer, dan bengkel mitra dari satu ruang kerja.
          </p>
        </div>
        <Link to="/orders" className="btn btn-primary">
          Transaksi Bengkel
        </Link>
      </section>

      {/* Stats Cards Row — 5 cards */}
      <section className="dashboard-grid">
        <StatCard
          icon={<ShoppingBag size={22} />}
          label="Total Order Hari Ini"
          value={stats?.todayOrders || 0}
          tone="#3b82f6"
          highlight="Order baru hari ini"
        />
        <StatCard
          icon={<Activity size={22} />}
          label="Total Order Aktif"
          value={stats?.activeOrders || 0}
          tone="#f59e0b"
          highlight="Dalam proses"
        />
        <StatCard
          icon={<XCircle size={22} />}
          label="Order Dibatalkan"
          value={stats?.cancelledOrders || 0}
          tone="#dc2626"
          highlight="Dibatalkan"
        />
        <StatCard
          icon={<Store size={22} />}
          label="Total Mitra"
          value={stats?.totalMitra || 0}
          tone="#8b5cf6"
          highlight={`${stats?.activeMitra || 0} aktif, ${stats?.suspendedMitra || 0} suspended`}
        />
        <StatCard
          icon={<Truck size={22} />}
          label="Total Driver"
          value={stats?.totalDrivers || 0}
          tone="#f97316"
          highlight="Driver terdaftar"
        />
      </section>

      {/* Mini Stats */}
      <section className="dashboard-grid">
        <MiniStatCard label="Pending" value={stats?.pendingOrders || 0} color="#f59e0b" icon={<Clock size={16} />} />
        <MiniStatCard label="Selesai" value={stats?.completedOrders || 0} color="#16a34a" icon={<CheckCircle size={16} />} />
        <MiniStatCard label="Customer" value={stats?.totalCustomers || 0} color="#3b82f6" icon={<Users size={16} />} />
        <MiniStatCard label="Pendapatan" value={currency(stats?.totalRevenue)} color="#16a34a" icon={<TrendingUp size={16} />} />
      </section>

      {/* Mitra Status Overview */}
      <section className="dashboard-grid">
        <div className="soft-stat-card">
          <div className="soft-icon" style={{ background: '#16a34a' }}>
            <CheckCircle size={22} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="soft-label">Mitra Aktif</div>
            <div className="soft-value" style={{ color: '#16a34a' }}>{stats?.activeMitra || 0}</div>
          </div>
        </div>
        <div className="soft-stat-card">
          <div className="soft-icon" style={{ background: '#dc2626' }}>
            <ShieldX size={22} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="soft-label">Mitra Suspended</div>
            <div className="soft-value" style={{ color: '#dc2626' }}>{stats?.suspendedMitra || 0}</div>
          </div>
        </div>
      </section>

      {/* Recent Orders Table */}
      <section className="soft-card soft-card-pad">
        <div className="flex justify-between items-center mb-4 gap-3">
          <div>
            <h2 className="soft-section-title">Order Terbaru</h2>
            <p style={{ margin: 0 }}>10 order terakhir di platform.</p>
          </div>
        </div>

        {stats?.recentOrders?.length > 0 ? (
          <div className="table-scroll">
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-color)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 12px', fontWeight: 800, color: 'var(--text-muted)', fontSize: '0.72rem' }}>Ticket ID</th>
                  <th style={{ padding: '10px 12px', fontWeight: 800, color: 'var(--text-muted)', fontSize: '0.72rem' }}>Customer</th>
                  <th style={{ padding: '10px 12px', fontWeight: 800, color: 'var(--text-muted)', fontSize: '0.72rem' }}>Mitra</th>
                  <th style={{ padding: '10px 12px', fontWeight: 800, color: 'var(--text-muted)', fontSize: '0.72rem' }}>Status</th>
                  <th style={{ padding: '10px 12px', fontWeight: 800, color: 'var(--text-muted)', fontSize: '0.72rem', textAlign: 'right' }}>Total</th>
                  <th style={{ padding: '10px 12px', fontWeight: 800, color: 'var(--text-muted)', fontSize: '0.72rem' }}>Tanggal</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order: any) => (
                  <tr
                    key={order.id}
                    style={{ borderBottom: '1px solid var(--border-color)', cursor: 'pointer' }}
                    onClick={() => navigate(`/orders/${order.id}`)}
                    className="hover:bg-blue-50"
                  >
                    <td style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--brand-primary)' }}>{order.ticketId}</td>
                    <td style={{ padding: '10px 12px' }}>{order.customer?.name || '-'}</td>
                    <td style={{ padding: '10px 12px' }}>{order.mitra?.name || '-'}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <span className={`badge ${getStatusClass(order.status)}`}>{order.status?.replaceAll('_', ' ')}</span>
                    </td>
                    <td style={{ padding: '10px 12px', fontWeight: 700, textAlign: 'right' }}>{currency(order.totalPrice)}</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      {new Date(order.createdAt).toLocaleDateString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10">
            <Package size={38} color="var(--text-muted)" className="mx-auto mb-3" />
            <p style={{ margin: 0 }}>Belum ada order terbaru.</p>
          </div>
        )}
      </section>

      <section className="dashboard-grid-wide">
        <div className="soft-card soft-card-pad">
          <div className="flex justify-between items-center mb-4 gap-3">
            <div>
              <h2 className="soft-section-title">Statistik Harian</h2>
              <p style={{ margin: 0 }}>Monitoring order dan pendapatan hari ini.</p>
            </div>
            <span className="badge badge-progress">Live</span>
          </div>

          <div className="soft-list">
            <ProgressRow
              title="Pertumbuhan servis hari ini"
              value={`${stats?.todayOrders || 0} unit`}
              color="#3b82f6"
              progress={Math.min(100, (stats?.todayOrders || 0) * 10)}
            />
            <ProgressRow
              title="Pendapatan real-time"
              value={currency(stats?.todayRevenue)}
              color="#16a34a"
              progress={Math.min(100, ((stats?.todayRevenue || 0) / 1000000) * 100)}
            />
          </div>
        </div>

        <div className="soft-card soft-card-pad">
          <h2 className="soft-section-title">Pendaftaran Mitra</h2>
          {stats?.pendingMitra?.length === 0 ? (
            <div className="text-center py-10">
              <AlertCircle size={38} color="var(--text-muted)" className="mx-auto mb-3" />
              <p style={{ margin: 0 }}>Tidak ada antrean pendaftar baru.</p>
            </div>
          ) : (
            <div className="soft-list">
              {stats?.pendingMitra?.map((mitra: any) => (
                <div key={mitra.id} className="soft-info-box flex justify-between items-center gap-3">
                  <div>
                    <div style={{ fontWeight: 800 }}>{mitra.name}</div>
                    <div className="soft-label">{mitra.user?.phone}</div>
                  </div>
                  <Link to="/mitra" className="btn btn-primary" style={{ minHeight: 36, padding: '8px 14px' }}>
                    Verifikasi
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

const StatCard = ({ icon, label, value, tone, highlight }: any) => (
  <div className="soft-stat-card">
    <div className="soft-icon" style={{ background: tone }}>
      {icon}
    </div>
    <div style={{ minWidth: 0 }}>
      <div className="soft-label">{label}</div>
      <div className="soft-value">{value}</div>
      {highlight && (
        <div className="badge" style={{ marginTop: 10, background: `${tone}18`, color: tone }}>
          {highlight}
        </div>
      )}
    </div>
  </div>
);

const MiniStatCard = ({ label, value, color, icon }: any) => (
  <div className="soft-stat-card" style={{ padding: 16 }}>
    <div className="soft-icon soft-icon-muted" style={{ color, background: `${color}16` }}>
      {icon}
    </div>
    <div>
      <div className="soft-label">{label}</div>
      <div className="soft-value" style={{ fontSize: '1.35rem' }}>{value}</div>
    </div>
  </div>
);

const ProgressRow = ({ title, value, color, progress }: any) => (
  <div className="soft-info-box">
    <div className="flex justify-between items-center gap-3 mb-3">
      <div style={{ fontWeight: 800 }}>{title}</div>
      <div style={{ color, fontWeight: 800 }}>{value}</div>
    </div>
    <div style={{ width: '100%', height: 9, background: '#e8eef6', borderRadius: 999, overflow: 'hidden' }}>
      <div style={{ width: `${progress}%`, height: '100%', background: color, borderRadius: 999 }} />
    </div>
  </div>
);

export default AdminDashboard;
