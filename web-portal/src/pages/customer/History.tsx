import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, MapPin, Wrench, CheckCircle, XCircle, ChevronRight, AlertCircle } from 'lucide-react';

const CustomerHistory = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await axios.get('/user/orders');
      setOrders(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    // Auto refresh every 30s to check status updates
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleApproval = async (orderId: string, approve: boolean) => {
    if (!window.confirm(approve ? 'Setujui tambahan biaya ini?' : 'Tolak tambahan biaya ini?')) return;
    
    try {
      await axios.post(`/user/orders/${orderId}/approve`, { approve });
      alert(approve ? 'Biaya disetujui. Bengkel akan melanjutkan pengerjaan.' : 'Tambahan biaya ditolak.');
      fetchOrders();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal memproses persetujuan');
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PENDING': return { text: 'Menunggu Konfirmasi', class: 'badge-warning', icon: <Clock size={14} /> };
      case 'DRIVER_ASSIGNED': return { text: 'Driver Menjemput', class: 'badge-progress', icon: <MapPin size={14} /> };
      case 'IN_PROGRESS': return { text: 'Sedang Diservis', class: 'badge-progress', icon: <Wrench size={14} /> };
      case 'WAITING_APPROVAL': return { text: 'Butuh Persetujuan Anda', class: 'badge-danger', icon: <AlertCircle size={14} /> };
      case 'COMPLETED': return { text: 'Selesai', class: 'badge-success', icon: <CheckCircle size={14} /> };
      default: return { text: status, class: 'badge-progress', icon: <Clock size={14} /> };
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-4">
        <h2>Riwayat & Lacak Pesanan</h2>
        <p>Pantau status servis motor Anda secara real-time.</p>
      </div>

      {isLoading ? (
        <p>Memuat riwayat...</p>
      ) : orders.length === 0 ? (
        <div className="glass-panel text-center py-5">
          <Clock size={48} color="var(--text-muted)" className="mx-auto mb-3" />
          <h3 className="mb-2">Belum Ada Pesanan</h3>
          <p>Anda belum pernah melakukan booking servis.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {orders.map(order => {
            const status = getStatusLabel(order.status);
            const pendingItems = order.items?.filter((i: any) => !i.isApproved);
            
            return (
              <div key={order.id} className="glass-panel" style={{ borderLeft: `4px solid var(--${status.class.split('-')[1]})` }}>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{order.ticketId}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      Bengkel: <span style={{ fontWeight: 600 }}>{order.mitra?.name}</span>
                    </div>
                  </div>
                  <div className={`badge ${status.class} flex items-center gap-1`}>
                    {status.icon} {status.text}
                  </div>
                </div>

                <div className="mb-4" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  <div className="flex items-center gap-2 mb-1">
                    <Wrench size={14} />
                    <span>{order.vehicle?.plateNumber} - {order.vehicle?.brand}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin size={14} />
                    <span className="truncate">{order.pickupAddress}</span>
                  </div>
                </div>

                {/* Section Persetujuan (Hanya muncul jika WAITING_APPROVAL) */}
                {order.status === 'WAITING_APPROVAL' && (
                  <div className="mb-4 p-4 rounded" style={{ background: 'var(--brand-glow)', border: '1px solid var(--brand-primary)', position: 'relative' }}>
                    <div className="flex items-center gap-2 mb-3" style={{ color: 'var(--brand-primary)', fontWeight: 700 }}>
                      <AlertCircle size={20} /> Hasil Diagnosa Mekanik
                    </div>
                    
                    <div className="mb-4 p-3 rounded bg-white/50" style={{ borderLeft: '3px solid var(--brand-primary)' }}>
                       <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '4px' }}>Diagnosa:</div>
                       <div style={{ fontSize: '1.1rem', fontWeight: 500 }}>{order.diagnosis || 'Pengecekan selesai.'}</div>
                       {order.inspectionNotes && (
                         <div className="mt-2 text-muted" style={{ fontSize: '0.8rem' }}>
                            <strong>Catatan:</strong> {order.inspectionNotes}
                         </div>
                       )}
                    </div>

                    {pendingItems?.length > 0 ? (
                      <>
                        <p style={{ fontSize: '0.875rem', marginBottom: '12px', fontWeight: 600 }}>
                          Item & Jasa yang disarankan:
                        </p>
                        <div className="flex flex-col gap-2 mb-4">
                          {pendingItems.map((item: any) => (
                            <div key={item.id} className="flex justify-between items-center p-2 rounded bg-white/30">
                              <div>
                                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.item.name}</div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{item.item.type}</div>
                              </div>
                              <span style={{ fontWeight: 700 }}>Rp {item.priceSnapshot.toLocaleString('id-ID')}</span>
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <button 
                            className="btn btn-primary" 
                            style={{ flex: 1 }}
                            onClick={() => handleApproval(order.id, true)}
                          >
                            Setujui & Lanjutkan
                          </button>
                          <button 
                            className="btn btn-secondary" 
                            style={{ flex: 1 }}
                            onClick={() => handleApproval(order.id, false)}
                          >
                            Tolak Item
                          </button>
                        </div>
                      </>
                    ) : (
                      <p className="text-center py-2 text-muted">Menunggu bengkel menambahkan item yang dibutuhkan.</p>
                    )}
                  </div>
                )}

                <div className="flex justify-between items-center pt-3" style={{ borderTop: '1px solid var(--glass-border)' }}>
                  <div style={{ fontSize: '0.875rem' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Total Biaya: </span>
                    <span style={{ fontWeight: 700, color: 'var(--brand-primary)' }}>
                      Rp {order.totalPrice.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.875rem' }}>
                    Detail <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CustomerHistory;
