import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import {
  Activity,
  ArrowRight,
  CheckCircle,
  Clock,
  Minus,
  Package,
  Plus,
  Users,
  Wrench,
  TrendingUp,
  AlertCircle,
  ClipboardList,
} from 'lucide-react';

// ── Interfaces ──

interface OrderItem {
  id: string;
  isApproved: boolean;
  priceSnapshot: number;
  item: { name: string; type: string };
}

interface Order {
  id: string;
  ticketId: string;
  status: string;
  serviceType: string;
  totalPrice: number;
  createdAt: string;
  customer: { name: string; phone: string };
  vehicle?: { plateNumber: string; brand: string; model?: string } | null;
  items: OrderItem[];
}

// ── Helper ──

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'PENDING': return <span className="badge badge-warning">Menunggu</span>;
    case 'CONFIRMED': return <span className="badge badge-progress">Dikonfirmasi</span>;
    case 'DRIVER_ASSIGNED': return <span className="badge badge-progress">Driver Ditugaskan</span>;
    case 'ARRIVED_AT_PICKUP': return <span className="badge badge-progress">Driver di Lokasi</span>;
    case 'IN_TRANSIT_TO_WORKSHOP': return <span className="badge badge-progress">Menuju Bengkel</span>;
    case 'AT_MITRA': return <span className="badge badge-warning">Tiba di Bengkel</span>;
    case 'RECEIVED_AT_WORKSHOP': return <span className="badge badge-success">Diterima</span>;
    case 'RECEIVED_BY_MITRA': return <span className="badge badge-success">Diterima</span>;
    case 'INSPECTING': return <span className="badge badge-progress">Inspeksi</span>;
    case 'WAITING_APPROVAL':
    case 'AWAITING_APPROVAL': return <span className="badge badge-danger">Tunggu Approval</span>;
    case 'IN_PROGRESS': return <span className="badge badge-progress">Dikerjakan</span>;
    case 'COMPLETED': return <span className="badge badge-success">Selesai</span>;
    case 'READY_FOR_PICKUP': return <span className="badge badge-success">Siap Diambil</span>;
    case 'IN_DELIVERY':
    case 'DELIVERING': return <span className="badge badge-progress">Diantar</span>;
    case 'DELIVERED':
    case 'FINISHED': return <span className="badge badge-success">Selesai</span>;
    default: return <span className="badge">{status.replace(/_/g, ' ')}</span>;
  }
};

const isToday = (dateStr: string) => {
  const d = new Date(dateStr);
  const now = new Date();
  return d.toDateString() === now.toDateString();
};

// ── Component ──

const MitraDashboard = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [mechanics, setMechanics] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [orderRes, profileRes, mechRes] = await Promise.all([
        axios.get('/mitra/jobs'),
        axios.get('/mitra/profile'),
        axios.get('/mitra/mechanics'),
      ]);
      setOrders(orderRes.data.data || []);
      setProfile(profileRes.data.data);
      setMechanics(mechRes.data.data || []);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateCurrentCount = async (delta: number) => {
    if (!profile) return;
    const newCount = Math.max(0, profile.currentServiceCount + delta);

    try {
      await axios.patch('/mitra/profile', { currentServiceCount: newCount });
      setProfile({ ...profile, currentServiceCount: newCount });
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal update kapasitas');
    }
  };

  // ── Stats calculations ──

  const todayOrders = orders.filter(o => isToday(o.createdAt));
  const pendingOrders = orders.filter(o => o.status === 'PENDING');
  const activeOrders = orders.filter(o =>
    !['FINISHED', 'DELIVERED', 'CANCELLED', 'PENDING'].includes(o.status)
  );
  const completedToday = orders.filter(o =>
    (o.status === 'FINISHED' || o.status === 'DELIVERED') && isToday(o.createdAt)
  );

  const recentOrders = orders.slice(0, 5);

  const isOverCapacity = profile?.currentServiceCount >= profile?.maxCapacity;

  // ── Quick action handler ──
  const handleConfirmReceipt = async (orderId: string) => {
    if (!window.confirm('Konfirmasi bahwa motor sudah Anda terima secara fisik di bengkel?')) return;
    try {
      await axios.post(`/mitra/jobs/${orderId}/confirm-receipt`);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal konfirmasi unit');
    }
  };

  // ── Loading ──

  if (isLoading) {
    return (
      <div className="soft-card soft-card-pad text-center" style={{ fontWeight: 800 }}>
        Memuat dashboard bengkel...
      </div>
    );
  }

  const waitingReceipt = orders.filter(o => o.status === 'AT_MITRA');

  return (
    <div className="dashboard-page">
      {/* Hero */}
      <section className="dashboard-hero">
        <div>
          <div className="dashboard-eyebrow">Mitra Workshop</div>
          <h1 className="dashboard-title">Dashboard Bengkel</h1>
          <p className="dashboard-subtitle">
            Pantau antrean servis, kelola kapasitas, dan akses order management untuk operasional bengkel.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/mitra/orders" className="btn btn-primary">
            <ClipboardList size={18} /> Order Management
          </Link>
          <Link to="/mitra/products" className="btn btn-secondary">
            Kelola Katalog
          </Link>
        </div>
      </section>

      {/* Stats Cards */}
      <section className="dashboard-grid">
        <div className="soft-stat-card" style={{ borderLeft: '4px solid var(--warning)' }}>
          <span className="soft-icon" style={{ background: 'var(--warning)' }}>
            <Clock size={22} />
          </span>
          <div>
            <div className="soft-label">Order Hari Ini</div>
            <div className="soft-value">{todayOrders.length}</div>
            <Link to="/mitra/orders" className="btn btn-secondary mt-2" style={{ fontSize: '0.65rem', padding: '4px 8px', minHeight: 26 }}>
              Lihat Semua <ArrowRight size={10} />
            </Link>
          </div>
        </div>

        <div className="soft-stat-card" style={{ borderLeft: '4px solid var(--brand-primary)' }}>
          <span className="soft-icon">
            <AlertCircle size={22} />
          </span>
          <div>
            <div className="soft-label">Pending Order</div>
            <div className="soft-value">{pendingOrders.length}</div>
            <Link to="/mitra/orders" className="btn btn-secondary mt-2" style={{ fontSize: '0.65rem', padding: '4px 8px', minHeight: 26 }}>
              Konfirmasi <ArrowRight size={10} />
            </Link>
          </div>
        </div>

        <div className="soft-stat-card" style={{ borderLeft: '4px solid var(--info)' }}>
          <span className="soft-icon" style={{ background: 'var(--info)' }}>
            <Wrench size={22} />
          </span>
          <div>
            <div className="soft-label">Aktif Dikerjakan</div>
            <div className="soft-value">{activeOrders.length}</div>
            <Link to="/mitra/orders" className="btn btn-secondary mt-2" style={{ fontSize: '0.65rem', padding: '4px 8px', minHeight: 26 }}>
              Pantau <ArrowRight size={10} />
            </Link>
          </div>
        </div>

        <div className="soft-stat-card" style={{ borderLeft: '4px solid var(--success)' }}>
          <span className="soft-icon" style={{ background: 'var(--success)' }}>
            <CheckCircle size={22} />
          </span>
          <div>
            <div className="soft-label">Selesai Hari Ini</div>
            <div className="soft-value">{completedToday.length}</div>
            <Link to="/mitra/orders" className="btn btn-secondary mt-2" style={{ fontSize: '0.65rem', padding: '4px 8px', minHeight: 26 }}>
              Riwayat <ArrowRight size={10} />
            </Link>
          </div>
        </div>
      </section>

      {/* Second Row: Capacity + Mechanics */}
      <section className="dashboard-grid">
        {/* Capacity Card */}
        <div className="soft-stat-card">
          <span className="soft-icon" style={{ background: isOverCapacity ? 'var(--danger)' : 'var(--success)' }}>
            <Activity size={22} />
          </span>
          <div style={{ flex: 1 }}>
            <div className="soft-label">Kapasitas Servis</div>
            <div className="soft-value">
              {profile?.currentServiceCount || 0}
              <span style={{ color: 'var(--text-muted)', fontSize: '1rem' }}> / {profile?.maxCapacity || 10}</span>
            </div>
            <span className={`badge ${isOverCapacity ? 'badge-danger' : 'badge-success'}`} style={{ marginTop: 8 }}>
              {isOverCapacity ? 'Bengkel penuh' : 'Menerima servis'}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <button className="btn btn-secondary" style={{ width: 38, minHeight: 36, padding: 0 }}
              onClick={() => handleUpdateCurrentCount(1)} title="Tambah manual">
              <Plus size={16} />
            </button>
            <button className="btn btn-secondary" style={{ width: 38, minHeight: 36, padding: 0 }}
              onClick={() => handleUpdateCurrentCount(-1)} title="Kurang manual">
              <Minus size={16} />
            </button>
          </div>
        </div>

        {/* Mechanics Status */}
        <div className="soft-card soft-card-pad" style={{ gridColumn: 'span 2' }}>
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <span className="soft-icon soft-icon-muted" style={{ width: 36, height: 36 }}>
                <Users size={18} />
              </span>
              <div>
                <div className="soft-label">Tim Mekanik</div>
                <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{mechanics.length} personel</div>
              </div>
            </div>
            <Link to="/mitra/mechanics" className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '6px 12px' }}>
              Kelola Tim
            </Link>
          </div>
          {mechanics.length === 0 ? (
            <p className="soft-label text-center py-4">Belum ada mekanik terdaftar.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {mechanics.map((m: any) => (
                <div key={m.id} className="flex items-center gap-2 px-3 py-2"
                  style={{ background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)' }} />
                  <span style={{ fontWeight: 700, fontSize: '0.8rem' }}>{m.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recent Orders */}
      <section className="soft-card soft-card-pad">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="soft-section-title">Order Terbaru</h2>
            <p style={{ margin: 0, fontSize: '0.8rem' }}>5 order terakhir yang masuk ke bengkel.</p>
          </div>
          <Link to="/mitra/orders" className="btn btn-primary" style={{ fontSize: '0.75rem' }}>
            Lihat Semua <ArrowRight size={14} />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="text-center py-16">
            <Package size={40} color="var(--text-muted)" className="mx-auto mb-3" />
            <h3 style={{ color: 'var(--text-muted)' }}>Belum ada order</h3>
          </div>
        ) : (
          <div className="soft-list">
            {recentOrders.map(order => (
              <article key={order.id} className="soft-list-card">
                <div className="flex justify-between items-start gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div className="soft-icon soft-icon-muted" style={{ width: 38, height: 38, flexBasis: 38 }}>
                      <TrendingUp size={16} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{order.ticketId}</div>
                      <div className="soft-label" style={{ fontSize: '0.7rem' }}>
                        <Clock size={11} style={{ verticalAlign: -2, marginRight: 3 }} />
                        {new Date(order.createdAt).toLocaleString('id-ID', {
                          hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short',
                        })}
                      </div>
                    </div>
                  </div>
                  {getStatusBadge(order.status)}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10, marginBottom: 12 }}>
                  <div className="soft-info-box p-2">
                    <div className="soft-label mb-1" style={{ fontSize: '0.65rem' }}>Customer</div>
                    <div style={{ fontWeight: 800, fontSize: '0.8rem' }}>{order.customer?.name}</div>
                  </div>
                  <div className="soft-info-box p-2">
                    <div className="soft-label mb-1" style={{ fontSize: '0.65rem' }}>Kendaraan</div>
                    <div style={{ fontWeight: 800, fontSize: '0.8rem' }}>
                      {order.vehicle?.plateNumber || '-'}
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem' }}>
                      {order.vehicle?.brand} {order.vehicle?.model}
                    </div>
                  </div>
                  <div className="soft-info-box p-2">
                    <div className="soft-label mb-1" style={{ fontSize: '0.65rem' }}>Total</div>
                    <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>
                      Rp {order.totalPrice?.toLocaleString('id-ID') || '0'}
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center gap-3">
                  <div className="soft-label" style={{ fontSize: '0.7rem' }}>
                    {order.items?.length || 0} item layanan
                  </div>
                  <Link to={`/mitra/job/${order.id}`} className="btn btn-primary" style={{ fontSize: '0.7rem', padding: '6px 14px' }}>
                    Buka <ArrowRight size={12} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Waiting Receipt */}
      {waitingReceipt.length > 0 && (
        <section className="soft-card soft-card-pad">
          <div className="flex items-center gap-3 mb-4">
            <span className="soft-icon" style={{ background: 'var(--danger)', width: 38, height: 38, flexBasis: 38 }}>
              <Package size={16} />
            </span>
            <div>
              <h2 className="soft-section-title">Validasi Penerimaan Motor</h2>
              <p style={{ margin: 0 }}>{waitingReceipt.length} unit menunggu konfirmasi bengkel.</p>
            </div>
          </div>
          <div className="soft-list">
            {waitingReceipt.map(order => (
              <div key={order.id} className="soft-list-card flex justify-between items-center gap-4">
                <div>
                  <span className="badge badge-danger mb-2">Kurir sudah sampai</span>
                  <div style={{ fontWeight: 800 }}>{order.ticketId} - {order.vehicle?.plateNumber}</div>
                  <div className="soft-label">{order.customer?.name}</div>
                </div>
                <button className="btn btn-primary" onClick={() => handleConfirmReceipt(order.id)}>
                  Terima Unit
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default MitraDashboard;
