import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapPin, Phone, User, Navigation, CheckCircle, Package, AlertCircle, Bell, Clock, Truck } from 'lucide-react';

const DriverDashboard = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchJobs = async () => {
    try {
      const res = await axios.get('/user/orders');
      // All statuses where the driver is still "owning" the task
      const activeStatuses = [
        'DRIVER_ASSIGNED', 'ARRIVED_AT_PICKUP', 'AT_MITRA', 
        'IN_PROGRESS', 'WAITING_APPROVAL', 'COMPLETED', 'DELIVERING'
      ];
      setJobs(res.data.data.filter((o: any) => activeStatuses.includes(o.status)));
    } catch (err) {
      console.error('Failed to fetch driver jobs', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
    // Poll for new tasks every 30 seconds
    const interval = setInterval(fetchJobs, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (orderId: string, currentStatus: string) => {
    let nextStatus = '';
    let confirmMsg = '';

    if (currentStatus === 'DRIVER_ASSIGNED') {
      nextStatus = 'ARRIVED_AT_PICKUP';
      confirmMsg = 'Konfirmasi Anda sudah tiba di lokasi penjemputan customer?';
    } else if (currentStatus === 'ARRIVED_AT_PICKUP') {
      nextStatus = 'AT_MITRA';
      confirmMsg = 'Konfirmasi motor sudah Anda terima dan sekarang sudah tiba di Bengkel?';
    } else if (currentStatus === 'COMPLETED') {
      nextStatus = 'DELIVERING';
      confirmMsg = 'Mulai antar motor kembali ke pelanggan?';
    } else if (currentStatus === 'DELIVERING') {
      nextStatus = 'FINISHED';
      confirmMsg = 'Konfirmasi motor sudah diterima kembali oleh pelanggan?';
    }

    if (nextStatus && !window.confirm(confirmMsg)) return;

    try {
      await axios.patch(`/user/orders/${orderId}/driver-status`, { status: nextStatus });
      alert('Status berhasil diperbarui!');
      fetchJobs();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal update status');
    }
  };

  const pickupTasks = jobs.filter(j => j.status === 'DRIVER_ASSIGNED' || j.status === 'ARRIVED_AT_PICKUP');
  const inWorkshopTasks = jobs.filter(j => j.status === 'AT_MITRA' || j.status === 'IN_PROGRESS' || j.status === 'WAITING_APPROVAL');
  const deliveryTasks = jobs.filter(j => j.status === 'COMPLETED' || j.status === 'DELIVERING');

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 style={{ borderBottom: '3px solid #000', margin: 0, paddingBottom: '10px' }}>PANEL PETUGAS LAPANGAN</h1>
        <p style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginTop: '8px' }}>
          Tanggung jawab tugas Anda dari penjemputan hingga unit diterima kembali oleh pelanggan
        </p>
      </div>

      {isLoading ? (
        <p style={{ fontWeight: 800 }}>MEMUAT DATA TUGAS...</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
          
          {/* PHASE 1: PICKUP */}
          <section>
            <div className="flex items-center gap-2 mb-4">
               <Bell size={20} color={pickupTasks.length > 0 ? '#ff5e00' : '#888'} />
               <h2 style={{ fontSize: '1.1rem', margin: 0, border: 'none' }}>TAHAP 1: PENJEMPUTAN UNIT</h2>
               {pickupTasks.length > 0 && <span className="badge badge-danger" style={{ borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>{pickupTasks.length}</span>}
            </div>

            {pickupTasks.length === 0 ? (
              <div className="card text-center py-10" style={{ border: '2px dashed #ccc', background: '#f9f9f9' }}>
                <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#999' }}>TIDAK ADA TUGAS PENJEMPUTAN</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {pickupTasks.map(job => (
                  <div key={job.id} className="card" style={{ border: `3px solid ${job.status === 'ARRIVED_AT_PICKUP' ? 'var(--success)' : '#ff5e00'}`, background: job.status === 'ARRIVED_AT_PICKUP' ? '#f6fff9' : '#fff9f5' }}>
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-2">
                        {job.status === 'ARRIVED_AT_PICKUP' ? <CheckCircle size={18} color="var(--success)" /> : <AlertCircle size={18} color="#ff5e00" />}
                        <span style={{ fontWeight: 900, fontSize: '1.1rem' }}>{job.ticketId}</span>
                      </div>
                      <div className="badge" style={{ background: job.status === 'ARRIVED_AT_PICKUP' ? 'var(--success)' : '#ff5e00', color: '#fff' }}>
                        {job.status === 'ARRIVED_AT_PICKUP' ? 'SUDAH DI LOKASI' : 'JEMPUT SEKARANG'}
                      </div>
                    </div>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                       <div>
                          <div style={{ fontSize: '0.65rem', fontWeight: 900, color: '#888' }}>LOKASI PELANGGAN</div>
                          <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{job.customer?.name.toUpperCase()}</div>
                          <div style={{ fontSize: '0.8rem', fontWeight: 700, marginTop: '4px' }}>{job.pickupAddress}</div>
                       </div>
                       <div>
                          <div style={{ fontSize: '0.65rem', fontWeight: 900, color: '#888' }}>UNIT MOTOR</div>
                          <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{job.vehicle?.plateNumber}</div>
                          <div style={{ fontSize: '0.8rem', color: '#666', fontWeight: 600 }}>{job.vehicle?.brand} - {job.vehicle?.model}</div>
                       </div>
                    </div>

                    <div className="flex gap-3">
                      {job.status === 'DRIVER_ASSIGNED' ? (
                        <button 
                          className="btn btn-primary flex-1" 
                          style={{ padding: '12px', fontWeight: 900 }}
                          onClick={() => handleUpdateStatus(job.id, job.status)}
                        >
                          SAYA SUDAH DI LOKASI PENJEMPUTAN
                        </button>
                      ) : (
                        <button 
                          className="btn flex-1" 
                          style={{ padding: '12px', fontWeight: 900, background: 'var(--success)', color: '#fff', border: 'none' }}
                          onClick={() => handleUpdateStatus(job.id, job.status)}
                        >
                          UNIT DITERIMA & TIBA DI BENGKEL
                        </button>
                      )}
                      <a 
                        href={`https://wa.me/${job.customer?.phone}`} 
                        target="_blank" rel="noreferrer"
                        className="btn btn-secondary"
                        style={{ padding: '12px' }}
                      >
                        <Phone size={18} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* PHASE 2: AT WORKSHOP (MONITORING) */}
          <section>
            <div className="flex items-center gap-2 mb-4">
               <Clock size={20} color="#888" />
               <h2 style={{ fontSize: '1.1rem', margin: 0, border: 'none', color: '#888' }}>TAHAP 2: PROSES DI BENGKEL (MONITORING)</h2>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
               {inWorkshopTasks.length === 0 ? (
                 <p style={{ fontSize: '0.75rem', color: '#aaa', fontStyle: 'italic' }}>Tidak ada motor pengerjaan Anda di bengkel.</p>
               ) : (
                 inWorkshopTasks.map(job => (
                   <div key={job.id} style={{ background: '#eee', padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid #ddd' }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: '0.8rem' }}>{job.ticketId} - {job.vehicle?.plateNumber}</div>
                        <div style={{ fontSize: '0.6rem', color: '#666', fontWeight: 700 }}>PEMILIK: {job.customer?.name.toUpperCase()}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="badge" style={{ background: '#888', color: '#fff', fontSize: '0.6rem' }}>
                          {job.status === 'WAITING_APPROVAL' ? 'MENUNGGU ACC BIAYA' : 'SEDANG DISERVIS'}
                        </span>
                      </div>
                   </div>
                 ))
               )}
            </div>
          </section>

          {/* PHASE 3: DELIVERY */}
          <section>
            <div className="flex items-center gap-2 mb-4">
               <Truck size={20} color="#000" />
               <h2 style={{ fontSize: '1.1rem', margin: 0, border: 'none' }}>TAHAP 3: PENGANTARAN KE PELANGGAN</h2>
            </div>

            {deliveryTasks.length === 0 ? (
              <div className="card text-center py-10" style={{ border: '2px dashed #ccc' }}>
                <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#999' }}>BELUM ADA UNIT SIAP ANTAR</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
                {deliveryTasks.map(job => (
                  <div key={job.id} className="card" style={{ border: '3px solid #000', background: '#fff' }}>
                    <div className="flex justify-between items-center mb-4">
                      <span style={{ fontWeight: 900 }}>{job.ticketId}</span>
                      <span className="badge" style={{ background: 'var(--brand-primary)', color: '#000' }}>SIAP ANTAR</span>
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
                       <div>
                          <div style={{ fontSize: '0.65rem', fontWeight: 900, color: '#888' }}>ALAMAT TUJUAN</div>
                          <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{job.pickupAddress}</div>
                       </div>
                       <div>
                          <div style={{ fontSize: '0.65rem', fontWeight: 900, color: '#888' }}>CUSTOMER</div>
                          <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{job.customer?.name.toUpperCase()} ({job.customer?.phone})</div>
                       </div>
                    </div>

                    <button 
                      className="btn btn-primary btn-full"
                      style={{ padding: '12px', fontWeight: 900 }}
                      onClick={() => handleUpdateStatus(job.id, job.status)}
                    >
                      {job.status === 'COMPLETED' ? 'MULAI ANTAR SEKARANG' : 'KONFIRMASI DITERIMA PELANGGAN'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

        </div>
      )}
    </div>
  );
};

export default DriverDashboard;
