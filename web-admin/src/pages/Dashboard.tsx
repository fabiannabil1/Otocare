import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  ShoppingBag,
  TrendingUp,
  Users,
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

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

      <section className="dashboard-grid">
        <StatCard
          icon={<ShoppingBag size={22} />}
          label="Total Order"
          value={stats?.totalOrders || 0}
          tone="#3b82f6"
          highlight={stats?.todayOrders > 0 ? `+${stats.todayOrders} hari ini` : 'Belum ada order baru'}
        />
        <StatCard
          icon={<TrendingUp size={22} />}
          label="Total Pendapatan"
          value={`Rp ${(stats?.totalRevenue || 0).toLocaleString('id-ID')}`}
          tone="#16a34a"
          highlight={`+Rp ${(stats?.todayRevenue || 0).toLocaleString('id-ID')} hari ini`}
        />
        <StatCard
          icon={<Users size={22} />}
          label="Mitra Bengkel"
          value={stats?.totalMitra || 0}
          tone="#8b5cf6"
          highlight={`${stats?.activeMitra || 0} aktif`}
        />
        <StatCard
          icon={<Users size={22} />}
          label="Customer"
          value={stats?.totalCustomers || 0}
          tone="#f97316"
          highlight="Pengguna terdaftar"
        />
      </section>

      <section className="dashboard-grid">
        <MiniStatCard label="Pending" value={stats?.pendingOrders || 0} color="#f59e0b" icon={<Clock size={16} />} />
        <MiniStatCard label="Dalam Proses" value={stats?.activeOrders || 0} color="#3b82f6" icon={<Activity size={16} />} />
        <MiniStatCard label="Selesai" value={stats?.completedOrders || 0} color="#16a34a" icon={<CheckCircle size={16} />} />
        <MiniStatCard label="Mitra Aktif" value={stats?.activeMitra || 0} color="#8b5cf6" icon={<Users size={16} />} />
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
              value={`Rp ${(stats?.todayRevenue || 0).toLocaleString('id-ID')}`}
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
