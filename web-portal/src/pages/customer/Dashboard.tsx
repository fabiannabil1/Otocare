import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Package, Clock, CheckCircle, ArrowRight, Bell, MapPin, Truck } from 'lucide-react';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ active: 0, completed: 0 });
  const [recentOrder, setRecentOrder] = useState<any>(null);
  const [arrivedDriverJobs, setArrivedDriverJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axios.get('/user/orders');
        const orders = res.data.data;
        
        const active = orders.filter((o: any) => o.status !== 'FINISHED' && o.status !== 'CANCELLED').length;
        const completed = orders.filter((o: any) => o.status === 'FINISHED').length;
        
        setStats({ active, completed });
        
        // Filter jobs where driver has arrived at pickup
        const arrived = orders.filter((o: any) => o.status === 'ARRIVED_AT_PICKUP');
        setArrivedDriverJobs(arrived);

        if (orders.length > 0) {
          setRecentOrder(orders[0]); // Order terbaru
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchOrders();
    // Poll every 30 seconds
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="animate-fade-in">
      {/* DRIVER ARRIVAL NOTIFICATION */}
      {arrivedDriverJobs.length > 0 && (
        <div style={{ marginBottom: '32px' }}>
          {arrivedDriverJobs.map(job => (
            <div key={job.id} style={{ 
              background: '#000', 
              color: '#fff', 
              padding: '20px 24px', 
              border: '2px solid var(--brand-primary)',
              boxShadow: '8px 8px 0px rgba(255, 94, 0, 0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: '20px',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{ background: 'var(--brand-primary)', padding: '12px', color: '#000' }}>
                 <Bell size={24} className="animate-bounce" />
              </div>
              <div style={{ flex: 1 }}>
                 <div style={{ fontSize: '0.65rem', fontWeight: 900, textTransform: 'uppercase', color: 'var(--brand-primary)' }}>Pemberitahuan Penjemputan</div>
                 <div style={{ fontSize: '1.1rem', fontWeight: 900 }}>MEKANIK SUDAH TIBA DI LOKASI ANDA</div>
                 <div style={{ fontSize: '0.8rem', fontWeight: 700, opacity: 0.8, marginTop: '4px' }}>
                   ID Order: {job.ticketId} • Mekanik: {job.driver?.name}
                 </div>
              </div>
              <div className="flex items-center gap-3">
                 <Link to="/customer/riwayat" className="btn btn-primary" style={{ padding: '8px 20px', fontSize: '0.7rem' }}>
                    LIHAT DETAIL
                 </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mb-8">
        <h1 style={{ fontSize: '1.75rem', borderBottom: '3px solid #000', paddingBottom: '10px' }}>
          STATUS OPERASIONAL: {user?.name.toUpperCase()}
        </h1>
        <p style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', color: '#666' }}>
          Ringkasan aktivitas servis dan pemeliharaan kendaraan
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2px', background: '#000', border: '2px solid #000', marginBottom: '32px' }}>
        {/* Stat Card 1 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', background: '#fff', padding: '24px' }}>
          <div style={{ background: '#000', padding: '12px', color: '#fff' }}>
            <Clock size={24} />
          </div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 900, lineHeight: 1 }}>{stats.active}</div>
            <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: '#666' }}>SERVIS AKTIF</div>
          </div>
        </div>
        
        {/* Stat Card 2 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', background: '#fff', padding: '24px' }}>
          <div style={{ background: '#000', padding: '12px', color: '#fff' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 900, lineHeight: 1 }}>{stats.completed}</div>
            <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: '#666' }}>SERVIS SELESAI</div>
          </div>
        </div>
      </div>

      <h2 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>LOG AKTIVITAS TERAKHIR</h2>
      
      {isLoading ? (
        <div style={{ fontWeight: 800, padding: '20px', border: '1px solid #000' }}>MEMUAT DATA...</div>
      ) : recentOrder ? (
        <div className="card" style={{ border: '2px solid #000', borderLeft: '10px solid #000' }}>
          <div className="flex justify-between items-start mb-4">
            <div className="flex flex-col gap-1">
              <span style={{ fontWeight: 900, fontSize: '1.1rem', letterSpacing: '0.05em' }}>ID: {recentOrder.ticketId}</span>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#666' }}>
                TANGGAL: {new Date(recentOrder.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()}
              </span>
            </div>
            <span className={`badge badge-${recentOrder.status === 'FINISHED' ? 'success' : 'progress'}`} style={{ padding: '4px 12px' }}>
              {recentOrder.status.replace('_', ' ')}
            </span>
          </div>
          
          <div style={{ background: '#f9f9f9', padding: '16px', border: '1px solid #eee', marginBottom: '20px' }}>
            <div className="flex items-center gap-3 mb-2">
              <Package size={18} />
              <div style={{ fontWeight: 900, textTransform: 'uppercase' }}>{recentOrder.vehicle?.plateNumber || 'UNIT KENDARAAN'}</div>
            </div>
            <div style={{ fontSize: '0.85rem', color: '#444' }}>
              <span style={{ fontWeight: 800 }}>KELUHAN:</span> {recentOrder.complaint}
            </div>
          </div>
          
          <div className="flex justify-end">
            <Link to="/customer/riwayat" className="btn btn-primary" style={{ padding: '8px 24px', fontSize: '0.75rem' }}>
              DETAIL LOG <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      ) : (
        <div className="card text-center" style={{ padding: '60px 20px', border: '2px dashed #ccc' }}>
          <p style={{ fontWeight: 800, marginBottom: '20px', color: '#999' }}>BELUM ADA AKTIVITAS SERVIS YANG TERCATAT</p>
          <Link to="/customer" className="btn btn-primary">
            MULAI EXPLORE BENGKEL
          </Link>
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
