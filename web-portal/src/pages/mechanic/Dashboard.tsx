import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import {
  Wrench, Clock, CheckCircle, RefreshCw,
  User, Bike, FileText, Play, Flag
} from 'lucide-react';

// ─────────────────── Types ───────────────────
interface Job {
  id: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  startedAt: string | null;
  completedAt: string | null;
  notes: string | null;
  createdAt: string;
  orderItem: {
    item: { id: string; name: string; price: number; description?: string };
    order: {
      id: string;
      ticketId: string;
      status: string;
      serviceType: string;
      complaint?: string;
      customer: { id: string; name: string; phone: string };
      vehicle: { id: string; plateNumber: string; brand: string; model: string; year: number; color?: string };
      mitra: { id: string; name: string };
    };
  };
}

// ─────────────────── Helpers ───────────────────
const timeAgo = (dateStr: string | null) => {
  if (!dateStr) return '-';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'baru saja';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}j`;
  return `${Math.floor(hrs / 24)}h`;
};

const isToday = (dateStr: string | null) => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const now = new Date();
  return d.toDateString() === now.toDateString();
};

// ─────────────────── Component ───────────────────
const MechanicDashboard: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [profile, setProfile] = useState<{ name: string; managedByMitra?: { name: string } } | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      const [jobsRes, profileRes] = await Promise.all([
        axios.get('/mechanic/jobs'),
        axios.get('/mechanic/profile'),
      ]);
      setJobs(jobsRes.data.data || []);
      setProfile(profileRes.data.data);
    } catch (err) {
      console.error('Failed to fetch mechanic data', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial fetch + auto-refresh every 15s
  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 15000);
    return () => clearInterval(interval);
  }, [fetchAll]);

  // ── Actions ──
  const handleStartJob = async (jobId: string) => {
    setActionLoading(jobId);
    try {
      await axios.put(`/mechanic/jobs/${jobId}/start`);
      await fetchAll();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal memulai pekerjaan.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCompleteJob = async (jobId: string) => {
    setActionLoading(jobId);
    try {
      await axios.put(`/mechanic/jobs/${jobId}/complete`);
      await fetchAll();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menyelesaikan pekerjaan.');
    } finally {
      setActionLoading(null);
    }
  };

  // ── Categorize ──
  const todoJobs = jobs.filter(j => j.status === 'TODO');
  const inProgressJobs = jobs.filter(j => j.status === 'IN_PROGRESS');
  const doneTodayJobs = jobs.filter(j => j.status === 'DONE' && isToday(j.completedAt));
  const activeCount = todoJobs.length + inProgressJobs.length;

  // ── Job Card ──
  const renderJobCard = (job: Job, actions: React.ReactNode, borderColor: string, bgColor: string) => {
    const o = job.orderItem.order;
    return (
      <div
        className="soft-list-card"
        style={{
          borderLeft: `4px solid ${borderColor}`,
          background: bgColor,
        }}
      >
        {/* Ticket + Status */}
        <div className="flex justify-between items-center mb-2">
          <span style={{ fontWeight: 900, fontSize: '0.85rem' }}>{o.ticketId}</span>
          <span className="badge" style={{
            background: borderColor + '20',
            color: borderColor,
            fontSize: '0.62rem',
          }}>
            {job.status === 'TODO' ? 'TODO' : job.status === 'IN_PROGRESS' ? 'IN PROGRESS' : 'DONE'}
          </span>
        </div>

        {/* Service Name */}
        <div className="flex items-center gap-1 mb-1" style={{ fontSize: '0.78rem', fontWeight: 700 }}>
          <Wrench size={12} color="var(--text-muted)" />
          {job.orderItem.item?.name || 'Servis'}
        </div>

        {/* Customer */}
        <div className="flex items-center gap-1 mb-1" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
          <User size={12} />
          {o.customer?.name}
        </div>

        {/* Motor */}
        <div className="flex items-center gap-1 mb-2" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>
          <Bike size={12} />
          {o.vehicle?.plateNumber} — {o.vehicle?.brand} {o.vehicle?.model}
        </div>

        {/* Time */}
        <div className="flex items-center gap-1 mb-3" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
          <Clock size={11} />
          {job.status === 'TODO' && `Dibuat ${timeAgo(job.createdAt)}`}
          {job.status === 'IN_PROGRESS' && `Dikerjakan ${timeAgo(job.startedAt)}`}
          {job.status === 'DONE' && `Selesai ${timeAgo(job.completedAt)}`}
        </div>

        {/* Order items (complaint/diagnosis) */}
        {(o.complaint || o.serviceType) && (
          <div className="flex items-center gap-1 mb-3" style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
            <FileText size={11} />
            {o.complaint || o.serviceType}
          </div>
        )}

        {/* Actions */}
        <div>
          {actions}
        </div>
      </div>
    );
  };

  // ── Loading ──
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
      {/* Header */}
      <div className="dashboard-hero mb-6">
        <div>
          <div className="dashboard-eyebrow">MECHANIC PANEL</div>
          <h1 className="dashboard-title">Job Board</h1>
          <p className="dashboard-subtitle">
            {profile?.managedByMitra?.name ? `Bengkel ${profile.managedByMitra.name}` : ''} — {activeCount} pekerjaan aktif
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700 }}>MEKANIK</div>
            <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>{profile?.name || '-'}</div>
          </div>
          <div style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            background: activeCount > 0 ? 'var(--warning)' : 'var(--success)',
            boxShadow: `0 0 8px ${activeCount > 0 ? 'var(--warning)' : 'var(--success)'}`,
          }} />
        </div>
      </div>

      {/* Kanban Board: 3 columns */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '16px',
        alignItems: 'start',
      }}>
        {/* COLUMN 1: TODO */}
        <div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '14px',
            padding: '10px 14px',
            background: '#fff7ed',
            border: '1px solid #fed7aa',
            borderRadius: 'var(--radius-md)',
          }}>
            <Play size={16} color="#f59e0b" />
            <h3 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#c2410c' }}>
              TODO
              <span style={{ fontSize: '0.7rem', fontWeight: 600, marginLeft: '8px', color: '#9a3412' }}>
                ({todoJobs.length})
              </span>
            </h3>
          </div>
          <div className="soft-list" style={{ gap: '12px' }}>
            {todoJobs.length === 0 ? (
              <div className="text-center py-6" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                Tidak ada job.
              </div>
            ) : (
              todoJobs.map(job => renderJobCard(
                job,
                <button
                  className="btn btn-primary btn-full"
                  style={{ fontSize: '0.7rem', padding: '8px 12px', minHeight: '36px' }}
                  disabled={actionLoading === job.id}
                  onClick={() => handleStartJob(job.id)}
                >
                  {actionLoading === job.id
                    ? <RefreshCw size={14} className="animate-spin" />
                    : <Play size={14} />}
                  MULAI
                </button>,
                '#f59e0b',
                '#fff'
              ))
            )}
          </div>
        </div>

        {/* COLUMN 2: IN PROGRESS */}
        <div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '14px',
            padding: '10px 14px',
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: 'var(--radius-md)',
          }}>
            <Wrench size={16} color="#2563eb" />
            <h3 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#1d4ed8' }}>
              IN PROGRESS
              <span style={{ fontSize: '0.7rem', fontWeight: 600, marginLeft: '8px', color: '#1e40af' }}>
                ({inProgressJobs.length})
              </span>
            </h3>
          </div>
          <div className="soft-list" style={{ gap: '12px' }}>
            {inProgressJobs.length === 0 ? (
              <div className="text-center py-6" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                Tidak ada job.
              </div>
            ) : (
              inProgressJobs.map(job => renderJobCard(
                job,
                <button
                  className="btn btn-primary btn-full"
                  style={{ fontSize: '0.7rem', padding: '8px 12px', minHeight: '36px', background: 'var(--success)', borderColor: 'var(--success)' }}
                  disabled={actionLoading === job.id}
                  onClick={() => handleCompleteJob(job.id)}
                >
                  {actionLoading === job.id
                    ? <RefreshCw size={14} className="animate-spin" />
                    : <CheckCircle size={14} />}
                  SELESAI
                </button>,
                '#2563eb',
                '#fff'
              ))
            )}
          </div>
        </div>

        {/* COLUMN 3: DONE (today) */}
        <div>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '14px',
            padding: '10px 14px',
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            borderRadius: 'var(--radius-md)',
          }}>
            <Flag size={16} color="#16a34a" />
            <h3 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 800, color: '#15803d' }}>
              DONE (HARI INI)
              <span style={{ fontSize: '0.7rem', fontWeight: 600, marginLeft: '8px', color: '#166534' }}>
                ({doneTodayJobs.length})
              </span>
            </h3>
          </div>
          <div className="soft-list" style={{ gap: '12px' }}>
            {doneTodayJobs.length === 0 ? (
              <div className="text-center py-6" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                Belum ada job selesai hari ini.
              </div>
            ) : (
              doneTodayJobs.map(job => renderJobCard(
                job,
                <div style={{
                  fontSize: '0.65rem',
                  color: 'var(--text-muted)',
                  fontWeight: 700,
                  textAlign: 'center',
                  padding: '6px',
                  background: '#f9fafb',
                  borderRadius: 'var(--radius-sm)',
                }}>
                  ✓ SELESAI
                </div>,
                '#16a34a',
                '#f9fafb'
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MechanicDashboard;
