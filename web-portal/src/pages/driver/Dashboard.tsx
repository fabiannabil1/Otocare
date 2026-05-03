import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapPin, Phone, User, Navigation, CheckCircle, Package } from 'lucide-react';

const DriverDashboard = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchJobs = async () => {
    try {
      const res = await axios.get('/user/orders'); // Driver uses the same endpoint but filtered on server or client?
      // In MVP, we filter by driverId on client if API is shared, but better if backend handles it.
      // Let's assume backend returns jobs relevant to the driver.
      setJobs(res.data.data.filter((o: any) => 
        o.status === 'DRIVER_ASSIGNED' || 
        o.status === 'READY_FOR_DELIVERY' || 
        o.status === 'DELIVERING'
      ));
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleUpdateStatus = async (orderId: string, currentStatus: string) => {
    let nextStatus = '';
    let confirmMsg = '';

    if (currentStatus === 'DRIVER_ASSIGNED') {
      nextStatus = 'IN_WORKSHOP';
      confirmMsg = 'Konfirmasi motor sudah tiba di Bengkel?';
    } else if (currentStatus === 'READY_FOR_DELIVERY') {
      nextStatus = 'DELIVERING';
      confirmMsg = 'Mulai antar motor ke pelanggan?';
    } else if (currentStatus === 'DELIVERING') {
      nextStatus = 'FINISHED';
      confirmMsg = 'Konfirmasi motor sudah diterima pelanggan?';
    }

    if (!window.confirm(confirmMsg)) return;

    try {
      await axios.patch(`/user/orders/${orderId}/driver-status`, { status: nextStatus });
      alert('Status berhasil diperbarui!');
      fetchJobs();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal update status');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-4">
        <h2>Tugas Penjemputan & Pengantaran</h2>
        <p>Daftar tugas aktif Anda hari ini.</p>
      </div>

      {isLoading ? (
        <p>Memuat tugas...</p>
      ) : jobs.length === 0 ? (
        <div className="glass-panel text-center py-5">
          <Navigation size={48} color="var(--text-muted)" className="mx-auto mb-3" />
          <h3 className="mb-2">Tidak Ada Tugas Aktif</h3>
          <p>Belum ada motor yang perlu dijemput atau diantar.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {jobs.map(job => (
            <div key={job.id} className="glass-panel" style={{ borderLeft: '4px solid var(--brand-primary)' }}>
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div style={{ fontWeight: 700 }}>{job.ticketId}</div>
                  <div className="badge badge-progress" style={{ marginTop: '4px' }}>
                    {job.status === 'DRIVER_ASSIGNED' ? 'PENJEMPUTAN' : 'PENGANTARAN'}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                   <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Plat Nomor</div>
                   <div style={{ fontWeight: 600 }}>{job.vehicle?.plateNumber}</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <div className="flex items-center gap-2 mb-1" style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                    <User size={14} color="var(--brand-primary)" /> Customer
                  </div>
                  <div style={{ fontSize: '0.875rem' }}>{job.customer?.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--brand-primary)' }}>{job.customer?.phone}</div>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1" style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                    <Package size={14} color="var(--brand-primary)" /> Bengkel Tujuan
                  </div>
                  <div style={{ fontSize: '0.875rem' }}>{job.mitra?.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{job.mitra?.address}</div>
                </div>
              </div>

              <div className="p-3 mb-4 rounded" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--glass-border)' }}>
                <div className="flex items-start gap-2">
                  <MapPin size={16} color="var(--danger)" style={{ marginTop: '2px' }} />
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {job.status === 'DRIVER_ASSIGNED' ? 'Lokasi Jemput (Customer)' : 'Lokasi Antar (Customer)'}
                    </div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{job.pickupAddress}</div>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  className="btn btn-primary btn-full"
                  onClick={() => handleUpdateStatus(job.id, job.status)}
                >
                  <CheckCircle size={18} className="mr-2" />
                  {job.status === 'DRIVER_ASSIGNED' ? 'Sudah Tiba di Bengkel' : 
                   job.status === 'READY_FOR_DELIVERY' ? 'Mulai Antar' : 'Selesai Antar'}
                </button>
                <a 
                  href={`https://wa.me/${job.customer?.phone}`} 
                  className="btn btn-secondary"
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Phone size={18} />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DriverDashboard;
