import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, RefreshCw, Clock, Wrench, Bike, User } from 'lucide-react';

// ─────────────────── Types ───────────────────
interface Job {
  id: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  startedAt: string | null;
  completedAt: string | null;
  notes: string | null;
  createdAt: string;
  orderItem: {
    item: { id: string; name: string; price: number };
    order: {
      id: string;
      ticketId: string;
      customer: { id: string; name: string };
      vehicle: { plateNumber: string; brand: string; model: string };
    };
  };
}

// ─────────────────── Component ───────────────────
const JobHistory: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await axios.get('/mechanic/jobs', { params: { status: 'DONE' } });
        const data = res.data.data || [];
        setJobs(data);
        setFilteredJobs(data);
      } catch (err) {
        console.error('Failed to fetch job history', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchJobs();
  }, []);

  // Apply filters
  useEffect(() => {
    let result = [...jobs];

    if (dateFrom) {
      const from = new Date(dateFrom);
      from.setHours(0, 0, 0, 0);
      result = result.filter(j => j.completedAt && new Date(j.completedAt) >= from);
    }
    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      result = result.filter(j => j.completedAt && new Date(j.completedAt) <= to);
    }
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(j =>
        j.orderItem?.item?.name?.toLowerCase().includes(s) ||
        j.orderItem?.order?.ticketId?.toLowerCase().includes(s) ||
        j.orderItem?.order?.customer?.name?.toLowerCase().includes(s) ||
        j.orderItem?.order?.vehicle?.plateNumber?.toLowerCase().includes(s)
      );
    }

    setFilteredJobs(result);
  }, [jobs, dateFrom, dateTo, search]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <RefreshCw size={28} className="animate-spin" style={{ color: 'var(--brand-primary)' }} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 style={{ borderBottom: '3px solid #000', margin: 0, paddingBottom: '10px' }}>RIWAYAT PEKERJAAN</h1>
        <p style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginTop: '8px' }}>
          Semua pekerjaan yang telah diselesaikan
        </p>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr', gap: '12px', alignItems: 'end' }}>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label>DARI TANGGAL</label>
            <input
              type="date"
              className="input-field"
              value={dateFrom}
              onChange={e => setDateFrom(e.target.value)}
            />
          </div>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label>SAMPAI TANGGAL</label>
            <input
              type="date"
              className="input-field"
              value={dateTo}
              onChange={e => setDateTo(e.target.value)}
            />
          </div>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label>CARI</label>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                className="input-field"
                style={{ paddingLeft: '34px' }}
                placeholder="Ticket, service, customer, plate..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Job list */}
      {filteredJobs.length === 0 ? (
        <div className="card text-center py-10" style={{ border: '2px dashed #ccc', background: '#f9f9f9' }}>
          <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#999' }}>TIDAK ADA DATA</p>
        </div>
      ) : (
        <div className="soft-list">
          {filteredJobs.map(job => (
            <div key={job.id} className="soft-list-card" style={{ borderLeft: '4px solid var(--success)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '16px', alignItems: 'center' }}>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span style={{ fontWeight: 900, fontSize: '0.9rem' }}>{job.orderItem?.order?.ticketId}</span>
                    <span className="badge badge-success">SELESAI</span>
                  </div>

                  <div className="flex items-center gap-1 mb-1" style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                    <Wrench size={13} color="var(--text-muted)" />
                    {job.orderItem?.item?.name || '-'}
                  </div>

                  <div className="flex items-center gap-3" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                    <span className="flex items-center gap-1">
                      <User size={11} />
                      {job.orderItem?.order?.customer?.name}
                    </span>
                    <span className="flex items-center gap-1">
                      <Bike size={11} />
                      {job.orderItem?.order?.vehicle?.plateNumber}
                    </span>
                    <span className="flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                      <Clock size={11} />
                      {job.completedAt ? new Date(job.completedAt).toLocaleString('id-ID') : '-'}
                    </span>
                  </div>

                  {job.notes && (
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '4px', fontStyle: 'italic' }}>
                      Catatan: {job.notes}
                    </div>
                  )}
                </div>

                <div style={{ textAlign: 'right', fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                  {job.completedAt
                    ? `Selesai: ${new Date(job.completedAt).toLocaleDateString('id-ID')}`
                    : ''
                  }
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobHistory;
