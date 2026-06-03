import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Wrench, MapPin, Car, Calendar, Store, Truck, Navigation,
  CheckCircle, XCircle, AlertCircle, Clock, Package,
  Camera, User, Phone, MessageCircle, ArrowLeft,
  Check, X, FileText, ImageIcon, ChevronRight, Info
} from 'lucide-react';

// ── TypeScript Interfaces ──

interface OrderStatusHistory {
  id: string;
  orderId: string;
  status: string;
  notes: string | null;
  createdAt: string;
}

interface MechanicJob {
  id: string;
  orderItemId: string;
  mechanicId: string;
  status: string;
  mechanic?: { name: string };
  startedAt?: string;
  completedAt?: string;
}

interface OrderItem {
  id: string;
  itemId: string;
  quantity: number;
  priceSnapshot: number;
  isApproved: boolean;
  item: {
    id: string;
    name: string;
    type: string;
    price: number;
  };
  jobs?: MechanicJob[];
}

interface OrderPhoto {
  id: string;
  orderId: string;
  type: string; // BEFORE | AFTER | ISSUE | PICKUP | DELIVERY
  photoUrl: string;
  notes: string | null;
  createdAt: string;
}

interface Approval {
  id: string;
  orderItemId: string;
  title: string;
  description: string | null;
  photoUrl: string | null;
  additionalPrice: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  customerNote: string | null;
  requestedAt: string;
  respondedAt: string | null;
  orderItem?: {
    id: string;
    item: { name: string };
  };
}

interface OrderDetail {
  id: string;
  ticketId: string;
  customerId: string;
  mitraId: string;
  driverId: string | null;
  vehicleId: string;
  serviceType: string;
  complaint: string;
  diagnosis: string | null;
  inspectionNotes: string | null;
  status: string;
  latitude: number | null;
  longitude: number | null;
  pickupAddress: string | null;
  serviceCost: number;
  deliveryFee: number;
  totalPrice: number;
  pickupSchedule: string | null;
  createdAt: string;
  updatedAt: string;
  mitra?: {
    id: string;
    name: string;
    address: string;
    phone: string;
  };
  driver?: {
    id: string;
    name: string;
    phone: string;
  };
  vehicle?: {
    id: string;
    plateNumber: string;
    brand: string;
    model: string | null;
  };
  items?: OrderItem[];
  statusHistory?: OrderStatusHistory[];
}

// ── Constants ──

const STATUS_FLOW = [
  'PENDING',
  'CONFIRMED',
  'DRIVER_ASSIGNED',
  'PICKUP_READY',
  'ARRIVED_AT_PICKUP',
  'IN_TRANSIT_TO_WORKSHOP',
  'AT_MITRA',
  'RECEIVED_AT_WORKSHOP',
  'RECEIVED_BY_MITRA',
  'INSPECTING',
  'WAITING_APPROVAL',
  'AWAITING_APPROVAL',
  'IN_PROGRESS',
  'COMPLETED',
  'READY_FOR_PICKUP',
  'DELIVERING',
  'IN_DELIVERY',
  'DELIVERED',
  'FINISHED',
  'CANCELLED',
];

const CUSTOMER_VISIBLE_STATUSES = [
  'PENDING', 'CONFIRMED', 'DRIVER_ASSIGNED',
  'ARRIVED_AT_PICKUP', 'IN_TRANSIT_TO_WORKSHOP',
  'RECEIVED_BY_MITRA', 'INSPECTING', 'AWAITING_APPROVAL',
  'IN_PROGRESS', 'COMPLETED', 'DELIVERING', 'DELIVERED', 'FINISHED',
  'CANCELLED'
];

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Menunggu Konfirmasi',
  CONFIRMED: 'Dikonfirmasi',
  DRIVER_ASSIGNED: 'Driver Ditugaskan',
  PICKUP_READY: 'Siap Dijemput',
  ARRIVED_AT_PICKUP: 'Driver Tiba di Lokasi',
  IN_TRANSIT_TO_WORKSHOP: 'Menuju Bengkel',
  AT_MITRA: 'Di Bengkel',
  RECEIVED_AT_WORKSHOP: 'Diterima Bengkel',
  RECEIVED_BY_MITRA: 'Diterima Bengkel',
  INSPECTING: 'Sedang Diinspeksi',
  WAITING_APPROVAL: 'Menunggu Persetujuan',
  AWAITING_APPROVAL: 'Menunggu Persetujuan',
  IN_PROGRESS: 'Sedang Dikerjakan',
  COMPLETED: 'Servis Selesai',
  READY_FOR_PICKUP: 'Siap Diambil',
  DELIVERING: 'Dalam Pengantaran',
  IN_DELIVERY: 'Dalam Pengantaran',
  DELIVERED: 'Telah Diantar',
  FINISHED: 'Selesai',
  CANCELLED: 'Dibatalkan',
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#f59e0b',
  CONFIRMED: '#3b82f6',
  DRIVER_ASSIGNED: '#8b5cf6',
  ARRIVED_AT_PICKUP: '#10b981',
  IN_TRANSIT_TO_WORKSHOP: '#06b6d4',
  RECEIVED_BY_MITRA: '#0ea5e9',
  INSPECTING: '#f97316',
  AWAITING_APPROVAL: '#ef4444',
  IN_PROGRESS: '#f97316',
  COMPLETED: '#10b981',
  DELIVERING: '#8b5cf6',
  DELIVERED: '#22c55e',
  FINISHED: '#16a34a',
  CANCELLED: '#6b7280',
};

const SERVICE_TYPE_DISPLAY: Record<string, string> = {
  DROP_OFF: 'Drop Off',
  PICKUP_DELIVERY: 'Antar Jemput',
  SCHEDULE: 'Jadwalkan',
  ON_SITE: 'Servis Panggilan',
};

const PHOTO_TYPE_LABELS: Record<string, string> = {
  BEFORE: 'Sebelum Servis',
  AFTER: 'Setelah Servis',
  ISSUE: 'Masalah Ditemukan',
  PICKUP: 'Penjemputan',
  DELIVERY: 'Pengantaran',
};

const ORDER_FINAL_STATUSES = ['FINISHED', 'DELIVERED', 'CANCELLED'];
const APPROVAL_STATUSES = ['WAITING_APPROVAL', 'AWAITING_APPROVAL'];

// ── Helpers ──

const getImageUrl = (url: string): string => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  const base = 'http://localhost:3000';
  return `${base}${url.startsWith('/') ? '' : '/'}${url}`;
};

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
  return `${diffDays} hari lalu`;
};

// ── Component ──

const OrderDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [photos, setPhotos] = useState<OrderPhoto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Approval response state
  const [activeApprovalId, setActiveApprovalId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isSubmittingApproval, setIsSubmittingApproval] = useState(false);
  const [approvalSuccess, setApprovalSuccess] = useState('');

  // Photo lightbox
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);

  const fetchOrder = async () => {
    try {
      const res = await axios.get(`/user/orders/${id}`);
      setOrder(res.data.data || res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Gagal memuat detail order');
    }
  };

  const fetchApprovals = async () => {
    try {
      const res = await axios.get(`/user/orders/${id}/approvals`);
      setApprovals(res.data.data || res.data || []);
    } catch {
      // approvals may not exist yet, ignore
    }
  };

  const fetchPhotos = async () => {
    try {
      const res = await axios.get(`/user/orders/${id}/photos`);
      setPhotos(res.data.data || res.data || []);
    } catch {
      // photos may not exist, ignore
    }
  };

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      await fetchOrder();
      await Promise.all([fetchApprovals(), fetchPhotos()]);
      setIsLoading(false);
    };
    load();
    const interval = setInterval(fetchOrder, 30000);
    return () => clearInterval(interval);
  }, [id]);

  const handleApprovalResponse = async (approvalId: string, approved: boolean) => {
    setIsSubmittingApproval(true);
    try {
      await axios.put(`/user/orders/${id}/approvals/${approvalId}/respond`, {
        approved,
        reason: !approved ? rejectionReason : undefined,
      });
      setApprovalSuccess(approved ? 'Item disetujui!' : 'Item ditolak.');
      setActiveApprovalId(null);
      setRejectionReason('');
      // Refresh data
      await Promise.all([fetchOrder(), fetchApprovals()]);
      setTimeout(() => setApprovalSuccess(''), 3000);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal merespon persetujuan');
    } finally {
      setIsSubmittingApproval(false);
    }
  };

  const hasApprovalStatus = order && APPROVAL_STATUSES.includes(order.status);
  const isFinal = order && ORDER_FINAL_STATUSES.includes(order.status);

  // Build status timeline from history
  const buildTimeline = (): { status: string; reached: boolean; timestamp: string | null }[] => {
    if (!order) return [];
    const statusHistoryMap = new Map<string, string>();
    (order.statusHistory || []).forEach(h => {
      statusHistoryMap.set(h.status, h.createdAt);
    });

    // Determine which statuses to show
    const visibleStatuses = CUSTOMER_VISIBLE_STATUSES;
    const currentIdx = visibleStatuses.indexOf(order.status);

    return visibleStatuses.map((s, idx) => {
      const isReached = idx <= currentIdx || (order.statusHistory || []).some(h => h.status === s);
      return {
        status: s,
        reached: isReached,
        timestamp: statusHistoryMap.get(s) || null,
      };
    });
  };

  const timeline = buildTimeline();

  // Group photos by type
  const groupedPhotos = photos.reduce((acc, photo) => {
    const type = photo.type || 'OTHER';
    if (!acc[type]) acc[type] = [];
    acc[type].push(photo);
    return acc;
  }, {} as Record<string, OrderPhoto[]>);

  // ── Render ──

  if (isLoading) {
    return (
      <div className="animate-fade-in flex justify-center items-center py-20">
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '32px', height: '32px',
            border: '3px solid #fed7aa',
            borderTopColor: '#ff6b2c',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }} />
          <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#64748b' }}>Memuat Detail Order...</div>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="animate-fade-in">
        <div style={{
          background: '#fff5f5', border: '1px solid #fecaca',
          borderRadius: '12px', padding: '32px', textAlign: 'center'
        }}>
          <AlertCircle size={40} color="#dc2626" style={{ marginBottom: '12px' }} />
          <p style={{ fontWeight: 800, color: '#dc2626', marginBottom: '16px' }}>
            {error || 'Order tidak ditemukan'}
          </p>
          <button className="btn btn-secondary" onClick={() => navigate('/customer/riwayat')}>
            Kembali ke Riwayat
          </button>
        </div>
      </div>
    );
  }

  const statusColor = STATUS_COLORS[order.status] || '#6b7280';
  const statusLabel = STATUS_LABELS[order.status] || order.status;

  return (
    <div className="animate-fade-in">
      {/* Back Button + Header */}
      <div style={{ marginBottom: '16px' }}>
        <button
          onClick={() => navigate('/customer/riwayat')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'transparent',
            border: 'none',
            color: '#64748b',
            fontWeight: 700,
            fontSize: '0.78rem',
            cursor: 'pointer',
            padding: '4px 0',
            marginBottom: '12px'
          }}
        >
          <ArrowLeft size={16} /> Kembali ke Riwayat
        </button>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#0f172a', margin: 0 }}>
              {order.ticketId}
            </h1>
            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: '4px 0 0' }}>
              {new Date(order.createdAt).toLocaleDateString('id-ID', {
                weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
              })}
            </p>
          </div>
          <span style={{
            padding: '6px 14px',
            borderRadius: '99px',
            fontSize: '0.72rem',
            fontWeight: 800,
            color: '#fff',
            background: statusColor,
            whiteSpace: 'nowrap',
          }}>
            {statusLabel}
          </span>
        </div>
      </div>

      {/* Approval Success Toast */}
      {approvalSuccess && (
        <div style={{
          background: '#f0fdf4', border: '1px solid #bbf7d0',
          borderRadius: '10px', padding: '12px 16px', marginBottom: '16px',
          display: 'flex', alignItems: 'center', gap: '8px',
          color: '#15803d', fontWeight: 700, fontSize: '0.82rem'
        }}>
          <CheckCircle size={18} /> {approvalSuccess}
        </div>
      )}

      {/* ── Action Buttons ── */}
      {hasApprovalStatus && (
        <div style={{ marginBottom: '16px' }}>
          <button
            className="btn btn-primary"
            style={{
              background: '#ef4444', borderColor: '#ef4444',
              fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px',
              padding: '10px 18px'
            }}
            onClick={() => {
              document.getElementById('approval-section')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <AlertCircle size={16} /> Review Persetujuan
          </button>
        </div>
      )}

      {isFinal && (
        <div style={{
          background: '#f0fdf4', border: '1px solid #bbf7d0',
          borderRadius: '12px', padding: '16px', marginBottom: '16px',
          display: 'flex', alignItems: 'center', gap: '12px',
          color: '#15803d', fontWeight: 700, fontSize: '0.84rem'
        }}>
          <CheckCircle size={24} />
          Order ini telah selesai. Tidak ada tindakan yang diperlukan.
        </div>
      )}

      {/* ── STATUS TIMELINE ── */}
      <section style={{
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '16px',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <h3 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#1e293b', marginTop: 0, marginBottom: '16px' }}>
          Status Progres
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
          {timeline.filter(t => t.reached).map((step, idx, arr) => {
            const isLast = idx === arr.length - 1;
            const isCurrent = step.status === order.status;
            const stepColor = STATUS_COLORS[step.status] || '#6b7280';
            const isCancelled = step.status === 'CANCELLED';
            const isReached = step.reached;

            return (
              <div key={step.status} style={{ display: 'flex', gap: '12px', minHeight: isLast ? 'auto' : '48px' }}>
                {/* Connector + Dot */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                  <div style={{
                    width: isCurrent ? '14px' : '10px',
                    height: isCurrent ? '14px' : '10px',
                    borderRadius: '50%',
                    background: isCancelled ? '#6b7280' : isReached ? stepColor : '#e2e8f0',
                    border: isCurrent ? `3px solid ${stepColor}` : 'none',
                    boxShadow: isCurrent ? `0 0 0 3px ${stepColor}22` : 'none',
                    transition: 'all 0.3s ease',
                  }} />
                  {!isLast && (
                    <div style={{
                      width: '2px',
                      flex: 1,
                      background: isReached && arr[idx + 1]?.reached ? stepColor : '#e2e8f0',
                    }} />
                  )}
                </div>

                {/* Content */}
                <div style={{
                  paddingBottom: isLast ? '0' : '16px',
                  flex: 1,
                }}>
                  <div style={{
                    fontWeight: isCurrent ? 800 : 700,
                    fontSize: isCurrent ? '0.84rem' : '0.78rem',
                    color: isReached ? '#1e293b' : '#94a3b8',
                  }}>
                    {STATUS_LABELS[step.status] || step.status}
                  </div>
                  {step.timestamp && (
                    <div style={{ fontSize: '0.68rem', color: '#94a3b8', marginTop: '2px' }}>
                      {new Date(step.timestamp).toLocaleDateString('id-ID', {
                        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── ORDER INFO CARD ── */}
      <section style={{
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: '16px',
        padding: '20px',
        marginBottom: '16px',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <h3 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#1e293b', marginTop: 0, marginBottom: '14px' }}>
          Informasi Order
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {/* Service Type */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ color: '#64748b', flexShrink: 0 }}><Truck size={16} /></div>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#94a3b8', width: '100px' }}>Tipe Layanan</div>
            <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#1e293b' }}>
              {SERVICE_TYPE_DISPLAY[order.serviceType] || order.serviceType}
            </div>
          </div>

          {/* Vehicle */}
          {order.vehicle && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ color: '#64748b', flexShrink: 0 }}><Car size={16} /></div>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#94a3b8', width: '100px' }}>Kendaraan</div>
              <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#1e293b' }}>
                {order.vehicle.plateNumber} — {order.vehicle.brand} {order.vehicle.model || ''}
              </div>
            </div>
          )}

          {/* Mitra */}
          {order.mitra && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ color: '#64748b', flexShrink: 0 }}><Store size={16} /></div>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#94a3b8', width: '100px' }}>Bengkel</div>
              <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#1e293b' }}>{order.mitra.name}</div>
            </div>
          )}

          {/* Pickup Address */}
          {order.serviceType === 'PICKUP_DELIVERY' && order.pickupAddress && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <div style={{ color: '#64748b', flexShrink: 0, marginTop: '2px' }}><MapPin size={16} /></div>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#94a3b8', width: '100px' }}>Alamat Jemput</div>
              <div style={{ fontWeight: 600, fontSize: '0.8rem', color: '#475569' }}>{order.pickupAddress}</div>
            </div>
          )}

          {/* Schedule */}
          {order.serviceType === 'SCHEDULE' && order.pickupSchedule && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ color: '#64748b', flexShrink: 0 }}><Calendar size={16} /></div>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#94a3b8', width: '100px' }}>Jadwal</div>
              <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#1e293b' }}>
                {new Date(order.pickupSchedule).toLocaleDateString('id-ID', {
                  weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
                })}
              </div>
            </div>
          )}

          {/* Complaint */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <div style={{ color: '#64748b', flexShrink: 0, marginTop: '2px' }}><FileText size={16} /></div>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#94a3b8', width: '100px' }}>Keluhan</div>
            <div style={{ fontWeight: 600, fontSize: '0.8rem', color: '#475569' }}>{order.complaint}</div>
          </div>

          {/* Diagnosis */}
          {order.diagnosis && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <div style={{ color: '#64748b', flexShrink: 0, marginTop: '2px' }}><Wrench size={16} /></div>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#94a3b8', width: '100px' }}>Diagnosis</div>
              <div style={{ fontWeight: 600, fontSize: '0.8rem', color: '#475569' }}>{order.diagnosis}</div>
            </div>
          )}

          {/* Total Price */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '10px',
            borderTop: '1px solid #f1f5f9', paddingTop: '10px', marginTop: '4px'
          }}>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#94a3b8', width: '100px' }}>Total</div>
            <div style={{ fontWeight: 900, fontSize: '1rem', color: '#ff6b2c' }}>
              Rp {order.totalPrice.toLocaleString('id-ID')}
            </div>
          </div>
        </div>
      </section>

      {/* ── DRIVER INFO ── */}
      {order.driver && (
        <section style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: '16px',
          padding: '20px',
          marginBottom: '16px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#1e293b', marginTop: 0, marginBottom: '12px' }}>
            Info Mekanik / Driver
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{
              width: '48px', height: '48px', borderRadius: '50%',
              background: '#e2e8f0', display: 'flex', alignItems: 'center',
              justifyContent: 'center', flexShrink: 0
            }}>
              <User size={24} color="#64748b" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: '0.88rem', color: '#1e293b' }}>{order.driver.name}</div>
              {order.driver.phone && (
                <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{order.driver.phone}</div>
              )}
            </div>
            {order.driver.phone && (
              <a
                href={`https://wa.me/${order.driver.phone.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  padding: '8px 14px', borderRadius: '8px',
                  background: '#25d366', color: '#fff',
                  textDecoration: 'none', fontWeight: 700, fontSize: '0.76rem',
                  whiteSpace: 'nowrap'
                }}
              >
                <MessageCircle size={16} /> WhatsApp
              </a>
            )}
          </div>
        </section>
      )}

      {/* ── SERVICES LIST ── */}
      {order.items && order.items.length > 0 && (
        <section style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: '16px',
          padding: '20px',
          marginBottom: '16px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#1e293b', marginTop: 0, marginBottom: '14px' }}>
            Layanan ({order.items.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {order.items.map(item => {
              const jobStatus = item.jobs && item.jobs.length > 0
                ? item.jobs[0].status
                : (order.status === 'COMPLETED' || order.status === 'FINISHED' ? 'DONE' : 'TODO');
              const jobColor = jobStatus === 'DONE' ? '#10b981' : jobStatus === 'IN_PROGRESS' ? '#f97316' : '#94a3b8';
              const jobLabel = jobStatus === 'DONE' ? 'Selesai' : jobStatus === 'IN_PROGRESS' ? 'Dikerjakan' : 'Menunggu';

              return (
                <div key={item.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '10px 14px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  background: '#f8fafc'
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#1e293b' }}>
                      {item.item?.name || 'Item Servis'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                      <span style={{
                        fontSize: '0.62rem', fontWeight: 700, padding: '1px 6px',
                        borderRadius: '4px', background: '#f1f5f9', color: '#64748b'
                      }}>
                        {item.item?.type || 'SERVICE'}
                      </span>
                      {item.quantity > 1 && (
                        <span style={{ fontSize: '0.66rem', color: '#94a3b8' }}>x{item.quantity}</span>
                      )}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', marginLeft: '12px' }}>
                    <div style={{ fontWeight: 800, fontSize: '0.82rem', color: '#ff6b2c' }}>
                      Rp {item.priceSnapshot.toLocaleString('id-ID')}
                    </div>
                    <span style={{
                      fontSize: '0.62rem', fontWeight: 700, color: jobColor,
                    }}>
                      {jobLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── APPROVAL SECTION ── */}
      {hasApprovalStatus && (
        <section id="approval-section" style={{
          background: '#fff',
          border: approvals.length > 0 ? '2px solid #fca5a5' : '1px solid #e2e8f0',
          borderRadius: '16px',
          padding: '20px',
          marginBottom: '16px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h3 style={{
            fontSize: '0.9rem', fontWeight: 800, color: '#dc2626',
            marginTop: 0, marginBottom: '4px',
            display: 'flex', alignItems: 'center', gap: '8px'
          }}>
            <AlertCircle size={18} /> Persetujuan Tambahan
          </h3>
          <p style={{ fontSize: '0.74rem', color: '#64748b', margin: '0 0 14px' }}>
            Bengkel mengajukan perbaikan/biaya tambahan. Silakan review dan setujui atau tolak.
          </p>

          {approvals.length === 0 ? (
            <div style={{
              background: '#f8fafc', border: '1px solid #e2e8f0',
              borderRadius: '10px', padding: '16px', textAlign: 'center',
              color: '#64748b', fontSize: '0.8rem', fontWeight: 600
            }}>
              Tidak ada pengajuan persetujuan saat ini.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {approvals.map(approval => {
                const isPending = approval.status === 'PENDING';
                const isActive = activeApprovalId === approval.id && isPending;

                return (
                  <div key={approval.id} style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    overflow: 'hidden',
                  }}>
                    {/* Approval Header */}
                    <div style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                      padding: '12px 14px',
                      background: approval.status === 'APPROVED' ? '#f0fdf4'
                        : approval.status === 'REJECTED' ? '#fff5f5'
                          : '#fffbeb',
                    }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 800, fontSize: '0.84rem', color: '#1e293b' }}>
                          {approval.title}
                        </div>
                        {approval.description && (
                          <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '4px' }}>
                            {approval.description}
                          </div>
                        )}
                        <div style={{
                          display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px',
                          flexWrap: 'wrap'
                        }}>
                          <span style={{
                            fontWeight: 900, fontSize: '0.84rem', color: '#ff6b2c'
                          }}>
                            +Rp {approval.additionalPrice.toLocaleString('id-ID')}
                          </span>
                          <span style={{
                            fontSize: '0.64rem', fontWeight: 700, padding: '2px 8px',
                            borderRadius: '6px',
                            background: approval.status === 'APPROVED' ? '#bbf7d0'
                              : approval.status === 'REJECTED' ? '#fecaca'
                                : '#fef3c7',
                            color: approval.status === 'APPROVED' ? '#15803d'
                              : approval.status === 'REJECTED' ? '#dc2626'
                                : '#b45309',
                          }}>
                            {approval.status === 'APPROVED' ? 'DISETUJUI'
                              : approval.status === 'REJECTED' ? 'DITOLAK'
                                : 'MENUNGGU'}
                          </span>
                        </div>
                        {approval.customerNote && (
                          <div style={{
                            fontSize: '0.7rem', color: '#dc2626', marginTop: '6px',
                            fontStyle: 'italic', background: '#fff5f5',
                            padding: '6px 8px', borderRadius: '6px'
                          }}>
                            Alasan: {approval.customerNote}
                          </div>
                        )}
                      </div>

                      {approval.photoUrl && (
                        <img
                          src={getImageUrl(approval.photoUrl)}
                          alt="Approval photo"
                          style={{
                            width: '64px', height: '64px', objectFit: 'cover',
                            borderRadius: '8px', cursor: 'pointer', flexShrink: 0
                          }}
                          onClick={() => setLightboxPhoto(getImageUrl(approval.photoUrl!))}
                        />
                      )}
                    </div>

                    {/* Action Buttons (only for PENDING) */}
                    {isPending && !isActive && (
                      <div style={{
                        padding: '10px 14px', borderTop: '1px solid #f1f5f9',
                        display: 'flex', gap: '8px'
                      }}>
                        <button
                          className="btn btn-primary"
                          style={{
                            flex: 1, background: '#10b981', borderColor: '#10b981',
                            fontWeight: 800, fontSize: '0.76rem',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
                            padding: '8px 12px'
                          }}
                          onClick={() => handleApprovalResponse(approval.id, true)}
                          disabled={isSubmittingApproval}
                        >
                          <Check size={14} /> Setujui
                        </button>
                        <button
                          className="btn btn-secondary"
                          style={{
                            flex: 1, fontWeight: 800, fontSize: '0.76rem',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
                            padding: '8px 12px'
                          }}
                          onClick={() => {
                            setActiveApprovalId(approval.id);
                            setRejectionReason('');
                          }}
                        >
                          <X size={14} /> Tolak
                        </button>
                      </div>
                    )}

                    {/* Rejection Reason Form */}
                    {isActive && (
                      <div style={{ padding: '12px 14px', borderTop: '1px solid #f1f5f9' }}>
                        <textarea
                          className="input-field"
                          placeholder="Tulis alasan penolakan..."
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          style={{ minHeight: '60px', fontSize: '0.8rem', marginBottom: '8px' }}
                          autoFocus
                        />
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            className="btn btn-primary"
                            style={{
                              flex: 1, background: '#dc2626', borderColor: '#dc2626',
                              fontWeight: 800, fontSize: '0.74rem',
                              padding: '8px 12px'
                            }}
                            onClick={() => handleApprovalResponse(approval.id, false)}
                            disabled={isSubmittingApproval}
                          >
                            {isSubmittingApproval ? '...' : 'Konfirmasi Tolak'}
                          </button>
                          <button
                            className="btn btn-secondary"
                            style={{ fontWeight: 800, fontSize: '0.74rem', padding: '8px 12px' }}
                            onClick={() => {
                              setActiveApprovalId(null);
                              setRejectionReason('');
                            }}
                          >
                            Batal
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ── PHOTOS GALLERY ── */}
      {photos.length > 0 && (
        <section style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: '16px',
          padding: '20px',
          marginBottom: '16px',
          boxShadow: 'var(--shadow-sm)'
        }}>
          <h3 style={{
            fontSize: '0.9rem', fontWeight: 800, color: '#1e293b',
            marginTop: 0, marginBottom: '14px',
            display: 'flex', alignItems: 'center', gap: '8px'
          }}>
            <Camera size={18} /> Dokumentasi Foto
          </h3>

          {Object.entries(groupedPhotos).map(([type, typePhotos]) => (
            <div key={type} style={{ marginBottom: '16px' }}>
              <h4 style={{
                fontSize: '0.76rem', fontWeight: 700, color: '#64748b',
                marginBottom: '8px', textTransform: 'uppercase'
              }}>
                {PHOTO_TYPE_LABELS[type] || type}
              </h4>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                gap: '8px'
              }}>
                {typePhotos.map(photo => (
                  <div
                    key={photo.id}
                    onClick={() => setLightboxPhoto(getImageUrl(photo.photoUrl))}
                    style={{
                      borderRadius: '10px',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      aspectRatio: '1',
                      background: '#f1f5f9',
                      position: 'relative',
                    }}
                  >
                    <img
                      src={getImageUrl(photo.photoUrl)}
                      alt={photo.notes || 'Foto order'}
                      style={{
                        width: '100%', height: '100%', objectFit: 'cover',
                      }}
                      loading="lazy"
                    />
                    {photo.notes && (
                      <div style={{
                        position: 'absolute', bottom: 0, left: 0, right: 0,
                        background: 'rgba(0,0,0,0.6)', color: '#fff',
                        fontSize: '0.6rem', fontWeight: 600,
                        padding: '4px 6px',
                      }}>
                        {photo.notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* ── LIGHTBOX ── */}
      {lightboxPhoto && (
        <div
          style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 9999, padding: '20px', cursor: 'pointer'
          }}
          onClick={() => setLightboxPhoto(null)}
        >
          <button
            onClick={() => setLightboxPhoto(null)}
            style={{
              position: 'absolute', top: '20px', right: '20px',
              background: 'rgba(255,255,255,0.1)', border: 'none',
              color: '#fff', width: '40px', height: '40px',
              borderRadius: '50%', display: 'flex', alignItems: 'center',
              justifyContent: 'center', cursor: 'pointer', fontSize: '1.2rem'
            }}
          >
            ✕
          </button>
          <img
            src={lightboxPhoto}
            alt="Preview"
            style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain', borderRadius: '8px' }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default OrderDetail;
