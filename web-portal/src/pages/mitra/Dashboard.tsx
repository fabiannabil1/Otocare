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
} from 'lucide-react';

const MitraDashboard = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [jobRes, profileRes] = await Promise.all([
        axios.get('/mitra/jobs'),
        axios.get('/mitra/profile'),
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
    if (!status) return <span className="badge">Status unknown</span>;
    switch (status) {
      case 'PENDING': return <span className="badge badge-warning">Menunggu Pick-up</span>;
      case 'DRIVER_ASSIGNED': return <span className="badge badge-progress">Driver menuju lokasi</span>;
      case 'ARRIVED_AT_PICKUP': return <span className="badge badge-progress">Driver di lokasi customer</span>;
      case 'AT_MITRA': return <span className="badge badge-danger">Tiba di bengkel</span>;
      case 'RECEIVED_BY_MITRA': return <span className="badge badge-success">Unit diterima</span>;
      case 'WAITING_APPROVAL': return <span className="badge badge-danger">Menunggu ACC customer</span>;
      default: return <span className="badge badge-progress">{status.replace('_', ' ')}</span>;
    }
  };

  if (isLoading) {
    return (
      <div className="soft-card soft-card-pad text-center" style={{ fontWeight: 800 }}>
        Memuat dashboard bengkel...
      </div>
    );
  }

  const isOverCapacity = profile?.currentServiceCount >= profile?.maxCapacity;
  const waitingReceiptJobs = jobs.filter(j => j.status === 'AT_MITRA');
  const activeServiceJobs = jobs.filter(j => j.status !== 'AT_MITRA');

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div>
          <div className="dashboard-eyebrow">Mitra Workshop</div>
          <h1 className="dashboard-title">Antrean Servis & Jobcard</h1>
          <p className="dashboard-subtitle">
            Kelola kapasitas bengkel, penerimaan unit, dan pekerjaan servis aktif dari satu dashboard.
          </p>
        </div>
        <Link to="/mitra/products" className="btn btn-primary">
          Kelola Katalog
        </Link>
      </section>

      <section className="dashboard-grid">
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
            <span className={`badge ${isOverCapacity ? 'badge-danger' : 'badge-success'}`} style={{ marginTop: 10 }}>
              {isOverCapacity ? 'Bengkel penuh' : 'Menerima servis'}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <button className="btn btn-secondary" style={{ width: 38, minHeight: 36, padding: 0 }} onClick={() => handleUpdateCurrentCount(1)} title="Tambah manual">
              <Plus size={16} />
            </button>
            <button className="btn btn-secondary" style={{ width: 38, minHeight: 36, padding: 0 }} onClick={() => handleUpdateCurrentCount(-1)} title="Kurang manual">
              <Minus size={16} />
            </button>
          </div>
        </div>

        <div className="soft-stat-card">
          <span className="soft-icon">
            <Users size={22} />
          </span>
          <div>
            <div className="soft-label">Antrean Aktif</div>
            <div className="soft-value">{jobs.length}</div>
            <div className="soft-label" style={{ marginTop: 6 }}>unit motor</div>
          </div>
        </div>
      </section>

      {waitingReceiptJobs.length > 0 && (
        <section className="soft-card soft-card-pad">
          <div className="flex items-center gap-3 mb-4">
            <span className="soft-icon" style={{ background: 'var(--danger)', width: 40, height: 40, flexBasis: 40 }}>
              <Package size={18} />
            </span>
            <div>
              <h2 className="soft-section-title">Validasi Penerimaan Motor</h2>
              <p style={{ margin: 0 }}>{waitingReceiptJobs.length} unit menunggu konfirmasi bengkel.</p>
            </div>
          </div>
          <div className="soft-list">
            {waitingReceiptJobs.map(job => (
              <div key={job.id} className="soft-list-card flex justify-between items-center gap-4">
                <div>
                  <span className="badge badge-danger mb-2">Kurir sudah sampai</span>
                  <div style={{ fontWeight: 800 }}>{job.ticketId} - {job.vehicle?.plateNumber}</div>
                  <div className="soft-label">{job.customer?.name}</div>
                </div>
                <button className="btn btn-primary" onClick={() => handleConfirmReceipt(job.id)}>
                  Terima Unit
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="soft-card soft-card-pad">
        <div className="flex justify-between items-center gap-3 mb-4">
          <div>
            <h2 className="soft-section-title">Pekerjaan Servis Aktif</h2>
            <p style={{ margin: 0 }}>Daftar motor pelanggan yang sedang diproses.</p>
          </div>
          <span className="badge badge-progress">{activeServiceJobs.length} jobcard</span>
        </div>

        {activeServiceJobs.length === 0 ? (
          <div className="text-center py-20">
            <Wrench size={46} color="var(--text-muted)" className="mx-auto mb-4" />
            <h3 style={{ color: 'var(--text-muted)' }}>Belum ada antrean servis</h3>
          </div>
        ) : (
          <div className="soft-list">
            {activeServiceJobs.map(job => (
              <article key={job.id} className="soft-list-card">
                <div className="flex justify-between items-start gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="soft-icon soft-icon-muted" style={{ width: 42, height: 42, flexBasis: 42 }}>
                      <CheckCircle size={18} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{job.ticketId}</div>
                      <div className="soft-label">
                        <Clock size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                        {new Date(job.createdAt).toLocaleString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                          day: 'numeric',
                          month: 'short',
                        })}
                      </div>
                    </div>
                  </div>
                  {getStatusBadge(job.status)}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14, marginBottom: 18 }}>
                  <div className="soft-info-box">
                    <div className="soft-label mb-1">Customer</div>
                    <div style={{ fontWeight: 800 }}>{job.customer?.name}</div>
                    <div style={{ color: 'var(--brand-primary)', fontWeight: 700 }}>{job.customer?.phone}</div>
                  </div>
                  <div className="soft-info-box">
                    <div className="soft-label mb-1">Kendaraan</div>
                    <div style={{ fontWeight: 800 }}>{job.vehicle?.plateNumber}</div>
                    <div style={{ color: 'var(--text-secondary)' }}>{job.vehicle?.brand} - {job.vehicle?.model}</div>
                  </div>
                </div>

                <div className="flex justify-between items-center gap-3">
                  <div className="soft-label">
                    Layanan: <strong style={{ color: 'var(--text-primary)' }}>{job.items?.length || 0} item terpilih</strong>
                  </div>
                  <Link to={`/mitra/job/${job.id}`} className="btn btn-primary">
                    Buka Jobcard <ArrowRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default MitraDashboard;
