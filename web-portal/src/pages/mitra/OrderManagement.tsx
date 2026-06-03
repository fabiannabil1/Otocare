import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  MapPin,
  Navigation,
  Package,
  Search,
  Truck,
  Wrench,
  X,
} from 'lucide-react';

// ── TypeScript Interfaces ──

interface OrderItem {
  id: string;
  isApproved: boolean;
  priceSnapshot: number;
  quantity: number;
  item: { id: string; name: string; type: string };
}

interface Order {
  id: string;
  ticketId: string;
  serviceType: 'DROP_OFF' | 'PICKUP_DELIVERY' | 'SCHEDULE' | 'ON_SITE';
  status: string;
  totalPrice: number;
  pickupAddress?: string;
  pickupSchedule?: string;
  complaint?: string;
  createdAt: string;
  customer: { name: string; phone: string };
  vehicle?: { plateNumber: string; brand: string; model?: string } | null;
  items: OrderItem[];
  driver?: { name: string; phone: string } | null;
}

interface DriverAssignment {
  orderId: string;
  driverId: string;
}

// ── Constants ──

const PENDING_STATUSES = ['PENDING'];
const ACTIVE_STATUSES = [
  'CONFIRMED', 'DRIVER_ASSIGNED', 'ARRIVED_AT_PICKUP',
  'IN_TRANSIT_TO_WORKSHOP', 'AT_MITRA', 'RECEIVED_AT_WORKSHOP',
  'RECEIVED_BY_MITRA', 'INSPECTING', 'WAITING_APPROVAL',
  'AWAITING_APPROVAL', 'IN_PROGRESS', 'COMPLETED', 'READY_FOR_PICKUP',
  'IN_DELIVERY', 'DELIVERING',
];
const COMPLETED_STATUSES = ['DELIVERED', 'FINISHED'];

type TabKey = 'PENDING' | 'ACTIVE' | 'COMPLETED';

// ── Helpers ──

const getServiceTypeBadge = (type: string) => {
  switch (type) {
    case 'PICKUP_DELIVERY': return { label: 'Antar Jemput', className: 'badge badge-progress' };
    case 'DROP_OFF': return { label: 'Drop Off', className: 'badge badge-success' };
    case 'SCHEDULE': return { label: 'Schedule', className: 'badge badge-warning' };
    default: return { label: type, className: 'badge' };
  }
};

const getStatusChip = (status: string) => {
  switch (status) {
    case 'PENDING': return { label: 'Menunggu Konfirmasi', className: 'badge badge-warning' };
    case 'CONFIRMED': return { label: 'Dikonfirmasi', className: 'badge badge-progress' };
    case 'DRIVER_ASSIGNED': return { label: 'Driver Ditugaskan', className: 'badge badge-progress' };
    case 'ARRIVED_AT_PICKUP': return { label: 'Driver di Lokasi', className: 'badge badge-progress' };
    case 'IN_TRANSIT_TO_WORKSHOP': return { label: 'Menuju Bengkel', className: 'badge badge-progress' };
    case 'AT_MITRA': return { label: 'Tiba di Bengkel', className: 'badge badge-warning' };
    case 'RECEIVED_AT_WORKSHOP': return { label: 'Diterima Bengkel', className: 'badge badge-success' };
    case 'RECEIVED_BY_MITRA': return { label: 'Diterima Bengkel', className: 'badge badge-success' };
    case 'INSPECTING': return { label: 'Sedang Inspeksi', className: 'badge badge-progress' };
    case 'WAITING_APPROVAL': return { label: 'Menunggu Approval', className: 'badge badge-danger' };
    case 'AWAITING_APPROVAL': return { label: 'Menunggu Approval', className: 'badge badge-danger' };
    case 'IN_PROGRESS': return { label: 'Dalam Pengerjaan', className: 'badge badge-progress' };
    case 'COMPLETED': return { label: 'Selesai Servis', className: 'badge badge-success' };
    case 'READY_FOR_PICKUP': return { label: 'Siap Diambil', className: 'badge badge-success' };
    case 'IN_DELIVERY': return { label: 'Sedang Diantar', className: 'badge badge-progress' };
    case 'DELIVERING': return { label: 'Sedang Diantar', className: 'badge badge-progress' };
    case 'DELIVERED': return { label: 'Terkirim', className: 'badge badge-success' };
    case 'FINISHED': return { label: 'Selesai', className: 'badge badge-success' };
    default: return { label: status.replace(/_/g, ' '), className: 'badge' };
  }
};

// ── Component ──

const OrderManagement = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>([]);
  const [mechanics, setMechanics] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<TabKey>('PENDING');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Driver assignment modal
  const [driverModal, setDriverModal] = useState<{ orderId: string; ticketId: string } | null>(null);
  const [selectedDriverId, setSelectedDriverId] = useState('');

  const fetchOrders = async () => {
    try {
      const res = await axios.get('/mitra/jobs');
      setOrders(res.data.data || []);
    } catch (err: any) {
      setError('Gagal memuat data order.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMechanics = async () => {
    try {
      const res = await axios.get('/mitra/mechanics');
      setMechanics(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch mechanics:', err);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchMechanics();
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, []);

  // ── Filtering ──

  const getFilteredOrders = () => {
    let filtered = orders;
    if (activeTab === 'PENDING') {
      filtered = orders.filter(o => PENDING_STATUSES.includes(o.status));
    } else if (activeTab === 'ACTIVE') {
      filtered = orders.filter(o => ACTIVE_STATUSES.includes(o.status));
    } else if (activeTab === 'COMPLETED') {
      filtered = orders.filter(o => COMPLETED_STATUSES.includes(o.status));
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(o =>
        o.ticketId.toLowerCase().includes(term) ||
        o.customer?.name?.toLowerCase().includes(term) ||
        o.vehicle?.plateNumber?.toLowerCase().includes(term)
      );
    }

    return filtered;
  };

  const tabCounts = {
    PENDING: orders.filter(o => PENDING_STATUSES.includes(o.status)).length,
    ACTIVE: orders.filter(o => ACTIVE_STATUSES.includes(o.status)).length,
    COMPLETED: orders.filter(o => COMPLETED_STATUSES.includes(o.status)).length,
  };

  // ── Expand/Collapse ──

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  // ── Quick Actions ──

  const handleConfirmOrder = async (orderId: string) => {
    if (!window.confirm('Konfirmasi order ini? Motor akan masuk antrean bengkel.')) return;
    setActionLoading(orderId);
    try {
      await axios.put(`/mitra/orders/${orderId}/confirm`);
      await fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal mengkonfirmasi order.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleStartInspection = async (orderId: string) => {
    if (!window.confirm('Mulai inspeksi motor ini?')) return;
    setActionLoading(orderId);
    try {
      await axios.put(`/mitra/orders/${orderId}/inspect`);
      await fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal memulai inspeksi.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCompleteService = async (orderId: string) => {
    if (!window.confirm('Tandai servis selesai? Pastikan semua job selesai dan foto AFTER sudah diupload.')) return;
    setActionLoading(orderId);
    try {
      await axios.put(`/mitra/orders/${orderId}/complete`);
      await fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menyelesaikan servis.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleFinishDropOff = async (orderId: string) => {
    if (!window.confirm('Selesaikan order ini? Motor akan ditandai sudah diambil oleh customer.')) return;
    setActionLoading(orderId);
    try {
      // Use mark complete to move to FINISHED
      await axios.put(`/mitra/orders/${orderId}/complete`);
      await fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menyelesaikan order.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleAssignDriver = async () => {
    if (!driverModal || !selectedDriverId) return;
    setActionLoading(driverModal.orderId);
    try {
      await axios.put(`/mitra/orders/${driverModal.orderId}/assign-driver`, { driverId: selectedDriverId });
      setDriverModal(null);
      setSelectedDriverId('');
      await fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menugaskan driver.');
      setActionLoading(null);
    }
  };

  const openDriverModal = (order: Order) => {
    setDriverModal({ orderId: order.id, ticketId: order.ticketId });
    setSelectedDriverId('');
  };

  // ── Render Actions per Status ──

  const renderQuickActions = (order: Order) => {
    const status = order.status;
    const isLoadingThis = actionLoading === order.id;

    if (isLoadingThis) {
      return (
        <div className="flex items-center gap-2" style={{ padding: '8px 0' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>
            MEMPROSES...
          </div>
        </div>
      );
    }

    // PENDING: confirm
    if (status === 'PENDING') {
      return (
        <button className="btn btn-primary" onClick={() => handleConfirmOrder(order.id)}>
          <CheckCircle size={14} /> Konfirmasi Order
        </button>
      );
    }

    // RECEIVED_AT_WORKSHOP or RECEIVED_BY_MITRA: start inspection
    if (status === 'RECEIVED_AT_WORKSHOP' || status === 'RECEIVED_BY_MITRA') {
      return (
        <button className="btn btn-primary" onClick={() => handleStartInspection(order.id)}>
          <Wrench size={14} /> Mulai Inspeksi
        </button>
      );
    }

    // INSPECTING: create approval + complete inspection flow
    if (status === 'INSPECTING') {
      return (
        <div className="flex flex-wrap gap-2">
          <Link to={`/mitra/job/${order.id}`} className="btn btn-primary">
            <Eye size={14} /> Inspeksi & Approval
          </Link>
        </div>
      );
    }

    // WAITING_APPROVAL or AWAITING_APPROVAL
    if (status === 'WAITING_APPROVAL' || status === 'AWAITING_APPROVAL') {
      return (
        <Link to={`/mitra/job/${order.id}`} className="btn btn-primary">
          <AlertCircle size={14} /> Lihat Status Approval
        </Link>
      );
    }

    // IN_PROGRESS: assign jobs, upload AFTER photos
    if (status === 'IN_PROGRESS') {
      return (
        <div className="flex flex-wrap gap-2">
          <Link to={`/mitra/job/${order.id}`} className="btn btn-primary">
            <Wrench size={14} /> Assign Jobs & Upload
          </Link>
        </div>
      );
    }

    // COMPLETED or READY_FOR_PICKUP: assign driver or finish
    if (status === 'COMPLETED' || status === 'READY_FOR_PICKUP') {
      if (order.serviceType === 'PICKUP_DELIVERY') {
        return (
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={() => openDriverModal(order)}>
              <Truck size={14} /> Assign Driver
            </button>
          </div>
        );
      }
      // DROP_OFF: finish
      return (
        <div className="flex flex-wrap gap-2">
          <Link to={`/mitra/job/${order.id}`} className="btn btn-secondary">
            <Eye size={14} /> Detail
          </Link>
          <button className="btn btn-primary" onClick={() => handleFinishDropOff(order.id)}>
            <CheckCircle size={14} /> Selesai
          </button>
        </div>
      );
    }

    // Default: navigate to detail
    return (
      <Link to={`/mitra/job/${order.id}`} className="btn btn-secondary">
        <Eye size={14} /> Lihat Detail
      </Link>
    );
  };

  // ── Render Order Card ──

  const renderOrderCard = (order: Order) => {
    const isExpanded = expandedIds.has(order.id);
    const serviceBadge = getServiceTypeBadge(order.serviceType);
    const statusChip = getStatusChip(order.status);

    return (
      <article key={order.id} className="soft-list-card" style={{ cursor: 'default' }}>
        {/* Top Row */}
        <div className="flex justify-between items-start gap-3 mb-2">
          <div className="flex items-center gap-3">
            <span className="badge" style={{ background: '#000', color: '#fff', padding: '4px 10px', fontSize: '0.7rem' }}>
              {order.ticketId}
            </span>
            <span className={serviceBadge.className} style={{ fontSize: '0.65rem' }}>
              {serviceBadge.label}
            </span>
          </div>
          <span className={statusChip.className} style={{ fontSize: '0.65rem' }}>
            {statusChip.label}
          </span>
        </div>

        {/* Info Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10, marginBottom: 12 }}>
          <div className="soft-info-box p-3">
            <div className="soft-label mb-1" style={{ fontSize: '0.65rem' }}>Customer</div>
            <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>{order.customer?.name || '-'}</div>
            <div style={{ color: 'var(--brand-primary)', fontWeight: 700, fontSize: '0.75rem' }}>{order.customer?.phone || '-'}</div>
          </div>
          <div className="soft-info-box p-3">
            <div className="soft-label mb-1" style={{ fontSize: '0.65rem' }}>Kendaraan</div>
            <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>
              {order.vehicle?.brand || '-'} {order.vehicle?.model || ''}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontWeight: 700, fontSize: '0.75rem' }}>
              {order.vehicle?.plateNumber || '-'}
            </div>
          </div>
          <div className="soft-info-box p-3">
            <div className="soft-label mb-1" style={{ fontSize: '0.65rem' }}>
              {order.serviceType === 'PICKUP_DELIVERY' ? 'Alamat Pickup' : order.serviceType === 'SCHEDULE' ? 'Jadwal' : 'Total'}
            </div>
            {order.serviceType === 'PICKUP_DELIVERY' && (
              <div className="flex items-start gap-1" style={{ fontWeight: 700, fontSize: '0.78rem' }}>
                <MapPin size={12} className="mt-1" style={{ flexShrink: 0, color: 'var(--danger)' }} />
                <span style={{ lineHeight: 1.3 }}>{order.pickupAddress || '-'}</span>
              </div>
            )}
            {order.serviceType === 'SCHEDULE' && (
              <div className="flex items-center gap-1" style={{ fontWeight: 700, fontSize: '0.8rem' }}>
                <Calendar size={12} />
                <span>{order.pickupSchedule ? new Date(order.pickupSchedule).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-'}</span>
              </div>
            )}
            {order.serviceType === 'DROP_OFF' && (
              <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)' }}>
                Rp {order.totalPrice?.toLocaleString('id-ID') || '0'}
              </div>
            )}
          </div>
          <div className="soft-info-box p-3">
            <div className="soft-label mb-1" style={{ fontSize: '0.65rem' }}>Total Harga</div>
            <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-primary)' }}>
              Rp {order.totalPrice?.toLocaleString('id-ID') || '0'}
            </div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 2 }}>
              {order.items?.length || 0} item
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex justify-between items-center gap-3" style={{ borderTop: '1px solid var(--border-color)', paddingTop: 12 }}>
          {renderQuickActions(order)}
          <button
            onClick={() => toggleExpand(order.id)}
            className="btn btn-secondary"
            style={{ padding: '6px 10px', minHeight: 32, fontSize: '0.7rem' }}
          >
            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {isExpanded ? 'Sembunyikan' : 'Detail'}
          </button>
        </div>

        {/* Expanded Detail */}
        {isExpanded && (
          <div style={{ marginTop: 16, borderTop: '1px solid var(--border-color)', paddingTop: 14 }}>
            <div style={{ fontWeight: 800, fontSize: '0.75rem', marginBottom: 8, color: 'var(--text-muted)' }}>
              ITEM LAYANAN ({order.items?.length || 0})
            </div>
            <div className="flex flex-col gap-2">
              {order.items?.map(item => (
                <div key={item.id} className="flex justify-between items-center p-3" style={{ background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)', borderLeft: `4px solid ${item.isApproved ? 'var(--success)' : 'var(--danger)'}` }}>
                  <div>
                    <span style={{ fontWeight: 800, fontSize: '0.8rem' }}>{item.item?.name}</span>
                    <span className="badge ml-2" style={{ fontSize: '0.6rem', background: '#eee' }}>{item.item?.type}</span>
                  </div>
                  <div style={{ fontSize: '0.65rem', fontWeight: 700, color: item.isApproved ? 'var(--success)' : 'var(--danger)' }}>
                    {item.isApproved ? 'DISETUJUI' : 'PENDING'}
                  </div>
                </div>
              ))}
            </div>

            {order.complaint && (
              <div className="mt-3 p-3" style={{ background: '#fff7ed', borderRadius: 'var(--radius-sm)', border: '1px solid #fed7aa' }}>
                <div className="soft-label mb-1" style={{ fontSize: '0.65rem' }}>Keluhan Customer</div>
                <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{order.complaint}</div>
              </div>
            )}

            <div className="flex gap-2 mt-4">
              <Link to={`/mitra/job/${order.id}`} className="btn btn-primary" style={{ fontSize: '0.75rem' }}>
                <ArrowRight size={14} /> Buka Halaman Lengkap
              </Link>
            </div>
          </div>
        )}
      </article>
    );
  };

  // ── Main Render ──

  const filteredOrders = getFilteredOrders();

  if (isLoading) {
    return (
      <div className="soft-card soft-card-pad text-center" style={{ fontWeight: 800 }}>
        Memuat data order...
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* Header */}
      <section className="dashboard-hero">
        <div>
          <div className="dashboard-eyebrow">Manajemen Order</div>
          <h1 className="dashboard-title">Order Management</h1>
          <p className="dashboard-subtitle">
            Kelola semua order masuk, inspeksi, pengerjaan, dan pengantaran motor pelanggan.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              className="input-field"
              placeholder="Cari ticket / customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: 36, width: 240, height: 40, fontSize: '0.8rem' }}
            />
          </div>
        </div>
      </section>

      {/* Stats Mini */}
      <div className="dashboard-grid">
        <div className="soft-stat-card" onClick={() => setActiveTab('PENDING')} style={{ cursor: 'pointer', borderLeft: '4px solid var(--warning)' }}>
          <span className="soft-icon" style={{ background: 'var(--warning)' }}>
            <Clock size={22} />
          </span>
          <div>
            <div className="soft-label">Pending</div>
            <div className="soft-value">{tabCounts.PENDING}</div>
          </div>
        </div>
        <div className="soft-stat-card" onClick={() => setActiveTab('ACTIVE')} style={{ cursor: 'pointer', borderLeft: '4px solid var(--info)' }}>
          <span className="soft-icon" style={{ background: 'var(--info)' }}>
            <Wrench size={22} />
          </span>
          <div>
            <div className="soft-label">Aktif</div>
            <div className="soft-value">{tabCounts.ACTIVE}</div>
          </div>
        </div>
        <div className="soft-stat-card" onClick={() => setActiveTab('COMPLETED')} style={{ cursor: 'pointer', borderLeft: '4px solid var(--success)' }}>
          <span className="soft-icon" style={{ background: 'var(--success)' }}>
            <CheckCircle size={22} />
          </span>
          <div>
            <div className="soft-label">Selesai</div>
            <div className="soft-value">{tabCounts.COMPLETED}</div>
          </div>
        </div>
        <div className="soft-stat-card" style={{ borderLeft: '4px solid var(--brand-primary)' }}>
          <span className="soft-icon">
            <Package size={22} />
          </span>
          <div>
            <div className="soft-label">Total Order</div>
            <div className="soft-value">{orders.length}</div>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="soft-alert">
          <AlertCircle size={20} />
          <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '3px solid #000', marginBottom: 0 }}>
        {([
          { key: 'PENDING', label: 'PENDING' },
          { key: 'ACTIVE', label: 'AKTIF' },
          { key: 'COMPLETED', label: 'SELESAI' },
        ] as { key: TabKey; label: string }[]).map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              flex: 1,
              minHeight: 48,
              padding: '12px 16px',
              fontWeight: 800,
              fontSize: '0.85rem',
              border: 'none',
              borderBottom: activeTab === tab.key ? '3px solid var(--brand-primary)' : '3px solid transparent',
              background: activeTab === tab.key ? 'var(--brand-glow)' : 'transparent',
              color: activeTab === tab.key ? 'var(--brand-primary)' : 'var(--text-muted)',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {tab.label}
            <span style={{
              marginLeft: 8,
              padding: '2px 8px',
              borderRadius: 999,
              background: activeTab === tab.key ? 'var(--brand-primary)' : 'var(--border-color)',
              color: activeTab === tab.key ? '#fff' : 'var(--text-muted)',
              fontSize: '0.7rem',
            }}>
              {tabCounts[tab.key]}
            </span>
          </button>
        ))}
      </div>

      {/* Orders List */}
      <section>
        {filteredOrders.length === 0 ? (
          <div className="soft-card soft-card-pad text-center py-20">
            {activeTab === 'PENDING' ? (
              <Clock size={48} color="var(--text-muted)" className="mx-auto mb-4" />
            ) : activeTab === 'ACTIVE' ? (
              <Wrench size={48} color="var(--text-muted)" className="mx-auto mb-4" />
            ) : (
              <CheckCircle size={48} color="var(--text-muted)" className="mx-auto mb-4" />
            )}
            <h3 style={{ color: 'var(--text-muted)' }}>
              {activeTab === 'PENDING' ? 'Tidak ada order pending' : activeTab === 'ACTIVE' ? 'Tidak ada order aktif' : 'Tidak ada order selesai'}
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {searchTerm ? 'Coba ubah kata kunci pencarian.' : ''}
            </p>
          </div>
        ) : (
          <div className="soft-list">
            {filteredOrders.map(order => renderOrderCard(order))}
          </div>
        )}
      </section>

      {/* Driver Assignment Modal */}
      {driverModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1100, padding: '20px',
        }}>
          <div className="card" style={{ maxWidth: '460px', width: '100%', position: 'relative', border: '3px solid #000' }}>
            <button
              style={{ position: 'absolute', top: 14, right: 14, background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => { setDriverModal(null); setSelectedDriverId(''); }}
            >
              <X size={24} />
            </button>
            <h2 style={{ fontSize: '1.15rem', borderBottom: '3px solid #000', paddingBottom: 10, marginBottom: 20 }}>
              ASSIGN DRIVER — {driverModal.ticketId}
            </h2>

            <div className="flex flex-col gap-4">
              <div className="input-group">
                <label>PILIH DRIVER</label>
                <select
                  className="input-field"
                  value={selectedDriverId}
                  onChange={(e) => setSelectedDriverId(e.target.value)}
                  style={{ fontWeight: 700, height: 48 }}
                >
                  <option value="">-- PILIH DRIVER --</option>
                  {mechanics.map(m => (
                    <option key={m.id} value={m.id}>{m.name.toUpperCase()} ({m.phone})</option>
                  ))}
                </select>
              </div>
              <button
                className="btn btn-primary btn-full"
                onClick={handleAssignDriver}
                disabled={!selectedDriverId || actionLoading === driverModal.orderId}
                style={{ padding: '14px' }}
              >
                <Truck size={16} />
                {actionLoading === driverModal.orderId ? 'MENUGASKAN...' : 'KONFIRMASI PENUGASAN DRIVER'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderManagement;
