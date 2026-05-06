import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Clock, MapPin, Wrench, CheckCircle, XCircle, 
  ChevronRight, AlertCircle, Package, Truck, 
  Navigation, Info, X 
} from 'lucide-react';

const CustomerHistory = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  const fetchOrders = async () => {
    try {
      const res = await axios.get('/user/orders');
      setOrders(res.data.data);
    } catch (err) {
      console.error('Failed to fetch orders', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleApproval = async (orderId: string, approve: boolean) => {
    if (!window.confirm(approve ? 'Setujui tambahan biaya ini?' : 'Tolak tambahan biaya ini?')) return;
    
    try {
      await axios.post(`/user/orders/${orderId}/approve`, { approve });
      alert(approve ? 'Biaya disetujui. Bengkel akan melanjutkan pengerjaan.' : 'Tambahan biaya ditolak.');
      fetchOrders();
      if (selectedOrder?.id === orderId) {
        // Refresh selected order in modal too
        const res = await axios.get(`/user/orders`);
        const updated = res.data.data.find((o: any) => o.id === orderId);
        setSelectedOrder(updated);
      }
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal memproses persetujuan');
    }
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'PENDING': return { text: 'MENUNGGU KONFIRMASI', color: '#f59e0b', icon: <Clock size={16} /> };
      case 'DRIVER_ASSIGNED': return { text: 'MEKANIK MENUJU LOKASI', color: 'var(--brand-primary)', icon: <Truck size={16} /> };
      case 'ARRIVED_AT_PICKUP': return { text: 'MEKANIK DI LOKASI', color: '#10b981', icon: <MapPin size={16} /> };
      case 'AT_MITRA': return { text: 'UNIT DI BENGKEL', color: '#3b82f6', icon: <Package size={16} /> };
      case 'IN_PROGRESS': return { text: 'SEDANG DISERVIS', color: 'var(--brand-primary)', icon: <Wrench size={16} /> };
      case 'WAITING_APPROVAL': return { text: 'BUTUH PERSETUJUAN BIAYA', color: '#ef4444', icon: <AlertCircle size={16} /> };
      case 'COMPLETED': return { text: 'SERVIS SELESAI', color: '#10b981', icon: <CheckCircle size={16} /> };
      case 'DELIVERING': return { text: 'UNIT SEDANG DIANTAR', color: 'var(--brand-primary)', icon: <Navigation size={16} /> };
      case 'FINISHED': return { text: 'TRANSAKSI SELESAI', color: '#10b981', icon: <CheckCircle size={16} /> };
      case 'CANCELLED': return { text: 'DIBATALKAN', color: '#888', icon: <XCircle size={16} /> };
      default: return { text: status, color: '#888', icon: <Info size={16} /> };
    }
  };

  const ongoingOrders = orders.filter(o => !['FINISHED', 'CANCELLED'].includes(o.status));
  const historyOrders = orders.filter(o => ['FINISHED', 'CANCELLED'].includes(o.status));

  const OrderCard = ({ order }: { order: any }) => {
    const status = getStatusInfo(order.status);
    return (
      <div className="card" style={{ border: '2px solid #000', borderLeft: `10px solid ${status.color}`, marginBottom: '16px' }}>
        <div className="flex justify-between items-start mb-4">
          <div>
            <div style={{ fontWeight: 900, fontSize: '1.2rem' }}>{order.ticketId}</div>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#888', textTransform: 'uppercase' }}>
              {new Date(order.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: status.color, fontWeight: 900, fontSize: '0.7rem', textTransform: 'uppercase' }}>
            {status.icon} {status.text}
          </div>
        </div>

        <div style={{ background: '#f9f9f9', padding: '12px', border: '1px solid #eee', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
           <div>
              <div style={{ fontSize: '0.6rem', fontWeight: 900, color: '#aaa' }}>UNIT KENDARAAN</div>
              <div style={{ fontWeight: 800 }}>{order.vehicle?.plateNumber} - {order.vehicle?.brand}</div>
           </div>
           <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.6rem', fontWeight: 900, color: '#aaa' }}>BENGKEL MITRA</div>
              <div style={{ fontWeight: 800 }}>{order.mitra?.name.toUpperCase()}</div>
           </div>
        </div>

        <div className="flex justify-between items-center">
          <div style={{ fontSize: '0.85rem', fontWeight: 800 }}>
             ESTIMASI BIAYA: <span className="text-brand">Rp {order.totalPrice.toLocaleString('id-ID')}</span>
          </div>
          <button 
            className="btn btn-secondary" 
            style={{ padding: '6px 16px', fontSize: '0.75rem' }}
            onClick={() => setSelectedOrder(order)}
          >
            LACAK PROSES <ChevronRight size={14} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 style={{ borderBottom: '3px solid #000', margin: 0, paddingBottom: '10px' }}>TRACKING SERVIS</h1>
        <p style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginTop: '8px' }}>
          Pantau proses servis motor Anda secara real-time dari jemput hingga antar
        </p>
      </div>

      {isLoading ? (
        <p style={{ fontWeight: 800 }}>MEMUAT DATA PESANAN...</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
          
          {/* ONGOING SECTION */}
          <section>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <ActivityIcon size={24} color="var(--brand-primary)" /> SERVIS BERLANGSUNG
            </h2>
            {ongoingOrders.length === 0 ? (
              <div className="card text-center py-10" style={{ border: '2px dashed #ccc' }}>
                <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#999' }}>TIDAK ADA SERVIS YANG SEDANG BERJALAN</p>
              </div>
            ) : (
              <div>{ongoingOrders.map(o => <OrderCard key={o.id} order={o} />)}</div>
            )}
          </section>

          {/* HISTORY SECTION */}
          <section>
            <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CheckCircle size={24} color="#888" /> RIWAYAT SELESAI
            </h2>
            {historyOrders.length === 0 ? (
              <div className="card text-center py-10" style={{ border: '2px dashed #ccc' }}>
                <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#999' }}>BELUM ADA RIWAYAT SERVIS</p>
              </div>
            ) : (
              <div style={{ opacity: 0.7 }}>{historyOrders.map(o => <OrderCard key={o.id} order={o} />)}</div>
            )}
          </section>

        </div>
      )}

      {/* TRACKING MODAL */}
      {selectedOrder && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, padding: '20px'
        }}>
          <div className="card animate-scale-in" style={{ maxWidth: '600px', width: '100%', maxHeight: '90vh', overflowY: 'auto', border: '3px solid #000', position: 'relative' }}>
            <button 
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => setSelectedOrder(null)}
            >
              <X size={28} />
            </button>

            <div style={{ marginBottom: '24px' }}>
              <div style={{ fontSize: '0.65rem', fontWeight: 900, color: 'var(--brand-primary)' }}>REAL-TIME TRACKING</div>
              <h2 style={{ fontSize: '1.5rem', margin: 0 }}>ORDER {selectedOrder.ticketId}</h2>
            </div>

            {/* Status Visual Timeline */}
            <div className="flex flex-col gap-6 mb-8">
               <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                     <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: '#000', border: '4px solid var(--brand-primary)' }}></div>
                     <div style={{ width: '2px', height: '40px', background: '#eee' }}></div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: '0.9rem' }}>STATUS SAAT INI</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 900, color: 'var(--brand-primary)', textTransform: 'uppercase' }}>
                      {getStatusInfo(selectedOrder.status).text}
                    </div>
                  </div>
               </div>

               {selectedOrder.status === 'WAITING_APPROVAL' && (
                 <div className="p-4" style={{ background: '#fff5f5', border: '2px solid #ef4444' }}>
                    <div style={{ fontWeight: 900, color: '#ef4444', marginBottom: '8px' }}>PENGJUAN TAMBAHAN ITEM</div>
                    <p style={{ fontSize: '0.8rem', fontWeight: 700 }}>Bengkel mengajukan perbaikan tambahan. Silakan cek detail biaya dan setujui untuk melanjutkan.</p>
                    <div className="flex flex-col gap-2 my-4">
                       {selectedOrder.items?.filter((i: any) => !i.isApproved).map((item: any) => (
                         <div key={item.id} className="flex justify-between text-sm font-bold p-2 bg-white border">
                            <span>{item.item.name}</span>
                            <span>Rp {item.priceSnapshot.toLocaleString('id-ID')}</span>
                         </div>
                       ))}
                    </div>
                    <div className="flex gap-2">
                       <button className="btn btn-primary flex-1" onClick={() => handleApproval(selectedOrder.id, true)}>SETUJUI</button>
                       <button className="btn btn-secondary" onClick={() => handleApproval(selectedOrder.id, false)}>TOLAK</button>
                    </div>
                 </div>
               )}

               <div style={{ border: '2px solid #000', padding: '20px' }}>
                  <div style={{ fontWeight: 900, fontSize: '0.8rem', borderBottom: '2px solid #000', paddingBottom: '8px', marginBottom: '12px' }}>DATA SERVIS</div>
                  <div className="flex flex-col gap-3">
                     <div className="flex justify-between">
                        <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#888' }}>BENGKEL:</span>
                        <span style={{ fontWeight: 900 }}>{selectedOrder.mitra?.name.toUpperCase()}</span>
                     </div>
                     <div className="flex justify-between">
                        <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#888' }}>KENDARAAN:</span>
                        <span style={{ fontWeight: 900 }}>{selectedOrder.vehicle?.plateNumber}</span>
                     </div>
                     <div className="flex justify-between">
                        <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#888' }}>MEKANIK:</span>
                        <span style={{ fontWeight: 900 }}>{selectedOrder.driver?.name || 'MENUNGGU KONFIRMASI'}</span>
                     </div>
                  </div>
               </div>

               <div style={{ background: '#000', color: '#fff', padding: '20px' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, opacity: 0.6 }}>TOTAL ESTIMASI PEMBAYARAN</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 900 }}>Rp {selectedOrder.totalPrice.toLocaleString('id-ID')}</div>
               </div>
            </div>

            <div className="flex gap-2">
               <button className="btn btn-secondary btn-full" onClick={() => setSelectedOrder(null)}>TUTUP</button>
               {selectedOrder.driver?.phone && (
                 <a 
                   href={`https://wa.me/${selectedOrder.driver.phone}`} 
                   target="_blank" rel="noreferrer" 
                   className="btn btn-primary"
                   style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0 20px' }}
                 >
                   <PhoneIcon size={18} /> HUBUNGI MEKANIK
                 </a>
               )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const ActivityIcon = ({ size, color }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
  </svg>
);

const PhoneIcon = ({ size }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.79 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.81 12.81 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
  </svg>
);

export default CustomerHistory;
