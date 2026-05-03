import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Wrench, MapPin, User, ArrowRight, Clock } from 'lucide-react';

const MitraDashboard = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await axios.get('/mitra/jobs');
        setJobs(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchJobs();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING': return <span className="badge badge-warning">Baru / Menunggu Pick-up</span>;
      case 'DRIVER_ASSIGNED': return <span className="badge badge-progress">Driver Menuju Lokasi</span>;
      case 'WAITING_APPROVAL': return <span className="badge badge-danger">Menunggu ACC Customer</span>;
      default: return <span className="badge badge-progress">{status.replace('_', ' ')}</span>;
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-4">
        <h2>Antrean Servis Aktif</h2>
        <p>Daftar motor pelanggan yang sedang atau akan ditangani di bengkel Anda.</p>
      </div>

      {isLoading ? (
        <p>Memuat antrean...</p>
      ) : jobs.length === 0 ? (
        <div className="glass-panel text-center py-5">
          <Wrench size={48} color="var(--text-muted)" className="mx-auto mb-3" />
          <h3 className="mb-2">Belum Ada Antrean</h3>
          <p>Saat ini tidak ada motor yang sedang diservis.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {jobs.map(job => (
            <div key={job.id} className="glass-panel hover-scale" style={{ position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px', background: job.status === 'WAITING_APPROVAL' ? 'var(--danger)' : 'var(--brand-primary)' }} />
              
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center gap-2">
                  <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{job.ticketId}</span>
                  {getStatusBadge(job.status)}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                  <Clock size={14} />
                  {new Date(job.createdAt).toLocaleString('id-ID', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div className="flex items-start gap-2">
                  <User size={18} color="var(--text-muted)" style={{ marginTop: '2px' }} />
                  <div>
                    <div style={{ fontWeight: 600 }}>{job.customer?.name}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Keluhan: {job.complaint}</div>
                  </div>
                </div>
                
                <div className="flex items-start gap-2">
                  <MapPin size={18} color="var(--text-muted)" style={{ marginTop: '2px' }} />
                  <div>
                    <div style={{ fontWeight: 600 }}>Alamat Penjemputan</div>
                    <div className="truncate" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{job.pickupAddress}</div>
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Total Layanan: </span>
                  <span style={{ fontWeight: 600 }}>{job.items?.length || 0} Item</span>
                </div>
                <Link to={`/mitra/job/${job.id}`} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.875rem' }}>
                  Buka Jobcard <ArrowRight size={16} />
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
