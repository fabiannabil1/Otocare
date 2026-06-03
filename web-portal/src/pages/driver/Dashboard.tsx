import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import {
  MapPin, Phone, Navigation, CheckCircle, AlertCircle,
  Clock, Truck, Upload, RefreshCw, Circle, History,
  User, Bike, Wrench, Home
} from 'lucide-react';

// ─────────────────── Types ───────────────────
interface OrderPhoto { id: string; type: string; photoUrl: string; }
interface OrderItem { id: string; item: { id: string; name: string; price: number }; }
interface Vehicle { id: string; plateNumber: string; brand: string; model: string; year: number; color: string; }
interface CustomerData { id: string; name: string; phone: string; }
interface MitraData { id: string; name: string; address: string; imageUrl?: string; }

interface DriverOrder {
  id: string;
  ticketId: string;
  status: string;
  pickupAddress: string;
  complaint?: string;
  createdAt: string;
  customer: CustomerData;
  vehicle: Vehicle;
  mitra: MitraData;
  items: OrderItem[];
  photos: OrderPhoto[];
}

type DriverStatus = 'AVAILABLE' | 'BUSY' | 'OFFLINE';
type TabKey = 'pickup' | 'monitoring' | 'delivery' | 'history';

// ─────────────────── Status helpers ───────────────────
const STATUS_META: Record<string, { label: string; color: string; bg: string }> = {
  DRIVER_ASSIGNED:       { label: 'Menunggu Diterima', color: '#f59e0b', bg: '#fffbeb' },
  PICKUP_READY:          { label: 'Siap Jemput',       color: '#2563eb', bg: '#eff6ff' },
  IN_TRANSIT_TO_WORKSHOP:{ label: 'Menuju Bengkel',    color: '#7c3aed', bg: '#f5f3ff' },
  RECEIVED_AT_WORKSHOP:  { label: 'Di Bengkel',        color: '#0891b2', bg: '#ecfeff' },
  INSPECTING:            { label: 'Inspeksi',           color: '#0891b2', bg: '#ecfeff' },
  AWAITING_APPROVAL:     { label: 'Tunggu ACC',        color: '#ea580c', bg: '#fff7ed' },
  IN_PROGRESS:           { label: 'Servis',             color: '#2563eb', bg: '#eff6ff' },
  READY_FOR_PICKUP:      { label: 'Siap Antar',         color: '#16a34a', bg: '#f0fdf4' },
  IN_DELIVERY:           { label: 'Pengantaran',        color: '#7c3aed', bg: '#f5f3ff' },
  DELIVERED:             { label: 'Selesai',            color: '#16a34a', bg: '#f0fdf4' },
  FINISHED:              { label: 'Selesai',            color: '#16a34a', bg: '#f0fdf4' },
};

const DRIVER_STATUS_COLOR: Record<DriverStatus, string> = {
  AVAILABLE: '#16a34a',
  BUSY: '#f59e0b',
  OFFLINE: '#9ca3af',
};

// ─────────────────── Component ───────────────────
const DriverDashboard: React.FC = () => {
  const [orders, setOrders] = useState<DriverOrder[]>([]);
  const [history, setHistory] = useState<DriverOrder[]>([]);
  const [driverStatus, setDriverStatus] = useState<DriverStatus>('AVAILABLE');
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('pickup');
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoTypeRef = useRef<'pickup' | 'delivery' | null>(null);
  const photoOrderIdRef = useRef<string | null>(null);

  // ── Fetch data ──
  const fetchOrders = useCallback(async () => {
    try {
      const [ordersRes, profileRes] = await Promise.all([
        axios.get('/driver/orders'),
        axios.get('/driver/profile'),
      ]);
      setOrders(ordersRes.data.data || []);
      if (profileRes.data.data?.driverStatus) {
        setDriverStatus(profileRes.data.data.driverStatus as DriverStatus);
      }
    } catch (err) {
      console.error('Failed to fetch driver data', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    try {
      const res = await axios.get('/driver/history');
      setHistory(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch driver history', err);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  useEffect(() => {
    if (activeTab === 'history') fetchHistory();
  }, [activeTab, fetchHistory]);

  // ── Categorize orders ──
  const pickupOrders = orders.filter(o =>
    o.status === 'DRIVER_ASSIGNED' || o.status === 'PICKUP_READY' || o.status === 'IN_TRANSIT_TO_WORKSHOP'
  );
  const monitoringOrders = orders.filter(o =>
    ['RECEIVED_AT_WORKSHOP', 'INSPECTING', 'AWAITING_APPROVAL', 'IN_PROGRESS', 'READY_FOR_PICKUP'].includes(o.status)
  );
  const deliveryOrders = orders.filter(o => o.status === 'IN_DELIVERY');

  // ── Actions ──
  const callApi = async (fn: () => Promise<any>, loadingKey: string) => {
    setActionLoading(loadingKey);
    try {
      await fn();
      await fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menjalankan aksi.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleAcceptPickup = (orderId: string) =>
    callApi(() => axios.put(`/driver/orders/${orderId}/accept-pickup`), `accept-${orderId}`);

  const handleArrivedWorkshop = (orderId: string) =>
    callApi(() => axios.put(`/driver/orders/${orderId}/arrived-workshop`), `arrived-${orderId}`);

  const handleAcceptDelivery = (orderId: string) =>
    callApi(() => axios.put(`/driver/orders/${orderId}/accept-delivery`), `delivery-${orderId}`);

  // ── Photo upload ──
  const openPhotoUpload = (orderId: string, type: 'pickup' | 'delivery') => {
    photoOrderIdRef.current = orderId;
    photoTypeRef.current = type;
    fileInputRef.current?.click();
  };

  const handlePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !photoOrderIdRef.current || !photoTypeRef.current) return;

    const orderId = photoOrderIdRef.current;
    const type = photoTypeRef.current;
    const endpoint = type === 'pickup'
      ? `/driver/orders/${orderId}/pickup-photo`
      : `/driver/orders/${orderId}/delivery-photo`;

    setUploadingPhoto(orderId);
    try {
      const formData = new FormData();
      formData.append('photo', file);
      await axios.post(endpoint, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await fetchOrders();
      if (type === 'delivery') await fetchHistory();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal upload foto.');
    } finally {
      setUploadingPhoto(null);
      // Reset file input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // ── Driver status toggle ──
  const handleStatusChange = async (status: DriverStatus) => {
    try {
      await axios.put('/driver/status', { status });
      setDriverStatus(status);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal update status.');
    }
  };

  // ── Time ago helper ──
  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m lalu`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}j lalu`;
    return `${Math.floor(hrs / 24)}h lalu`;
  };

  // ── Loading state ──
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <RefreshCw size={28} className="animate-spin" style={{ color: 'var(--brand-primary)' }} />
      </div>
    );
  }

  // ─────────────────── RENDER ───────────────────

  return (
    <div>
      {/* ── Header with Driver Status ── */}
      <div className="dashboard-hero mb-6">
        <div>
          <div className="dashboard-eyebrow">DRIVER PANEL</div>
          <h1 className="dashboard-title">Panel Tugas</h1>
          <p className="dashboard-subtitle">Kelola penjemputan, pemantauan servis, dan pengantaran motor</p>
        </div>
        <div className="flex items-center gap-3">
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>STATUS:</span>
          <div style={{ display: 'flex', gap: '6px' }}>
            {(['AVAILABLE', 'BUSY', 'OFFLINE'] as DriverStatus[]).map(s => (
              <button
                key={s}
                onClick={() => handleStatusChange(s)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-sm)',
                  border: driverStatus === s ? `2px solid ${DRIVER_STATUS_COLOR[s]}` : '1px solid var(--border-color)',
                  background: driverStatus === s ? DRIVER_STATUS_COLOR[s] + '18' : '#fff',
                  color: driverStatus === s ? DRIVER_STATUS_COLOR[s] : 'var(--text-muted)',
                  fontWeight: 800,
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  transition: 'all 0.15s ease',
                }}
              >
                <Circle size={8} fill={DRIVER_STATUS_COLOR[s]} color={DRIVER_STATUS_COLOR[s]} />
                {s === 'AVAILABLE' ? 'SIAP' : s === 'BUSY' ? 'SIBUK' : 'OFFLINE'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Hidden file input ── */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={handlePhotoSelected}
      />

      {/* ── Tab Navigation ── */}
      <div style={{ display: 'flex', gap: '0', marginBottom: '24px', borderBottom: '2px solid var(--border-color)' }}>
        {([
          { key: 'pickup' as TabKey, icon: <MapPin size={16} />, label: 'Penjemputan', count: pickupOrders.length },
          { key: 'monitoring' as TabKey, icon: <Wrench size={16} />, label: 'Monitoring', count: monitoringOrders.length },
          { key: 'delivery' as TabKey, icon: <Truck size={16} />, label: 'Pengantaran', count: deliveryOrders.length },
          { key: 'history' as TabKey, icon: <History size={16} />, label: 'Riwayat', count: null },
        ] as const).map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '12px 24px',
              border: 'none',
              borderBottom: activeTab === tab.key ? '3px solid var(--brand-primary)' : '3px solid transparent',
              background: 'transparent',
              color: activeTab === tab.key ? 'var(--brand-primary)' : 'var(--text-muted)',
              fontWeight: 800,
              fontSize: '0.82rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.15s ease',
              marginBottom: '-2px',
            }}
          >
            {tab.icon}
            {tab.label}
            {tab.count !== null && tab.count > 0 && (
              <span style={{
                background: 'var(--brand-primary)',
                color: '#fff',
                borderRadius: '99px',
                minWidth: '20px',
                height: '20px',
                fontSize: '0.65rem',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 6px',
              }}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── TAB 1: PICKUP ── */}
      {activeTab === 'pickup' && (
        <div className="soft-list">
          {pickupOrders.length === 0 ? (
            <div className="text-center py-10" style={{ color: 'var(--text-muted)', fontWeight: 700 }}>
              Tidak ada tugas penjemputan saat ini.
            </div>
          ) : (
            pickupOrders.map(order => {
              const meta = STATUS_META[order.status] || { label: order.status, color: '#888', bg: '#f9f9f9' };
              const isAccepting = actionLoading === `accept-${order.id}`;
              const isPhotoUploading = uploadingPhoto === order.id;
              const isArriving = actionLoading === `arrived-${order.id}`;

              return (
                <div key={order.id} className="soft-list-card" style={{ borderLeft: `4px solid ${meta.color}` }}>
                  {/* Header */}
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                      <span style={{ fontWeight: 900, fontSize: '0.95rem' }}>{order.ticketId}</span>
                      <span className="badge" style={{ background: meta.bg, color: meta.color }}>
                        {meta.label}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                      ⏱ {timeAgo(order.createdAt)}
                    </span>
                  </div>

                  {/* Info grid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '4px' }}>
                        <User size={12} style={{ display: 'inline', marginRight: '4px' }} />
                        CUSTOMER
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{order.customer?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{order.customer?.phone}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        <MapPin size={11} style={{ display: 'inline', marginRight: '2px' }} />
                        {order.pickupAddress}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '4px' }}>
                        <Bike size={12} style={{ display: 'inline', marginRight: '4px' }} />
                        MOTOR
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{order.vehicle?.plateNumber}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {order.vehicle?.brand} {order.vehicle?.model} ({order.vehicle?.year})
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        <Home size={11} style={{ display: 'inline', marginRight: '2px' }} />
                        {order.mitra?.name}
                      </div>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-3 flex-wrap">
                    {order.status === 'DRIVER_ASSIGNED' && (
                      <button
                        className="btn btn-primary flex-1"
                        disabled={isAccepting}
                        onClick={() => handleAcceptPickup(order.id)}
                      >
                        {isAccepting ? <RefreshCw size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                        TERIMA PESANAN
                      </button>
                    )}

                    {(order.status === 'PICKUP_READY') && (
                      <>
                        <button
                          className="btn btn-primary flex-1"
                          disabled={isPhotoUploading}
                          onClick={() => openPhotoUpload(order.id, 'pickup')}
                        >
                          {isPhotoUploading ? <RefreshCw size={16} className="animate-spin" /> : <Upload size={16} />}
                          KONFIRMASI JEMPUT (FOTO)
                        </button>
                      </>
                    )}

                    {order.status === 'IN_TRANSIT_TO_WORKSHOP' && (
                      <button
                        className="btn btn-primary flex-1"
                        disabled={isArriving}
                        onClick={() => handleArrivedWorkshop(order.id)}
                      >
                        {isArriving ? <RefreshCw size={16} className="animate-spin" /> : <Navigation size={16} />}
                        SUDAH SAMPAI BENGKEL
                      </button>
                    )}

                    <a
                      href={`https://wa.me/${order.customer?.phone?.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary"
                      style={{ padding: '10px 14px' }}
                    >
                      <Phone size={16} />
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ── TAB 2: MONITORING ── */}
      {activeTab === 'monitoring' && (
        <div className="soft-list">
          {monitoringOrders.length === 0 ? (
            <div className="text-center py-10" style={{ color: 'var(--text-muted)', fontWeight: 700 }}>
              Tidak ada motor di bengkel saat ini.
            </div>
          ) : (
            monitoringOrders.map(order => {
              const meta = STATUS_META[order.status] || { label: order.status, color: '#888', bg: '#f9f9f9' };
              const isReady = order.status === 'READY_FOR_PICKUP';
              const isDelivering = actionLoading === `delivery-${order.id}`;

              // Progress steps
              const progressSteps = [
                { label: 'Diterima', done: true },
                { label: 'Inspeksi', done: ['INSPECTING', 'AWAITING_APPROVAL', 'IN_PROGRESS', 'READY_FOR_PICKUP'].includes(order.status) },
                { label: 'ACC Biaya', done: ['AWAITING_APPROVAL', 'IN_PROGRESS', 'READY_FOR_PICKUP'].includes(order.status) },
                { label: 'Servis', done: ['IN_PROGRESS', 'READY_FOR_PICKUP'].includes(order.status) },
                { label: 'Siap', done: isReady },
              ];

              return (
                <div key={order.id} className="soft-list-card" style={{ borderLeft: `4px solid ${meta.color}` }}>
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                      <span style={{ fontWeight: 900, fontSize: '0.95rem' }}>{order.ticketId}</span>
                      <span className="badge" style={{ background: meta.bg, color: meta.color }}>
                        {meta.label}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
                      {order.vehicle?.plateNumber} | {order.customer?.name}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '8px' }}>
                      PROGRESS SERVIS
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                      {progressSteps.map((step, i) => (
                        <React.Fragment key={step.label}>
                          {i > 0 && (
                            <div style={{
                              flex: '1 0 14px',
                              minWidth: '14px',
                              maxWidth: '30px',
                              height: '3px',
                              background: step.done ? 'var(--brand-primary)' : 'var(--border-color)',
                              borderRadius: '2px',
                              transition: 'background 0.3s',
                            }} />
                          )}
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '4px 8px',
                            borderRadius: 'var(--radius-sm)',
                            background: step.done ? 'var(--brand-primary)' + '14' : 'transparent',
                            color: step.done ? 'var(--brand-primary)' : 'var(--text-muted)',
                            fontSize: '0.65rem',
                            fontWeight: 800,
                            whiteSpace: 'nowrap',
                          }}>
                            <Circle size={8} fill={step.done ? 'var(--brand-primary)' : 'transparent'} color={step.done ? 'var(--brand-primary)' : 'var(--border-color)'} />
                            {step.label}
                          </div>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  {/* Mitra info */}
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 600, marginBottom: '12px' }}>
                    <Wrench size={12} style={{ display: 'inline', marginRight: '4px' }} />
                    {order.mitra?.name} — Motor sedang diservis di bengkel
                  </div>

                  {/* Antar kembali button */}
                  {isReady && (
                    <button
                      className="btn btn-primary"
                      disabled={isDelivering}
                      onClick={() => handleAcceptDelivery(order.id)}
                    >
                      {isDelivering ? <RefreshCw size={16} className="animate-spin" /> : <Truck size={16} />}
                      ANTAR KEMBALI
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ── TAB 3: DELIVERY ── */}
      {activeTab === 'delivery' && (
        <div className="soft-list">
          {deliveryOrders.length === 0 ? (
            <div className="text-center py-10" style={{ color: 'var(--text-muted)', fontWeight: 700 }}>
              Tidak ada tugas pengantaran saat ini.
            </div>
          ) : (
            deliveryOrders.map(order => {
              const isPhotoUploading = uploadingPhoto === order.id;
              return (
                <div key={order.id} className="soft-list-card" style={{ borderLeft: '4px solid var(--brand-primary)' }}>
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                      <span style={{ fontWeight: 900, fontSize: '0.95rem' }}>{order.ticketId}</span>
                      <span className="badge" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
                        PENGANTARAN
                      </span>
                    </div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                      ⏱ {timeAgo(order.createdAt)}
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                    <div>
                      <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '4px' }}>
                        <User size={12} style={{ display: 'inline', marginRight: '4px' }} />
                        TUJUAN PENGANTARAN
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{order.customer?.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{order.customer?.phone}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        <MapPin size={11} style={{ display: 'inline', marginRight: '2px' }} />
                        {order.pickupAddress}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '4px' }}>
                        <Bike size={12} style={{ display: 'inline', marginRight: '4px' }} />
                        MOTOR
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{order.vehicle?.plateNumber}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {order.vehicle?.brand} {order.vehicle?.model}
                      </div>
                    </div>
                  </div>

                  <button
                    className="btn btn-primary"
                    disabled={isPhotoUploading}
                    onClick={() => openPhotoUpload(order.id, 'delivery')}
                  >
                    {isPhotoUploading ? <RefreshCw size={16} className="animate-spin" /> : <Upload size={16} />}
                    KONFIRMASI SAMPAI (FOTO)
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ── TAB 4: HISTORY ── */}
      {activeTab === 'history' && (
        <div className="soft-list">
          {history.length === 0 ? (
            <div className="text-center py-10" style={{ color: 'var(--text-muted)', fontWeight: 700 }}>
              Belum ada riwayat pengantaran.
            </div>
          ) : (
            history.map(order => (
              <div key={order.id} className="soft-list-card" style={{ borderLeft: '4px solid var(--success)' }}>
                <div className="flex justify-between items-center">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span style={{ fontWeight: 900, fontSize: '0.9rem' }}>{order.ticketId}</span>
                      <span className="badge badge-success">SELESAI</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                      {order.vehicle?.plateNumber} — {order.vehicle?.brand} {order.vehicle?.model}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {order.customer?.name} • {order.mitra?.name}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                      {new Date(order.createdAt).toLocaleDateString('id-ID')}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default DriverDashboard;
