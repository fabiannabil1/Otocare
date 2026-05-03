import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Truck, MapPin, Store, Navigation, CheckCircle } from 'lucide-react';

const OrderManagement = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [orderRes, driverRes] = await Promise.all([
        axios.get('/admin/orders'),
        axios.get('/admin/drivers')
      ]);
      setOrders(orderRes.data.data);
      setDrivers(driverRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDispatch = async (orderId: string, driverId: string) => {
    if (!driverId) return;
    try {
      await axios.post(`/admin/orders/${orderId}/dispatch`, { driverId });
      alert('Driver berhasil ditugaskan!');
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal dispatch order');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h2>Transaksi & Logistik</h2>
        <p>Pantau semua pesanan dan tugaskan Driver untuk penjemputan.</p>
      </div>

      <div className="flex flex-col gap-4">
        {orders.map(order => (
          <div key={order.id} className="glass-panel" style={{ borderLeft: `4px solid ${order.status === 'PENDING' ? 'var(--warning)' : 'var(--glass-border)'}` }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
              {/* Info Order */}
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{order.ticketId}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  Customer: <span style={{ fontWeight: 600 }}>{order.customer?.name}</span>
                </div>
                <div className="badge badge-progress mt-2">{order.status}</div>
              </div>

              {/* Rincian Alamat */}
              <div style={{ fontSize: '0.875rem' }}>
                <div className="flex items-start gap-2 mb-2">
                  <MapPin size={16} color="var(--danger)" />
                  <span>{order.pickupAddress}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Store size={16} color="var(--brand-primary)" />
                  <span>Bengkel: {order.mitra?.name}</span>
                </div>
              </div>

              {/* Dispatch Section */}
              <div className="flex flex-col justify-center">
                {order.status === 'PENDING' ? (
                  <div className="flex flex-col gap-2">
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Tugaskan Driver:</label>
                    <select 
                      className="input-field" 
                      style={{ padding: '6px' }}
                      onChange={(e) => handleDispatch(order.id, e.target.value)}
                      defaultValue=""
                    >
                      <option value="" disabled>Pilih Driver...</option>
                      {drivers.map(d => (
                        <option key={d.id} value={d.id}>{d.name} ({d.phone})</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 p-2 rounded" style={{ background: 'var(--bg-tertiary)' }}>
                    <Truck size={18} color="var(--brand-primary)" />
                    <div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Driver Terpilih:</div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{order.driver?.name || 'In Workshop'}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderManagement;
