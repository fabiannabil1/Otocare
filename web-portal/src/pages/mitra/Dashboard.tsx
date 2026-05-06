import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Wrench, MapPin, ArrowRight, Clock, 
  Users, Activity, Plus, Minus, CheckCircle, Package, AlertCircle 
} from 'lucide-react';

const MitraDashboard = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [jobRes, profileRes] = await Promise.all([
        axios.get('/mitra/jobs'),
        axios.get('/mitra/profile')
      ]);
      setJobs(jobRes.data.data || []);
      setProfile(profileRes.data.data);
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

  const handleConfirmReceipt = async (orderId: string) => {
    if (!window.confirm('Konfirmasi bahwa motor sudah Anda terima secara fisik di bengkel?')) return;
    try {
      await axios.post(`/mitra/jobs/${orderId}/confirm-receipt`);
      alert('Unit motor berhasil dikonfirmasi!');
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal konfirmasi unit');
    }
  };

  const getStatusBadge = (status: string) => {
    if (!status) return <span className="badge">Status Unknown</span>;
    switch (status) {
      case 'PENDING': return <span className="badge badge-warning">Baru / Menunggu Pick-up</span>;
      case 'DRIVER_ASSIGNED': return <span className="badge badge-progress">Driver Menuju Lokasi</span>;
      case 'ARRIVED_AT_PICKUP': return <span className="badge badge-progress">Driver di Lokasi Customer</span>;
      case 'AT_MITRA': return <span className="badge badge-danger">Tiba di Depan Bengkel</span>;
      case 'RECEIVED_BY_MITRA': return <span className="badge badge-success">Unit Diterima Bengkel</span>;
      case 'WAITING_APPROVAL': return <span className="badge badge-danger">Menunggu ACC Customer</span>;
      default: return <span className="badge badge-progress">{status.replace('_', ' ')}</span>;
    }
  };

  if (isLoading) return <div style={{ fontWeight: 800, padding: '20px', textAlign: 'center' }}>MEMUAT DASHBOARD...</div>;

  const isOverCapacity = profile?.currentServiceCount >= profile?.maxCapacity;
  const waitingReceiptJobs = jobs.filter(j => j.status === 'AT_MITRA');
  const activeServiceJobs = jobs.filter(j => j.status !== 'AT_MITRA');

  return (
    <div className="animate-fade-in">
      {/* 1. Dynamic Capacity Card */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '32px' }}>
        <div className="card" style={{ border: '3px solid #000', background: isOverCapacity ? '#fff5f5' : '#fff', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, right: 0, padding: '8px 16px', background: '#000', color: '#fff', fontSize: '0.6rem', fontWeight: 900 }}>
            SERVICE CAPACITY
          </div>
          <div className="flex items-center gap-6 p-2">
             <div style={{ background: isOverCapacity ? '#ff5e00' : '#000', color: '#fff', padding: '16px' }}>
                <Activity size={32} />
             </div>
             <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#888', textTransform: 'uppercase' }}>Status Kesibukan</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                   <span style={{ fontSize: '2.5rem', fontWeight: 900, lineHeight: 1 }}>{profile?.currentServiceCount || 0}</span>
                   <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#aaa' }}>/ {profile?.maxCapacity || 10}</span>
                </div>
                <div style={{ fontSize: '0.65rem', fontWeight: 800, color: isOverCapacity ? '#ff5e00' : '#10b981', marginTop: '4px' }}>
                   {isOverCapacity ? 'BENGKEL PENUH' : 'MENERIMA SERVIS'}
                </div>
             </div>
             <div className="flex flex-col gap-2">
                <button 
                  onClick={() => handleUpdateCurrentCount(1)}
                  style={{ border: '2px solid #000', background: '#fff', padding: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  title="Tambah Manual"
                >
                  <Plus size={16} />
                </button>
                <button 
                  onClick={() => handleUpdateCurrentCount(-1)}
                  style={{ border: '2px solid #000', background: '#fff', padding: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  title="Kurang Manual"
                >
                  <Minus size={16} />
                </button>
             </div>
          </div>
        </div>

        <div className="card" style={{ border: '3px solid #000', display: 'flex', alignItems: 'center', gap: '20px' }}>
           <div style={{ background: 'var(--brand-primary)', color: '#000', padding: '16px' }}>
              <Users size={32} />
           </div>
           <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#888', textTransform: 'uppercase' }}>Antrean Aktif</div>
              <div style={{ fontSize: '2.5rem', fontWeight: 900, lineHeight: 1 }}>{jobs.length}</div>
              <div style={{ fontSize: '0.65rem', fontWeight: 800, color: '#666', marginTop: '4px' }}>UNIT MOTOR</div>
           </div>
        </div>
      </div>

      {/* 2. LOGISTIK MASUK (VALIDASI UNIT) */}
      {waitingReceiptJobs.length > 0 && (
        <section style={{ marginBottom: '40px' }}>
           <div className="flex items-center gap-2 mb-4">
              <Package size={20} color="var(--danger)" />
              <h2 style={{ fontSize: '1.1rem', margin: 0, border: 'none', color: 'var(--danger)' }}>VALIDASI PENERIMAAN MOTOR ({waitingReceiptJobs.length})</h2>
           </div>
           <div className="flex flex-col gap-3">
              {waitingReceiptJobs.map(job => (
                <div key={job.id} style={{ background: '#000', color: '#fff', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '2px solid #000' }}>
                   <div>
                      <div style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--brand-primary)' }}>KURIR SUDAH SAMPAI DI DEPAN BENGKEL</div>
                      <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{job.ticketId} - {job.vehicle?.plateNumber} ({job.customer?.name})</div>
                   </div>
                   <button 
                     onClick={() => handleConfirmReceipt(job.id)}
                     className="btn btn-primary" 
                     style={{ padding: '8px 24px', fontSize: '0.75rem' }}
                   >
                     TERIMA UNIT & MASUKKAN WORKSHOP
                   </button>
                </div>
              ))}
           </div>
        </section>
      )}

      {/* 3. ANTREAN SERVIS */}
      <div className="mb-4">
        <h1 style={{ borderBottom: '3px solid #000', margin: 0, paddingBottom: '10px' }}>ANTREAN SERVIS & JOBCARD</h1>
        <p style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginTop: '8px' }}>
          Daftar motor pelanggan yang sedang dalam pengerjaan
        </p>
      </div>

      {activeServiceJobs.length === 0 ? (
        <div className="card text-center py-20" style={{ border: '2px dashed #ccc' }}>
          <Wrench size={48} color="#ccc" className="mx-auto mb-4" />
          <h3 style={{ color: '#999' }}>BELUM ADA ANTREAN SERVIS</h3>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {activeServiceJobs.map(job => (
            <div key={job.id} className="card" style={{ border: '2px solid #000', borderLeft: '10px solid #000' }}>
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-3">
                  <span style={{ fontWeight: 900, fontSize: '1.2rem' }}>{job.ticketId}</span>
                  {getStatusBadge(job.status)}
                </div>
                <div className="flex items-center gap-2" style={{ fontSize: '0.75rem', fontWeight: 800, color: '#666' }}>
                  <Clock size={14} />
                  {new Date(job.createdAt).toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }).toUpperCase()}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '20px' }}>
                <div style={{ background: '#f9f9f9', padding: '12px', border: '1px solid #eee' }}>
                  <div style={{ fontSize: '0.65rem', fontWeight: 900, color: '#888', textTransform: 'uppercase', marginBottom: '4px' }}>Customer</div>
                  <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{job.customer?.name?.toUpperCase()}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--brand-primary)', fontWeight: 700 }}>{job.customer?.phone}</div>
                </div>
                <div style={{ background: '#f9f9f9', padding: '12px', border: '1px solid #eee' }}>
                  <div style={{ fontSize: '0.65rem', fontWeight: 900, color: '#888', textTransform: 'uppercase', marginBottom: '4px' }}>Kendaraan</div>
                  <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{job.vehicle?.plateNumber}</div>
                  <div style={{ fontSize: '0.8rem', color: '#666', fontWeight: 600 }}>{job.vehicle?.brand} - {job.vehicle?.model}</div>
                </div>
              </div>

              <div style={{ borderTop: '2px solid #000', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 800 }}>
                  <span style={{ color: '#888' }}>LAYANAN: </span>
                  <span>{job.items?.length || 0} ITEM TERPILIH</span>
                </div>
                <Link to={`/mitra/job/${job.id}`} className="btn btn-primary" style={{ padding: '8px 24px', fontSize: '0.75rem' }}>
                  BUKA JOBCARD <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MitraDashboard;
