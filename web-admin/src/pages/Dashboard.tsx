import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, ShoppingBag, Truck, TrendingUp } from 'lucide-react';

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

  if (isLoading) return <p>Memuat statistik...</p>;

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h2>Executive Dashboard</h2>
        <p>Ringkasan performa platform Ottocare.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        <StatCard 
          icon={<ShoppingBag color="var(--brand-primary)" />} 
          label="Total Transaksi" 
          value={stats?.totalOrders || 0} 
          trend="+12% bulan ini"
        />
        <StatCard 
          icon={<TrendingUp color="#10b981" />} 
          label="Total Pendapatan" 
          value={`Rp ${(stats?.totalRevenue || 0).toLocaleString('id-ID')}`} 
          trend="+8.4% bulan ini"
        />
        <StatCard 
          icon={<Users color="#3b82f6" />} 
          label="Mitra Aktif" 
          value={stats?.activeMitra || 0} 
        />
        <StatCard 
          icon={<Truck color="#f59e0b" />} 
          label="Driver Aktif" 
          value={stats?.activeDrivers || 0} 
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px' }}>
        <div className="glass-panel">
          <h3 className="mb-4">Transaksi Terbaru</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                <th style={{ padding: '12px' }}>Ticket ID</th>
                <th style={{ padding: '12px' }}>Customer</th>
                <th style={{ padding: '12px' }}>Status</th>
                <th style={{ padding: '12px' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentOrders?.map((order: any) => (
                <tr key={order.id} style={{ borderBottom: '1px solid var(--glass-border)', fontSize: '0.875rem' }}>
                  <td style={{ padding: '12px', fontWeight: 600 }}>{order.ticketId}</td>
                  <td style={{ padding: '12px' }}>{order.customer?.name}</td>
                  <td style={{ padding: '12px' }}>
                    <span className="badge badge-progress">{order.status}</span>
                  </td>
                  <td style={{ padding: '12px', fontWeight: 600 }}>Rp {order.totalPrice.toLocaleString('id-ID')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="glass-panel">
          <h3 className="mb-4">Antrean Registrasi Mitra</h3>
          {stats?.pendingMitra?.length === 0 ? (
            <p className="text-muted text-center py-4">Tidak ada pendaftar baru.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {stats?.pendingMitra?.map((mitra: any) => (
                <div key={mitra.id} className="p-3 rounded" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--glass-border)' }}>
                  <div style={{ fontWeight: 600 }}>{mitra.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{mitra.user?.name} - {mitra.user?.phone}</div>
                  <div className="mt-2 flex gap-2">
                    <button className="btn btn-primary" style={{ flex: 1, padding: '4px' }}>Approve</button>
                    <button className="btn btn-secondary" style={{ flex: 1, padding: '4px' }}>Detail</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, trend }: any) => (
  <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
    <div style={{ background: 'var(--bg-tertiary)', width: '40px', height: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {icon}
    </div>
    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '4px' }}>{label}</div>
    <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{value}</div>
    {trend && <div style={{ fontSize: '0.75rem', color: trend.includes('+') ? '#10b981' : '#ef4444' }}>{trend}</div>}
  </div>
);

export default AdminDashboard;
