import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft, User, Phone, MapPin, Wrench, CheckCircle, Plus, Truck,
  Navigation, AlertCircle, X, Camera, Upload, Image as ImageIcon,
  Clock, FileText, Send, Eye, ClipboardList, UserCheck,
} from 'lucide-react';

// ── TypeScript Interfaces ──

interface JobData {
  id: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  startedAt?: string;
  completedAt?: string;
  notes?: string;
  mechanic: { id: string; name: string; phone: string };
  orderItem: {
    id: string;
    item: { id: string; name: string; type: string };
    isApproved: boolean;
    priceSnapshot: number;
  };
}

interface OrderPhoto {
  id: string;
  type: 'BEFORE' | 'AFTER' | 'ISSUE' | 'PICKUP' | 'DELIVERY';
  photoUrl: string;
  notes?: string;
  createdAt: string;
}

interface Approval {
  id: string;
  title: string;
  description?: string;
  photoUrl?: string;
  additionalPrice: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  customerNote?: string;
  requestedAt: string;
  respondedAt?: string;
  orderItem?: { id: string; item: { name: string } };
}

interface OrderItem {
  id: string;
  isApproved: boolean;
  priceSnapshot: number;
  quantity: number;
  item: { id: string; name: string; type: string };
}

interface OrderDetail {
  id: string;
  ticketId: string;
  serviceType: 'DROP_OFF' | 'PICKUP_DELIVERY' | 'SCHEDULE' | 'ON_SITE';
  status: string;
  complaint?: string;
  diagnosis?: string;
  inspectionNotes?: string;
  totalPrice: number;
  serviceCost: number;
  deliveryFee: number;
  pickupAddress?: string;
  pickupSchedule?: string;
  createdAt: string;
  customer: { name: string; phone: string };
  vehicle?: { plateNumber: string; brand: string; model?: string } | null;
  items: OrderItem[];
  driver?: { id: string; name: string; phone: string } | null;
  mitraId?: string;
}

// ── Component ──

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Core data
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [jobs, setJobs] = useState<JobData[]>([]);
  const [photos, setPhotos] = useState<OrderPhoto[]>([]);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [mechanics, setMechanics] = useState<any[]>([]);
  const [catalog, setCatalog] = useState<any[]>([]);

  // UI states
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // ── Job Assignment Modal ──
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignmentMap, setAssignmentMap] = useState<Record<string, string>>({});

  // ── Photo Upload Modal ──
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [photoType, setPhotoType] = useState<'BEFORE' | 'AFTER' | 'ISSUE'>('BEFORE');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoNotes, setPhotoNotes] = useState('');

  // ── Approval Creation Modal ──
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [approvalForm, setApprovalForm] = useState({
    orderItemId: '',
    title: '',
    description: '',
    additionalPrice: '',
  });
  const [approvalFile, setApprovalFile] = useState<File | null>(null);

  // ── Driver Assignment Modal ──
  const [showDriverModal, setShowDriverModal] = useState(false);
  const [selectedDriverId, setSelectedDriverId] = useState('');

  // ── Diagnosis Section ──
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosis, setDiagnosis] = useState('');
  const [inspectionNotes, setInspectionNotes] = useState('');

  // ── Add Extra Items Modal ──
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  // ── Fetch All Data ──
  const fetchAllData = useCallback(async () => {
    if (!id) return;
    try {
      const [orderRes, jobsRes, photosRes, approvalsRes, mechRes] = await Promise.all([
        axios.get(`/mitra/jobs/${id}`),
        axios.get(`/mitra/orders/${id}/jobs`),
        axios.get(`/mitra/orders/${id}/photos`),
        axios.get(`/mitra/orders/${id}/approvals`),
        axios.get('/mitra/mechanics'),
      ]);
      const orderData = orderRes.data.data;
      setOrder(orderData);
      setDiagnosis(orderData.diagnosis || '');
      setInspectionNotes(orderData.inspectionNotes || '');
      setJobs(jobsRes.data.data || []);
      setPhotos(photosRes.data.data || []);
      setApprovals(approvalsRes.data.data || []);
      setMechanics(mechRes.data.data || []);

      // Fetch catalog for current mitra
      try {
        const catRes = await axios.get('/user/services', { params: { mitraId: orderData.mitraId } });
        setCatalog(catRes.data.data || []);
      } catch {
        setCatalog([]);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Gagal memuat detail order.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // ── Helpers ──

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING': return <span className="badge badge-warning">Menunggu</span>;
      case 'CONFIRMED': return <span className="badge badge-progress">Dikonfirmasi</span>;
      case 'RECEIVED_AT_WORKSHOP': return <span className="badge badge-success">Diterima</span>;
      case 'RECEIVED_BY_MITRA': return <span className="badge badge-success">Diterima</span>;
      case 'INSPECTING': return <span className="badge badge-progress">Inspeksi</span>;
      case 'WAITING_APPROVAL': return <span className="badge badge-danger">Tunggu Approval</span>;
      case 'AWAITING_APPROVAL': return <span className="badge badge-danger">Tunggu Approval</span>;
      case 'IN_PROGRESS': return <span className="badge badge-progress">Dikerjakan</span>;
      case 'COMPLETED': return <span className="badge badge-success">Selesai Servis</span>;
      case 'READY_FOR_PICKUP': return <span className="badge badge-success">Siap Diambil</span>;
      case 'IN_DELIVERY': return <span className="badge badge-progress">Diantar</span>;
      case 'FINISHED': return <span className="badge badge-success">Selesai</span>;
      default: return <span className="badge">{status.replace(/_/g, ' ')}</span>;
    }
  };

  const getJobStatusBadge = (status: string) => {
    switch (status) {
      case 'TODO': return <span className="badge badge-warning">TODO</span>;
      case 'IN_PROGRESS': return <span className="badge badge-progress">IN PROGRESS</span>;
      case 'DONE': return <span className="badge badge-success">DONE</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  const getApprovalStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING': return <span className="badge badge-warning">PENDING</span>;
      case 'APPROVED': return <span className="badge badge-success">APPROVED</span>;
      case 'REJECTED': return <span className="badge badge-danger">REJECTED</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  const getPhotoTypeLabel = (type: string) => {
    switch (type) {
      case 'BEFORE': return 'SEBELUM SERVIS';
      case 'AFTER': return 'SETELAH SERVIS';
      case 'ISSUE': return 'KERUSAKAN';
      case 'PICKUP': return 'PICKUP';
      case 'DELIVERY': return 'PENGANTARAN';
      default: return type;
    }
  };

  const allJobsDone = jobs.length > 0 && jobs.every(j => j.status === 'DONE');
  const hasBeforePhoto = photos.some(p => p.type === 'BEFORE');
  const hasAfterPhoto = photos.some(p => p.type === 'AFTER');

  // ── Actions ──

  const handleInputDiagnosis = async () => {
    try {
      setActionLoading(true);
      await axios.patch(`/mitra/jobs/${id}/diagnose`, { diagnosis, inspectionNotes });
      setIsDiagnosing(false);
      fetchAllData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal simpan diagnosis.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateStatus = async (status: string) => {
    try {
      setActionLoading(true);
      await axios.patch(`/mitra/jobs/${id}/status`, { status });
      fetchAllData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal update status.');
    } finally {
      setActionLoading(false);
    }
  };

  // ── Job Assignment ──
  const handleAssignJobs = async () => {
    const assignments = Object.entries(assignmentMap)
      .filter(([, mechId]) => mechId)
      .map(([orderItemId, mechanicId]) => ({ orderItemId, mechanicId }));

    if (assignments.length === 0) {
      alert('Pilih minimal 1 mekanik untuk item.');
      return;
    }

    try {
      setActionLoading(true);
      await axios.post(`/mitra/orders/${id}/jobs`, { assignments });
      setShowAssignModal(false);
      setAssignmentMap({});
      fetchAllData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal membuat job assignment.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleFinishService = async () => {
    if (!window.confirm('Selesaikan semua servis? Pastikan semua job sudah DONE dan foto AFTER sudah diupload.')) return;
    try {
      setActionLoading(true);
      await axios.put(`/mitra/orders/${id}/complete`);
      fetchAllData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menyelesaikan servis.');
    } finally {
      setActionLoading(false);
    }
  };

  // ── Photo Upload ──
  const handleUploadPhoto = async () => {
    if (!photoFile) { alert('Pilih file foto terlebih dahulu.'); return; }

    const formData = new FormData();
    formData.append('photo', photoFile);
    formData.append('type', photoType);
    if (photoNotes) formData.append('notes', photoNotes);

    try {
      setActionLoading(true);
      await axios.post(`/mitra/orders/${id}/photos`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setShowPhotoModal(false);
      setPhotoFile(null);
      setPhotoNotes('');
      fetchAllData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal upload foto.');
    } finally {
      setActionLoading(false);
    }
  };

  // ── Approval Creation ──
  const handleCreateApproval = async () => {
    if (!approvalForm.orderItemId || !approvalForm.title || !approvalForm.additionalPrice) {
      alert('Pilih item servis, isi judul, dan harga tambahan.');
      return;
    }

    // Upload photo first if exists
    let photoUrl: string | undefined;
    if (approvalFile) {
      const photoForm = new FormData();
      photoForm.append('photo', approvalFile);
      photoForm.append('type', 'ISSUE');
      try {
        const uploadRes = await axios.post(`/mitra/orders/${id}/photos`, photoForm, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        photoUrl = uploadRes.data.data?.photoUrl;
      } catch (err: any) {
        alert('Gagal upload foto issue: ' + (err.response?.data?.error || err.message));
        return;
      }
    }

    try {
      setActionLoading(true);
      await axios.post(`/mitra/orders/${id}/approvals`, {
        orderItemId: approvalForm.orderItemId,
        title: approvalForm.title,
        description: approvalForm.description,
        additionalPrice: approvalForm.additionalPrice,
        photoUrl,
      });
      setShowApprovalModal(false);
      setApprovalForm({ orderItemId: '', title: '', description: '', additionalPrice: '' });
      setApprovalFile(null);
      fetchAllData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal membuat approval.');
    } finally {
      setActionLoading(false);
    }
  };

  // ── Driver Assignment ──
  const handleAssignDriver = async () => {
    if (!selectedDriverId) { alert('Pilih driver terlebih dahulu.'); return; }
    try {
      setActionLoading(true);
      await axios.put(`/mitra/orders/${id}/assign-driver`, { driverId: selectedDriverId });
      setShowDriverModal(false);
      setSelectedDriverId('');
      fetchAllData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menugaskan driver.');
    } finally {
      setActionLoading(false);
    }
  };

  // ── Add Extra Items ──
  const handleAddExtraItems = async () => {
    if (selectedItems.length === 0) return;
    try {
      setActionLoading(true);
      await axios.post(`/mitra/jobs/${id}/add-items`, { itemIds: selectedItems });
      setIsAddingItem(false);
      setSelectedItems([]);
      fetchAllData();
      alert('Berhasil mengajukan tambahan item. Menunggu persetujuan customer.');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menambah item.');
    } finally {
      setActionLoading(false);
    }
  };

  // ── Update Job Status ──
  const handleUpdateJobStatus = async (jobId: string, newStatus: string) => {
    try {
      await axios.put(`/mitra/jobs/${jobId}/status`, { status: newStatus });
      fetchAllData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal update status job.');
    }
  };

  const handleConfirmOrder = async () => {
    if (!window.confirm('Konfirmasi order ini?')) return;
    try {
      setActionLoading(true);
      await axios.put(`/mitra/orders/${id}/confirm`);
      fetchAllData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal konfirmasi order.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStartInspection = async () => {
    if (!window.confirm('Mulai inspeksi motor?')) return;
    try {
      setActionLoading(true);
      await axios.put(`/mitra/orders/${id}/inspect`);
      fetchAllData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal mulai inspeksi.');
    } finally {
      setActionLoading(false);
    }
  };

  // ── Loading / Error ──

  if (isLoading) return <div className="p-10 text-center font-bold">MEMUAT DETAIL ORDER...</div>;
  if (!order) return <div className="p-10 text-center font-bold text-danger">ORDER TIDAK DITEMUKAN</div>;

  const photoBaseUrl = axios.defaults.baseURL?.replace('/api/v1', '') || '';
  const serviceTypeLabel = order.serviceType === 'PICKUP_DELIVERY' ? 'ANTAR JEMPUT'
    : order.serviceType === 'SCHEDULE' ? 'SCHEDULE' : order.serviceType === 'DROP_OFF' ? 'DROP OFF' : 'ON SITE';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Back Button & Title */}
      <div>
        <button
          onClick={() => navigate('/mitra/orders')}
          className="btn mb-4"
          style={{ background: 'transparent', padding: 0, color: '#888', fontWeight: 800, fontSize: '0.75rem' }}
        >
          <ArrowLeft size={16} className="mr-2" /> KEMBALI KE ORDER MANAGEMENT
        </button>
        <div className="flex justify-between items-start gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="badge" style={{ background: '#000', color: '#fff', padding: '4px 12px' }}>ORDER {order.ticketId}</span>
              {getStatusBadge(order.status)}
              <span className="badge badge-progress">{serviceTypeLabel}</span>
            </div>
            <h1 style={{ border: 'none', margin: 0, padding: 0, fontSize: '1.4rem' }}>
              {order.vehicle?.brand} {order.vehicle?.model} — {order.vehicle?.plateNumber}
            </h1>
            <p className="soft-label" style={{ margin: '4px 0 0' }}>
              Customer: {order.customer?.name} ({order.customer?.phone})
            </p>
          </div>
          {/* Context-sensitive top action */}
          <div>
            {order.status === 'PENDING' && (
              <button className="btn btn-primary" onClick={handleConfirmOrder} disabled={actionLoading}>
                <CheckCircle size={16} /> Konfirmasi Order
              </button>
            )}
            {(order.status === 'RECEIVED_AT_WORKSHOP' || order.status === 'RECEIVED_BY_MITRA') && (
              <button className="btn btn-primary" onClick={handleStartInspection} disabled={actionLoading}>
                <Wrench size={16} /> Mulai Inspeksi
              </button>
            )}
            {order.status === 'READY_FOR_PICKUP' && order.serviceType === 'PICKUP_DELIVERY' && (
              <button className="btn btn-primary" onClick={() => setShowDriverModal(true)} disabled={actionLoading}>
                <Truck size={16} /> Assign Driver Pengantaran
              </button>
            )}
            {order.status === 'READY_FOR_PICKUP' && order.serviceType === 'DROP_OFF' && (
              <button className="btn btn-primary" onClick={handleFinishService} disabled={actionLoading}>
                <CheckCircle size={16} /> Selesai (Customer Ambil)
              </button>
            )}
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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '24px' }}>
        {/* ── LEFT COLUMN ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* ── SECTION 1: Order Summary ── */}
          <div className="card" style={{ border: '2px solid #000' }}>
            <h3 style={{ fontSize: '0.85rem', marginBottom: 16, borderBottom: '2px solid #eee', paddingBottom: 10 }}>
              RINGKASAN ORDER
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="soft-info-box">
                <div className="soft-label mb-1">Customer</div>
                <div style={{ fontWeight: 800 }}>{order.customer?.name}</div>
                <div style={{ color: 'var(--brand-primary)', fontWeight: 700, fontSize: '0.8rem' }}>{order.customer?.phone}</div>
              </div>
              <div className="soft-info-box">
                <div className="soft-label mb-1">Kendaraan</div>
                <div style={{ fontWeight: 800 }}>{order.vehicle?.brand} {order.vehicle?.model}</div>
                <div style={{ fontWeight: 700 }}>{order.vehicle?.plateNumber}</div>
              </div>
              <div className="soft-info-box">
                <div className="soft-label mb-1">Tipe Layanan</div>
                <div className="flex items-center gap-2">
                  {order.serviceType === 'PICKUP_DELIVERY' ? <Truck size={14} /> : <Navigation size={14} />}
                  <span style={{ fontWeight: 800 }}>{serviceTypeLabel}</span>
                </div>
              </div>
              <div className="soft-info-box">
                <div className="soft-label mb-1">Total Biaya</div>
                <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
                  Rp {order.totalPrice?.toLocaleString('id-ID') || '0'}
                </div>
              </div>
            </div>
            {order.complaint && (
              <div className="mt-4 p-3" style={{ background: '#fff7ed', borderRadius: 'var(--radius-sm)', border: '1px solid #fed7aa' }}>
                <div className="soft-label mb-1">Keluhan Customer</div>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{order.complaint}</div>
              </div>
            )}
          </div>

          {/* ── SECTION 2: Jobs & Assignment ── */}
          <div className="card" style={{ border: '2px solid #000' }}>
            <div className="flex justify-between items-center mb-4">
              <h3 style={{ fontSize: '0.85rem', margin: 0 }}>ASSIGN JOBS & PEKERJAAN</h3>
              {jobs.length === 0 && order.status !== 'PENDING' && (
                <button className="btn btn-primary" style={{ fontSize: '0.7rem', padding: '6px 12px' }}
                  onClick={() => {
                    // Pre-fill assignment map with order items
                    const map: Record<string, string> = {};
                    order.items?.forEach(item => { map[item.id] = ''; });
                    setAssignmentMap(map);
                    setShowAssignModal(true);
                  }}
                  disabled={actionLoading}
                >
                  <Plus size={14} /> ASSIGN JOBS
                </button>
              )}
            </div>

            {jobs.length === 0 ? (
              <div className="p-10 text-center" style={{ background: '#f9f9f9', border: '1px dashed #ccc' }}>
                <ClipboardList size={32} color="#ccc" className="mx-auto mb-2" />
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#aaa' }}>BELUM ADA JOB DIBUAT</p>
                {order.status === 'INSPECTING' && (
                  <button className="btn btn-primary mt-3" onClick={() => {
                    const map: Record<string, string> = {};
                    order.items?.forEach(item => { map[item.id] = ''; });
                    setAssignmentMap(map);
                    setShowAssignModal(true);
                  }}>
                    ASSIGN MEKANIK SEKARANG
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {jobs.map(job => (
                  <div key={job.id} className="p-4 flex justify-between items-center flex-wrap gap-3"
                    style={{ background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)', borderLeft: '4px solid var(--info)' }}>
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>{job.orderItem?.item?.name}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                        Mekanik: <strong style={{ color: 'var(--text-primary)' }}>{job.mechanic?.name || '-'}</strong>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        {getJobStatusBadge(job.status)}
                        {job.startedAt && (
                          <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                            <Clock size={10} style={{ verticalAlign: -1 }} /> {new Date(job.startedAt).toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                        {job.completedAt && (
                          <span style={{ fontSize: '0.6rem', color: 'var(--success)' }}>
                            <CheckCircle size={10} style={{ verticalAlign: -1 }} /> Selesai {new Date(job.completedAt).toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {job.status === 'TODO' && (
                        <button className="btn btn-secondary" style={{ padding: '4px 10px', fontSize: '0.65rem' }}
                          onClick={() => handleUpdateJobStatus(job.id, 'IN_PROGRESS')}>
                          MULAI
                        </button>
                      )}
                      {job.status === 'IN_PROGRESS' && (
                        <button className="btn btn-primary" style={{ padding: '4px 10px', fontSize: '0.65rem', background: 'var(--success)', borderColor: 'var(--success)' }}
                          onClick={() => handleUpdateJobStatus(job.id, 'DONE')}>
                          <CheckCircle size={12} /> SELESAI
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {allJobsDone && jobs.length > 0 && (order.status === 'IN_PROGRESS' || order.status === 'COMPLETED') && (
                  <button className="btn btn-primary btn-full mt-2" style={{ padding: '14px', background: 'var(--success)', borderColor: 'var(--success)' }}
                    onClick={handleFinishService} disabled={actionLoading}>
                    <CheckCircle size={16} /> SEMUA JOB SELESAI — SELESAIKAN SERVIS
                  </button>
                )}
              </div>
            )}
          </div>

          {/* ── SECTION 3: Photo Documentation ── */}
          <div className="card" style={{ border: '2px solid #000' }}>
            <div className="flex justify-between items-center mb-4">
              <h3 style={{ fontSize: '0.85rem', margin: 0 }}>DOKUMENTASI FOTO</h3>
              <button className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '6px 12px' }}
                onClick={() => { setShowPhotoModal(true); setPhotoType('BEFORE'); }} disabled={actionLoading}>
                <Camera size={14} /> UPLOAD FOTO
              </button>
            </div>

            {/* Photo status checklist */}
            <div className="flex gap-4 mb-4" style={{ fontSize: '0.7rem', fontWeight: 700 }}>
              <div className={`flex items-center gap-1 ${hasBeforePhoto ? 'text-success' : 'text-muted'}`}>
                {hasBeforePhoto ? <CheckCircle size={14} /> : <AlertCircle size={14} />} BEFORE
              </div>
              <div className={`flex items-center gap-1 ${hasAfterPhoto ? 'text-success' : 'text-muted'}`}>
                {hasAfterPhoto ? <CheckCircle size={14} /> : <AlertCircle size={14} />} AFTER
              </div>
            </div>

            {photos.length === 0 ? (
              <div className="p-6 text-center" style={{ background: '#f9f9f9', border: '1px dashed #ccc' }}>
                <ImageIcon size={32} color="#ccc" className="mx-auto mb-2" />
                <p style={{ fontSize: '0.7rem', fontWeight: 700, color: '#aaa' }}>BELUM ADA FOTO DIUPLOAD</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '10px' }}>
                {photos.map(photo => (
                  <div key={photo.id} style={{ position: 'relative', borderRadius: 'var(--radius-sm)', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                    <img
                      src={photoBaseUrl + photo.photoUrl}
                      alt={photo.type}
                      style={{ width: '100%', height: 120, objectFit: 'cover' }}
                    />
                    <div style={{
                      position: 'absolute', top: 0, left: 0, right: 0,
                      padding: '4px 6px', background: 'rgba(0,0,0,0.7)', color: '#fff',
                      fontSize: '0.55rem', fontWeight: 800, textAlign: 'center',
                    }}>
                      {getPhotoTypeLabel(photo.type)}
                    </div>
                    {photo.notes && (
                      <div style={{ padding: '4px 6px', fontSize: '0.6rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                        {photo.notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── SECTION 4: Approvals ── */}
          <div className="card" style={{ border: '2px solid #000' }}>
            <div className="flex justify-between items-center mb-4">
              <h3 style={{ fontSize: '0.85rem', margin: 0 }}>APPROVAL & PERSETUJUAN</h3>
              <button className="btn btn-primary" style={{ fontSize: '0.7rem', padding: '6px 12px' }}
                onClick={() => {
                  setShowApprovalModal(true);
                  if (order.items?.length > 0) {
                    setApprovalForm(prev => ({ ...prev, orderItemId: order.items![0].id }));
                  }
                }} disabled={actionLoading}>
                <FileText size={14} /> BUAT APPROVAL
              </button>
            </div>

            {approvals.length === 0 ? (
              <div className="p-6 text-center" style={{ background: '#f9f9f9', border: '1px dashed #ccc' }}>
                <FileText size={32} color="#ccc" className="mx-auto mb-2" />
                <p style={{ fontSize: '0.7rem', fontWeight: 700, color: '#aaa' }}>BELUM ADA APPROVAL</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {approvals.map(app => (
                  <div key={app.id} className="p-4" style={{
                    background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)',
                    borderLeft: `4px solid ${app.status === 'APPROVED' ? 'var(--success)' : app.status === 'REJECTED' ? 'var(--danger)' : 'var(--warning)'}`,
                  }}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>{app.title}</div>
                        {app.orderItem?.item?.name && (
                          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                            Item: {app.orderItem.item.name}
                          </div>
                        )}
                      </div>
                      {getApprovalStatusBadge(app.status)}
                    </div>
                    {app.description && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: 6 }}>{app.description}</div>
                    )}
                    <div style={{ fontWeight: 800, fontSize: '0.9rem', marginBottom: 4 }}>
                      +Rp {app.additionalPrice?.toLocaleString('id-ID')}
                    </div>
                    {app.photoUrl && (
                      <img
                        src={photoBaseUrl + app.photoUrl}
                        alt="issue"
                        style={{ width: '100%', maxHeight: 160, objectFit: 'cover', borderRadius: 'var(--radius-sm)', marginTop: 6 }}
                      />
                    )}
                    {app.customerNote && (
                      <div className="mt-2 p-2" style={{ background: '#fff', borderRadius: 'var(--radius-sm)', fontSize: '0.7rem', fontWeight: 600, color: 'var(--danger)' }}>
                        Catatan Customer: {app.customerNote}
                      </div>
                    )}
                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: 6 }}>
                      Diajukan: {new Date(app.requestedAt).toLocaleString('id-ID')}
                      {app.respondedAt && ` • Direspon: ${new Date(app.respondedAt).toLocaleString('id-ID')}`}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT COLUMN: Actions & Info ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Operational Actions */}
          <div className="card" style={{ border: '3px solid #000', position: 'sticky', top: 24 }}>
            <h3 style={{ fontSize: '0.85rem', marginBottom: 16 }}>AKSI & STATUS</h3>
            <div className="flex flex-col gap-3">
              {/* Diagnosis Section */}
              {order.status === 'INSPECTING' && (
                <div>
                  <button className="btn btn-secondary btn-full" style={{ fontSize: '0.7rem', padding: '8px' }}
                    onClick={() => setIsDiagnosing(!isDiagnosing)}>
                    <Wrench size={14} /> {order.diagnosis ? 'UPDATE DIAGNOSA' : 'INPUT DIAGNOSA'}
                  </button>
                </div>
              )}

              {isDiagnosing && (
                <div className="p-4 rounded" style={{ background: '#f4f4f4', border: '2px solid #000' }}>
                  <div className="input-group">
                    <label>HASIL DIAGNOSA</label>
                    <textarea className="input-field" placeholder="Contoh: Kampas rem aus..."
                      rows={2} value={diagnosis} onChange={e => setDiagnosis(e.target.value)}
                      style={{ fontWeight: 600 }} />
                  </div>
                  <div className="input-group">
                    <label>CATATAN INSPEKSI</label>
                    <textarea className="input-field" placeholder="Bodi lecet, lampu depan mati..."
                      rows={2} value={inspectionNotes} onChange={e => setInspectionNotes(e.target.value)}
                      style={{ fontWeight: 600 }} />
                  </div>
                  <div className="flex gap-2">
                    <button className="btn btn-primary" style={{ fontSize: '0.7rem' }}
                      onClick={handleInputDiagnosis} disabled={actionLoading}>
                      SIMPAN
                    </button>
                    <button className="btn btn-secondary" style={{ fontSize: '0.7rem' }}
                      onClick={() => setIsDiagnosing(false)}>BATAL</button>
                  </div>
                </div>
              )}

              {/* Diagnosis Result */}
              {order.diagnosis && !isDiagnosing && (
                <div className="p-4 rounded" style={{ background: 'var(--brand-glow)', border: '2px solid var(--brand-primary)' }}>
                  <div style={{ fontWeight: 900, color: 'var(--brand-primary)', fontSize: '0.65rem', marginBottom: 4 }}>DIAGNOSA:</div>
                  <div style={{ fontWeight: 800, fontSize: '0.85rem', lineHeight: 1.3 }}>{order.diagnosis.toUpperCase()}</div>
                  {order.inspectionNotes && (
                    <div style={{ fontSize: '0.7rem', color: '#444', fontWeight: 600, borderTop: '1px solid rgba(0,0,0,0.1)', paddingTop: 6, marginTop: 6 }}>
                      NOTE: {order.inspectionNotes}
                    </div>
                  )}
                </div>
              )}

              {/* Add Extra Items */}
              <button className="btn btn-secondary btn-full" style={{ fontSize: '0.7rem', padding: '8px' }}
                onClick={() => setIsAddingItem(true)}>
                <Plus size={14} /> TAMBAH ITEM SERVIS
              </button>

              {/* Upload Photo quick actions */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <button className="btn btn-secondary" style={{ fontSize: '0.65rem', padding: '7px 6px' }}
                  onClick={() => { setShowPhotoModal(true); setPhotoType('BEFORE'); }}>
                  <Camera size={12} /> BEFORE
                </button>
                <button className="btn btn-secondary" style={{ fontSize: '0.65rem', padding: '7px 6px' }}
                  onClick={() => { setShowPhotoModal(true); setPhotoType('AFTER'); }}>
                  <Camera size={12} /> AFTER
                </button>
              </div>

              {/* Driver Section */}
              {order.driver && (
                <div className="p-3 rounded" style={{ background: '#000', color: '#fff' }}>
                  <div style={{ fontSize: '0.6rem', fontWeight: 700, opacity: 0.7 }}>DRIVER / MEKANIK</div>
                  <div style={{ fontWeight: 900, fontSize: '0.85rem', marginTop: 2 }}>{order.driver.name.toUpperCase()}</div>
                  <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>{order.driver.phone}</div>
                </div>
              )}

              {/* Pickup Info */}
              {order.serviceType === 'PICKUP_DELIVERY' && order.pickupAddress && (
                <div className="p-3 rounded" style={{ background: '#fff7ed', border: '1px solid #fed7aa' }}>
                  <div style={{ fontSize: '0.6rem', fontWeight: 700, color: '#c2410c', marginBottom: 3 }}>ALAMAT PICKUP</div>
                  <div className="flex items-start gap-1" style={{ fontWeight: 700, fontSize: '0.75rem' }}>
                    <MapPin size={12} className="mt-1" style={{ flexShrink: 0 }} />
                    <span>{order.pickupAddress}</span>
                  </div>
                </div>
              )}

              {/* Customer Contact */}
              <div style={{ borderTop: '2px solid #eee', paddingTop: 14 }}>
                <div style={{ fontSize: '0.65rem', fontWeight: 800, color: '#888', marginBottom: 4 }}>KONTAK CUSTOMER</div>
                <div style={{ fontWeight: 900 }}>{order.customer?.name?.toUpperCase()}</div>
                <a
                  href={`https://wa.me/${order.customer?.phone}`}
                  target="_blank" rel="noreferrer"
                  className="btn btn-secondary btn-full mt-2"
                  style={{ padding: '8px', fontSize: '0.7rem' }}
                >
                  <Send size={14} /> HUBUNGI VIA WHATSAPP
                </a>
              </div>
            </div>
          </div>

          {/* Price Summary */}
          <div className="card" style={{ border: '2px solid #000' }}>
            <h3 style={{ fontSize: '0.85rem', marginBottom: 12, borderBottom: '2px solid #eee', paddingBottom: 8 }}>
              RINCIAN BIAYA
            </h3>
            {order.items?.map(item => (
              <div key={item.id} className="flex justify-between items-center py-2" style={{ borderBottom: '1px solid #f0f0f0' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                  {item.item?.name}
                  <span className="badge ml-2" style={{ fontSize: '0.6rem', background: '#eee' }}>{item.item?.type}</span>
                </div>
                <div style={{ fontWeight: 800, fontSize: '0.8rem' }}>Rp {item.priceSnapshot?.toLocaleString('id-ID')}</div>
              </div>
            ))}
            <div className="flex justify-between items-center py-2" style={{ borderBottom: '1px solid #f0f0f0' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>Biaya Layanan</div>
              <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Rp {order.serviceCost?.toLocaleString('id-ID') || '0'}
              </div>
            </div>
            <div className="flex justify-between items-center py-2" style={{ borderBottom: '1px solid #f0f0f0' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>Biaya Antar/Jemput</div>
              <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Rp {order.deliveryFee?.toLocaleString('id-ID') || '0'}
              </div>
            </div>
            <div className="flex justify-between items-center pt-3 mt-1" style={{ borderTop: '3px solid #000' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 900, color: '#888' }}>TOTAL</div>
              <div style={{ fontSize: '1.3rem', fontWeight: 900, color: '#000' }}>
                Rp {order.totalPrice?.toLocaleString('id-ID')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── MODAL: Assign Jobs ── */}
      {showAssignModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div className="card" style={{ maxWidth: '550px', width: '100%', position: 'relative', border: '3px solid #000' }}>
            <button style={{ position: 'absolute', top: 14, right: 14, background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => setShowAssignModal(false)}><X size={24} /></button>
            <h2 style={{ fontSize: '1.15rem', borderBottom: '3px solid #000', paddingBottom: 10, marginBottom: 20 }}>
              ASSIGN MEKANIK KE ITEM
            </h2>

            <div className="flex flex-col gap-4" style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {order.items?.map(item => (
                <div key={item.id} className="p-3" style={{ background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontWeight: 800, fontSize: '0.8rem', marginBottom: 8 }}>{item.item?.name}</div>
                  <div className="input-group mb-0">
                    <select
                      className="input-field"
                      value={assignmentMap[item.id] || ''}
                      onChange={(e) => setAssignmentMap(prev => ({ ...prev, [item.id]: e.target.value }))}
                      style={{ fontWeight: 700, height: 42, fontSize: '0.75rem' }}
                    >
                      <option value="">-- PILIH MEKANIK --</option>
                      {mechanics.map(m => (
                        <option key={m.id} value={m.id}>{m.name.toUpperCase()} ({m.phone})</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3 mt-6">
              <button className="btn btn-primary flex-1" onClick={handleAssignJobs} disabled={actionLoading} style={{ padding: '14px' }}>
                <UserCheck size={16} /> {actionLoading ? 'MENYIMPAN...' : 'KONFIRMASI ASSIGNMENT'}
              </button>
              <button className="btn btn-secondary" onClick={() => setShowAssignModal(false)} style={{ padding: '14px' }}>
                BATAL
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: Photo Upload ── */}
      {showPhotoModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div className="card" style={{ maxWidth: '480px', width: '100%', position: 'relative', border: '3px solid #000' }}>
            <button style={{ position: 'absolute', top: 14, right: 14, background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => { setShowPhotoModal(false); setPhotoFile(null); setPhotoNotes(''); }}><X size={24} /></button>
            <h2 style={{ fontSize: '1.15rem', borderBottom: '3px solid #000', paddingBottom: 10, marginBottom: 20 }}>
              UPLOAD FOTO — {getPhotoTypeLabel(photoType)}
            </h2>

            <div className="flex flex-col gap-4">
              <div className="input-group">
                <label>TIPE FOTO</label>
                <select className="input-field" value={photoType}
                  onChange={(e) => setPhotoType(e.target.value as 'BEFORE' | 'AFTER' | 'ISSUE')}
                  style={{ fontWeight: 700 }}>
                  <option value="BEFORE">BEFORE (Sebelum Servis)</option>
                  <option value="AFTER">AFTER (Setelah Servis)</option>
                  <option value="ISSUE">ISSUE (Kerusakan)</option>
                </select>
              </div>
              <div className="input-group">
                <label>FILE FOTO</label>
                <input type="file" className="input-field" accept="image/*"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} />
              </div>
              <div className="input-group">
                <label>CATATAN (OPSIONAL)</label>
                <input type="text" className="input-field" placeholder="Deskripsi foto..."
                  value={photoNotes} onChange={e => setPhotoNotes(e.target.value)} />
              </div>
              <button className="btn btn-primary btn-full" onClick={handleUploadPhoto} disabled={actionLoading || !photoFile} style={{ padding: '14px' }}>
                <Upload size={16} /> {actionLoading ? 'MENGUPLOAD...' : 'UPLOAD FOTO'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: Create Approval ── */}
      {showApprovalModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div className="card" style={{ maxWidth: '520px', width: '100%', position: 'relative', border: '3px solid #000' }}>
            <button style={{ position: 'absolute', top: 14, right: 14, background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => { setShowApprovalModal(false); setApprovalFile(null); }}><X size={24} /></button>
            <h2 style={{ fontSize: '1.15rem', borderBottom: '3px solid #000', paddingBottom: 10, marginBottom: 20 }}>
              BUAT PERSETUJUAN TAMBAHAN
            </h2>

            <div className="flex flex-col gap-4">
              <div className="input-group">
                <label>ITEM TERKAIT</label>
                <select className="input-field" value={approvalForm.orderItemId}
                  onChange={e => setApprovalForm(prev => ({ ...prev, orderItemId: e.target.value }))}
                  style={{ fontWeight: 700 }}>
                  <option value="">-- PILIH ITEM --</option>
                  {order.items?.map(item => (
                    <option key={item.id} value={item.id}>{item.item?.name} ({item.item?.type})</option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>JUDUL APPROVAL</label>
                <input type="text" className="input-field" placeholder="Contoh: Ganti Kampas Rem"
                  value={approvalForm.title} onChange={e => setApprovalForm(prev => ({ ...prev, title: e.target.value }))}
                  style={{ fontWeight: 700 }} />
              </div>
              <div className="input-group">
                <label>DESKRIPSI</label>
                <textarea className="input-field" placeholder="Penjelasan kenapa perlu diganti..."
                  rows={2} value={approvalForm.description}
                  onChange={e => setApprovalForm(prev => ({ ...prev, description: e.target.value }))}
                  style={{ fontWeight: 600 }} />
              </div>
              <div className="input-group">
                <label>HARGA TAMBAHAN (Rp)</label>
                <input type="number" className="input-field" placeholder="150000"
                  value={approvalForm.additionalPrice}
                  onChange={e => setApprovalForm(prev => ({ ...prev, additionalPrice: e.target.value }))}
                  style={{ fontWeight: 700 }} />
              </div>
              <div className="input-group">
                <label>FOTO KERUSAKAN (OPSIONAL)</label>
                <input type="file" className="input-field" accept="image/*"
                  onChange={(e) => setApprovalFile(e.target.files?.[0] || null)} />
              </div>
              <button className="btn btn-primary btn-full" onClick={handleCreateApproval} disabled={actionLoading} style={{ padding: '14px' }}>
                <Send size={16} /> {actionLoading ? 'MENGIRIM...' : 'AJUKAN PERSETUJUAN'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: Driver Assignment ── */}
      {showDriverModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div className="card" style={{ maxWidth: '460px', width: '100%', position: 'relative', border: '3px solid #000' }}>
            <button style={{ position: 'absolute', top: 14, right: 14, background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => { setShowDriverModal(false); setSelectedDriverId(''); }}><X size={24} /></button>
            <h2 style={{ fontSize: '1.15rem', borderBottom: '3px solid #000', paddingBottom: 10, marginBottom: 20 }}>
              ASSIGN DRIVER PENGANTARAN
            </h2>

            <div className="flex flex-col gap-4">
              <div className="input-group">
                <label>PILIH DRIVER</label>
                <select className="input-field" value={selectedDriverId}
                  onChange={e => setSelectedDriverId(e.target.value)}
                  style={{ fontWeight: 700, height: 48 }}>
                  <option value="">-- PILIH DRIVER --</option>
                  {mechanics.map(m => (
                    <option key={m.id} value={m.id}>{m.name.toUpperCase()} ({m.phone})</option>
                  ))}
                </select>
              </div>
              <button className="btn btn-primary btn-full" onClick={handleAssignDriver}
                disabled={!selectedDriverId || actionLoading} style={{ padding: '14px' }}>
                <Truck size={16} /> {actionLoading ? 'MENUGASKAN...' : 'KONFIRMASI PENUGASAN'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: Add Extra Items ── */}
      {isAddingItem && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '20px' }}>
          <div className="card" style={{ maxWidth: '600px', width: '100%', position: 'relative', border: '3px solid #000' }}>
            <button style={{ position: 'absolute', top: 14, right: 14, background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => { setIsAddingItem(false); setSelectedItems([]); }}><X size={24} /></button>
            <h2 style={{ fontSize: '1.15rem', borderBottom: '3px solid #000', paddingBottom: 10, marginBottom: 20 }}>
              TAMBAH JASA / SPAREPART
            </h2>

            <div style={{ maxHeight: '400px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: 20 }}>
              {catalog.map(cat => (
                <label key={cat.id} className="flex items-center gap-3 p-3" style={{ border: '2px solid #eee', borderRadius: 'var(--radius-sm)', cursor: 'pointer' }}>
                  <input type="checkbox" checked={selectedItems.includes(cat.id)}
                    onChange={(e) => {
                      if (e.target.checked) setSelectedItems([...selectedItems, cat.id]);
                      else setSelectedItems(selectedItems.filter(sid => sid !== cat.id));
                    }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>{cat.name.toUpperCase()}</div>
                    <div style={{ fontSize: '0.65rem', color: '#888', fontWeight: 700 }}>{cat.type} • {cat.mitraId ? 'BENGKEL' : 'GLOBAL'}</div>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>Rp {cat.price.toLocaleString('id-ID')}</div>
                </label>
              ))}
            </div>

            <button className="btn btn-primary btn-full" onClick={handleAddExtraItems}
              disabled={selectedItems.length === 0 || actionLoading} style={{ padding: '14px' }}>
              <Send size={16} /> AJUKAN TAMBAHAN KE CUSTOMER
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetail;
