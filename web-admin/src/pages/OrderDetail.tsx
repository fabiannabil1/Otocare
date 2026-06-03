import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft, Bike, Calendar, CreditCard, Receipt, Store, User,
  Truck, Wrench, Camera, FileCheck, CheckCircle, XCircle, Clock,
  MapPin, Phone, AlertTriangle,
} from 'lucide-react';

const API_ORIGIN = axios.defaults.baseURL?.replace('/api/v1', '') || '';

const currency = (value?: number) => `Rp ${(value || 0).toLocaleString('id-ID')}`;

const statusClass = (status?: string) => {
  if (!status) return 'badge-pending';
  if (status === 'FINISHED' || status === 'COMPLETED' || status === 'DELIVERED') return 'badge-success';
  if (status === 'CANCELLED') return 'badge-danger';
  if (status === 'PENDING' || status === 'WAITING_APPROVAL' || status === 'AWAITING_APPROVAL') return 'badge-warning';
  return 'badge-progress';
};

const approvalStatusClass = (status?: string) => {
  if (status === 'APPROVED') return 'badge-success';
  if (status === 'REJECTED') return 'badge-danger';
  return 'badge-warning';
};

const jobStatusClass = (status?: string) => {
  if (status === 'DONE') return 'badge-success';
  if (status === 'IN_PROGRESS') return 'badge-progress';
  return 'badge-pending';
};

const photoTypeLabel: Record<string, string> = {
  BEFORE: 'Sebelum Servis',
  AFTER: 'Setelah Servis',
  ISSUE: 'Masalah Ditemukan',
  PICKUP: 'Pickup',
  DELIVERY: 'Pengantaran',
};

const photoTypeColor: Record<string, string> = {
  BEFORE: '#3b82f6',
  AFTER: '#16a34a',
  ISSUE: '#dc2626',
  PICKUP: '#f59e0b',
  DELIVERY: '#8b5cf6',
};

const ALL_STATUSES = [
  'PENDING', 'CONFIRMED', 'DRIVER_ASSIGNED', 'PICKUP_READY',
  'ARRIVED_AT_PICKUP', 'IN_TRANSIT_TO_WORKSHOP', 'AT_MITRA', 'RECEIVED_AT_WORKSHOP',
  'RECEIVED_BY_MITRA', 'INSPECTING', 'WAITING_APPROVAL', 'AWAITING_APPROVAL',
  'IN_PROGRESS', 'COMPLETED', 'READY_FOR_PICKUP', 'DELIVERING', 'IN_DELIVERY',
  'DELIVERED', 'FINISHED', 'CANCELLED'
];

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [newStatus, setNewStatus] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  const fetchOrder = async () => {
    try {
      const res = await axios.get(`/admin/orders/${id}`);
      setOrder(res.data.data);
      setNewStatus(res.data.data.status || '');
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const handleStatusOverride = async () => {
    if (!newStatus || newStatus === order?.status) return;
    if (!window.confirm(`Anda yakin ingin mengubah status dari ${order?.status?.replaceAll('_', ' ')} menjadi ${newStatus.replaceAll('_', ' ')}?`)) return;

    setIsUpdating(true);
    try {
      await axios.patch(`/admin/orders/${id}/status`, { status: newStatus });
      alert('Status berhasil diubah!');
      fetchOrder();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal mengubah status');
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="soft-card soft-card-pad text-center" style={{ fontWeight: 800 }}>
        Memuat detail transaksi...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="soft-card soft-card-pad text-center">
        <p>Transaksi tidak ditemukan.</p>
        <Link to="/orders" className="btn btn-primary">Kembali ke transaksi</Link>
      </div>
    );
  }

  // Group photos by type
  const photosByType = (order.photos || []).reduce((acc: Record<string, any[]>, photo: any) => {
    const type = photo.type || 'OTHER';
    if (!acc[type]) acc[type] = [];
    acc[type].push(photo);
    return acc;
  }, {});

  return (
    <div className="dashboard-page">
      {/* Hero */}
      <section className="dashboard-hero">
        <div>
          <Link to="/orders" className="btn btn-secondary mb-4">
            <ArrowLeft size={16} />
            Kembali
          </Link>
          <div className="dashboard-eyebrow">Detail Transaksi</div>
          <h1 className="dashboard-title">{order.ticketId}</h1>
          <p className="dashboard-subtitle">
            Detail transaksi yang dipantau admin. Tindak lanjut pekerjaan tetap dilakukan oleh bengkel mitra.
          </p>
        </div>
        <div className="flex gap-2" style={{ flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <span className={`badge ${statusClass(order.status)}`}>{order.status?.replaceAll('_', ' ')}</span>
          <span className="badge badge-progress">{order.serviceType?.replaceAll('_', ' ')}</span>
          <span className="badge badge-success">{currency(order.totalPrice)}</span>
        </div>
      </section>

      {/* Status Override (Admin Power) */}
      <section className="soft-card soft-card-pad">
        <div className="flex items-center gap-3 mb-4">
          <span className="soft-icon soft-icon-muted" style={{ color: '#dc2626', background: 'rgba(220,38,38,0.1)' }}>
            <AlertTriangle size={20} />
          </span>
          <div>
            <h2 className="soft-section-title" style={{ margin: 0, color: '#dc2626' }}>Admin Override — Ubah Status</h2>
            <p className="soft-label" style={{ margin: 0 }}>Admin dapat memaksa perubahan status order.</p>
          </div>
        </div>
        <div className="flex gap-3 items-end" style={{ flexWrap: 'wrap' }}>
          <div className="flex-1" style={{ minWidth: 200 }}>
            <label className="soft-label mb-1">Status Baru</label>
            <select
              className="input-field"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
            >
              {ALL_STATUSES.map((s) => (
                <option key={s} value={s}>{s.replaceAll('_', ' ')}</option>
              ))}
            </select>
          </div>
          <button
            className="btn btn-primary"
            onClick={handleStatusOverride}
            disabled={isUpdating || newStatus === order.status}
            style={{ background: '#dc2626', borderColor: '#dc2626', minHeight: 42 }}
          >
            {isUpdating ? 'Memperbarui...' : 'Update Status'}
          </button>
        </div>
      </section>

      {/* Info Cards */}
      <section className="dashboard-grid">
        <InfoCard
          icon={<User size={20} />}
          title="Customer"
          rows={[
            ['Nama', order.customer?.name || '-'],
            ['Telepon', order.customer?.phone || '-'],
            ['Alamat', order.customer?.address || order.pickupAddress || '-'],
          ]}
        />
        <InfoCard
          icon={<Store size={20} />}
          title="Bengkel"
          rows={[
            ['Nama', order.mitra?.name || '-'],
            ['Pemilik/Kontak', order.mitra?.user?.name || order.mitra?.user?.phone || '-'],
            ['Alamat', order.mitra?.address || '-'],
          ]}
        />
        <InfoCard
          icon={<Bike size={20} />}
          title="Kendaraan"
          rows={[
            ['Plat Nomor', order.vehicle?.plateNumber || '-'],
            ['Brand', order.vehicle?.brand || '-'],
            ['Model / Tipe', order.vehicle?.model || '-'],
          ]}
        />
        {order.driver && (
          <InfoCard
            icon={<Truck size={20} />}
            title="Driver"
            rows={[
              ['Nama', order.driver?.name || '-'],
              ['Telepon', order.driver?.phone || '-'],
            ]}
          />
        )}
      </section>

      {/* Order Info + Timestamps */}
      <section className="soft-card soft-card-pad">
        <h2 className="soft-section-title">Informasi Order</h2>
        <div className="soft-list">
          <div className="soft-info-box">
            <div className="soft-label mb-1">Tipe Layanan</div>
            <div style={{ fontWeight: 800 }}>{order.serviceType?.replaceAll('_', ' ')}</div>
          </div>
          <div className="soft-info-box">
            <div className="soft-label mb-1">Keluhan Customer</div>
            <div>{order.complaint || '-'}</div>
          </div>
          <div className="soft-info-box">
            <div className="soft-label mb-1">Diagnosis Bengkel</div>
            <div>{order.diagnosis || '-'}</div>
          </div>
          <div className="soft-info-box">
            <div className="soft-label mb-1">Catatan Inspeksi</div>
            <div>{order.inspectionNotes || '-'}</div>
          </div>
          <div className="soft-info-box">
            <div className="flex items-center gap-2 mb-2">
              <Calendar size={16} color="var(--brand-primary)" />
              <span style={{ fontWeight: 800 }}>Timestamps</span>
            </div>
            <div className="soft-label">
              Dibuat: {new Date(order.createdAt).toLocaleString('id-ID')}
            </div>
            {order.confirmedAt && (
              <div className="soft-label">Dikonfirmasi: {new Date(order.confirmedAt).toLocaleString('id-ID')}</div>
            )}
            {order.estimatedCompletion && (
              <div className="soft-label">Estimasi Selesai: {new Date(order.estimatedCompletion).toLocaleString('id-ID')}</div>
            )}
            <div className="soft-label">Terakhir Update: {new Date(order.updatedAt).toLocaleString('id-ID')}</div>
          </div>
        </div>
      </section>

      {/* Items + Cost */}
      <section className="dashboard-grid-wide">
        <div className="soft-card soft-card-pad">
          <h2 className="soft-section-title">Item Transaksi</h2>
          {order.items?.length ? (
            <div className="soft-list">
              {order.items.map((item: any) => (
                <div key={item.id} className="soft-list-card">
                  <div className="flex justify-between items-center gap-3 mb-2">
                    <div className="flex items-center gap-3">
                      <span className="soft-icon soft-icon-muted" style={{ width: 40, height: 40, flexBasis: 40 }}>
                        <Receipt size={17} />
                      </span>
                      <div>
                        <div style={{ fontWeight: 800 }}>{item.item?.name || 'Item'}</div>
                        <div className="soft-label">Qty {item.quantity} | {item.item?.type}</div>
                      </div>
                    </div>
                    <div style={{ fontWeight: 800 }}>{currency(item.priceSnapshot * item.quantity)}</div>
                  </div>
                  {/* Jobs for this item */}
                  {item.jobs?.length > 0 && (
                    <div style={{ marginTop: 10, paddingLeft: 52 }}>
                      <div className="soft-label mb-1">Mekanik:</div>
                      {item.jobs.map((job: any) => (
                        <div key={job.id} className="flex items-center gap-2 mb-1" style={{ fontSize: '0.82rem' }}>
                          <Wrench size={13} color="var(--text-muted)" />
                          <span>{job.mechanic?.name || '-'}</span>
                          <span className={`badge ${jobStatusClass(job.status)}`}>{job.status?.replaceAll('_', ' ')}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Approvals for this item */}
                  {item.approvals?.length > 0 && (
                    <div style={{ marginTop: 10, paddingLeft: 52 }}>
                      <div className="soft-label mb-1">Approvals:</div>
                      {item.approvals.map((approval: any) => (
                        <div key={approval.id} className="flex items-center gap-2 mb-1" style={{ fontSize: '0.82rem' }}>
                          <FileCheck size={13} color="var(--text-muted)" />
                          <span>{approval.title}</span>
                          <span className={`badge ${approvalStatusClass(approval.status)}`}>{approval.status}</span>
                          {approval.additionalPrice > 0 && (
                            <span style={{ fontWeight: 700 }}>+{currency(approval.additionalPrice)}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ margin: 0 }}>Belum ada item transaksi.</p>
          )}
        </div>

        <div className="soft-card soft-card-pad">
          <h2 className="soft-section-title">Ringkasan Biaya</h2>
          <CostRow label="Biaya servis" value={order.serviceCost} />
          <CostRow label="Biaya antar/jemput" value={order.deliveryFee} />
          <div style={{ borderTop: '1px solid var(--border-color)', marginTop: 12, paddingTop: 12 }}>
            <CostRow label="Total transaksi" value={order.totalPrice} strong />
          </div>

          {order.payment && (
            <div className="soft-info-box mt-4">
              <div className="flex items-center gap-2 mb-2">
                <CreditCard size={17} color="var(--brand-primary)" />
                <strong>Pembayaran</strong>
              </div>
              <div className="soft-label">Status: {order.payment?.status || '-'}</div>
              <div className="soft-label">Metode: {order.payment?.paymentMethod || '-'}</div>
              {order.payment?.referenceCode && <div className="soft-label">Ref: {order.payment.referenceCode}</div>}
            </div>
          )}
        </div>
      </section>

      {/* Photos Gallery */}
      {Object.keys(photosByType).length > 0 && (
        <section className="soft-card soft-card-pad">
          <h2 className="soft-section-title">Galeri Foto</h2>
          {(Object.entries(photosByType) as [string, any[]][]).map(([type, photos]) => (
            <div key={type} style={{ marginBottom: 20 }}>
              <div className="flex items-center gap-2 mb-3">
                <Camera size={16} color={photoTypeColor[type] || '#3b82f6'} />
                <span style={{ fontWeight: 800, color: photoTypeColor[type] || '#3b82f6' }}>
                  {photoTypeLabel[type] || type}
                </span>
                <span className="badge badge-pending">{photos.length}</span>
              </div>
              <div className="flex gap-3" style={{ flexWrap: 'wrap' }}>
                {photos.map((photo: any) => (
                  <div
                    key={photo.id}
                    style={{
                      width: 120,
                      height: 120,
                      borderRadius: 8,
                      overflow: 'hidden',
                      border: '2px solid var(--border-color)',
                      cursor: 'pointer',
                      position: 'relative',
                    }}
                    onClick={() => setSelectedPhoto(API_ORIGIN + photo.photoUrl)}
                  >
                    <img
                      src={API_ORIGIN + photo.photoUrl}
                      alt={photo.notes || 'Foto'}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    {photo.notes && (
                      <div
                        style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          background: 'rgba(0,0,0,0.6)',
                          color: '#fff',
                          padding: '4px 6px',
                          fontSize: '0.65rem',
                          fontWeight: 600,
                        }}
                      >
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

      {/* Status History */}
      <section className="soft-card soft-card-pad">
        <h2 className="soft-section-title">Histori Status</h2>
        {order.statusHistory?.length ? (
          <div className="soft-list">
            {order.statusHistory.map((history: any) => (
              <div key={history.id} className="soft-info-box">
                <div className="flex justify-between items-center gap-3">
                  <span className={`badge ${statusClass(history.status)}`}>{history.status?.replaceAll('_', ' ')}</span>
                  <span className="soft-label">
                    <Calendar size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                    {new Date(history.createdAt).toLocaleString('id-ID')}
                  </span>
                </div>
                {history.notes && <p style={{ margin: '8px 0 0' }}>{history.notes}</p>}
              </div>
            ))}
          </div>
        ) : (
          <p style={{ margin: 0 }}>Belum ada histori status.</p>
        )}
      </section>

      {/* Photo Modal */}
      {selectedPhoto && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(0,0,0,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onClick={() => setSelectedPhoto(null)}
        >
          <img
            src={selectedPhoto}
            alt="Preview"
            style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: 12, objectFit: 'contain' }}
          />
          <button
            style={{
              position: 'absolute',
              top: 20,
              right: 20,
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: '#fff',
              width: 40,
              height: 40,
              borderRadius: 8,
              cursor: 'pointer',
              fontSize: '1.2rem',
              fontWeight: 800,
            }}
            onClick={() => setSelectedPhoto(null)}
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};

const InfoCard = ({ icon, title, rows }: { icon: ReactNode; title: string; rows: Array<[string, string]> }) => (
  <div className="soft-card soft-card-pad">
    <div className="flex items-center gap-3 mb-4">
      <span className="soft-icon">{icon}</span>
      <h2 className="soft-section-title" style={{ margin: 0 }}>{title}</h2>
    </div>
    <div className="soft-list">
      {rows.map(([label, value]) => (
        <div key={label}>
          <div className="soft-label">{label}</div>
          <div style={{ fontWeight: 700 }}>{value}</div>
        </div>
      ))}
    </div>
  </div>
);

const CostRow = ({ label, value, strong }: { label: string; value?: number; strong?: boolean }) => (
  <div className="flex justify-between items-center gap-3 mb-2">
    <span className="soft-label" style={strong ? { color: 'var(--text-primary)', fontWeight: 800 } : undefined}>{label}</span>
    <span style={{ fontWeight: strong ? 900 : 800, fontSize: strong ? '1.1rem' : undefined }}>{currency(value)}</span>
  </div>
);

export default OrderDetail;
