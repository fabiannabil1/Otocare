import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, ShoppingBag, Truck, TrendingUp, Calendar, CheckCircle, Clock, AlertCircle, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get('/admin/dashboard');
        setStats(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (isLoading) return <p style={{ padding: '20px', textAlign: 'center', fontWeight: 800 }}>MEMUAT STATISTIK EKSEKUTIF...</p>;

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>Executive Dashboard</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Ringkasan performa platform Ottocare hari ini.</p>
      </div>

      {/* Primary Highlights */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '40px' }}>
        <StatCard 
          icon={<ShoppingBag color="var(--brand-primary)" />} 
          label="Total Order (All-Time)" 
          value={stats?.totalOrders || 0} 
          highlight={stats?.todayOrders > 0 ? `+${stats.todayOrders} Hari ini` : 'Tetap hari ini'}
        />
        <StatCard 
          icon={<TrendingUp color="#10b981" />} 
          label="Total Pendapatan" 
          value={`Rp ${(stats?.totalRevenue || 0).toLocaleString('id-ID')}`} 
          highlight={`+Rp ${(stats?.todayRevenue || 0).toLocaleString('id-ID')} Hari ini`}
        />
        <StatCard 
          icon={<Users color="#3b82f6" />} 
          label="Database Mitra" 
          value={stats?.totalMitra || 0} 
          highlight={`${stats?.activeMitra || 0} Aktif saat ini`}
        />
        <StatCard 
          icon={<Truck color="#f59e0b" />} 
          label="Database Driver" 
          value={stats?.totalDrivers || 0} 
        />
      </div>

      {/* Operational Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        <MiniStatCard label="Pending" value={stats?.pendingOrders || 0} color="#f59e0b" icon={<Clock size={16} />} />
        <MiniStatCard label="In Progress" value={stats?.activeOrders || 0} color="#3b82f6" icon={<Activity size={16} />} />
        <MiniStatCard label="Selesai" value={stats?.completedOrders || 0} color="#10b981" icon={<CheckCircle size={16} />} />
        <MiniStatCard label="Customer" value={stats?.totalCustomers || 0} color="#8b5cf6" icon={<Users size={16} />} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px' }}>
        <div className="glass-panel">
          <div className="flex justify-between items-center mb-6">
            <h3 style={{ margin: 0 }}>Statistik Harian</h3>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', background: 'var(--bg-secondary)', padding: '4px 12px', borderRadius: '20px' }}>
              LIVE MONITORING
            </div>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="p-4 rounded-lg" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--glass-border)' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Pertumbuhan Service Hari Ini</div>
                  <div style={{ color: 'var(--brand-primary)', fontWeight: 800 }}>{stats?.todayOrders || 0} Unit</div>
               </div>
               <div style={{ width: '100%', height: '8px', background: '#eee', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(100, (stats?.todayOrders || 0) * 10)}%`, height: '100%', background: 'var(--brand-primary)' }}></div>
               </div>
            </div>

            <div className="p-4 rounded-lg" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--glass-border)' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Pendapatan Real-Time</div>
                  <div style={{ color: '#10b981', fontWeight: 800 }}>Rp {(stats?.todayRevenue || 0).toLocaleString('id-ID')}</div>
               </div>
               <div style={{ width: '100%', height: '8px', background: '#eee', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min(100, (stats?.todayRevenue || 0) / 1000000 * 100)}%`, height: '100%', background: '#10b981' }}></div>
               </div>
            </div>
          </div>
        </div>

        <div className="glass-panel">
          <h3 className="mb-6">Pending Registration</h3>
          {stats?.pendingMitra?.length === 0 ? (
            <div className="text-center py-10">
               <AlertCircle size={40} color="#ccc" className="mx-auto mb-3" />
               <p className="text-muted" style={{ fontSize: '0.875rem' }}>Tidak ada antrean pendaftar baru.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {stats?.pendingMitra?.map((mitra: any) => (
                <div key={mitra.id} className="p-4 rounded-lg" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{mitra.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{mitra.user?.phone}</div>
                  </div>
                  <Link to="/mitra" className="btn btn-primary" style={{ padding: '6px 16px', fontSize: '0.75rem' }}>VERIFY</Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, highlight }: any) => (
  <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderBottom: '4px solid var(--glass-border)' }}>
    <div style={{ background: 'var(--bg-tertiary)', width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {icon}
    </div>
    <div>
      <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '4px' }}>{value}</div>
    </div>
    {highlight && (
      <div style={{ fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px', background: 'var(--bg-secondary)', borderRadius: '20px', alignSelf: 'flex-start', color: highlight.includes('Rp') || highlight.includes('+') ? '#10b981' : 'var(--text-secondary)' }}>
        {highlight}
      </div>
    )}
  </div>
);

const MiniStatCard = ({ label, value, color, icon }: any) => (
  <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', borderLeft: `4px solid ${color}` }}>
    <div style={{ color: color }}>{icon}</div>
    <div>
       <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>{label}</div>
       <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{value}</div>
    </div>
  </div>
);

export default AdminDashboard;
