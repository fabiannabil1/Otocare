import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Clock, MapPin, Wrench, CheckCircle, XCircle,
  ChevronRight, AlertCircle, Package, Truck,
  Navigation, Info, Car, Filter, Inbox
} from 'lucide-react';

interface OrderItem {
  id: string;
  itemId: string;
  quantity: number;
  priceSnapshot: number;
  isApproved: boolean;
  item: {
    id: string;
    name: string;
    type: string;
    price: number;
  };
}

interface Order {
  id: string;
  ticketId: string;
  serviceType: string;
  status: string;
  complaint: string;
  totalPrice: number;
  pickupAddress: string | null;
  createdAt: string;
  mitra?: { id: string; name: string; address: string };
  vehicle?: { id: string; plateNumber: string; brand: string };
  driver?: { id: string; name: string; phone: string };
  items?: OrderItem[];
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Menunggu',
  CONFIRMED: 'Dikonfirmasi',
  DRIVER_ASSIGNED: 'Driver Ditugaskan',
  PICKUP_READY: 'Siap Dijemput',
  ARRIVED_AT_PICKUP: 'Driver Tiba',
  IN_TRANSIT_TO_WORKSHOP: 'Menuju Bengkel',
  AT_MITRA: 'Di Bengkel',
  RECEIVED_AT_WORKSHOP: 'Diterima Bengkel',
  RECEIVED_BY_MITRA: 'Diterima Bengkel',
  INSPECTING: 'Diinspeksi',
  WAITING_APPROVAL: 'Butuh Persetujuan',
  AWAITING_APPROVAL: 'Butuh Persetujuan',
  IN_PROGRESS: 'Sedang Dikerjakan',
  COMPLETED: 'Servis Selesai',
  READY_FOR_PICKUP: 'Siap Diambil',
  DELIVERING: 'Diantar',
  IN_DELIVERY: 'Diantar',
  DELIVERED: 'Telah Diantar',
  FINISHED: 'Selesai',
  CANCELLED: 'Dibatalkan',
};

const STATUS_COLORS: Record<string, string> = {
  PENDING: '#f59e0b',
  CONFIRMED: '#3b82f6',
  DRIVER_ASSIGNED: '#8b5cf6',
  ARRIVED_AT_PICKUP: '#10b981',
  IN_TRANSIT_TO_WORKSHOP: '#06b6d4',
  RECEIVED_BY_MITRA: '#0ea5e9',
  INSPECTING: '#f97316',
  AWAITING_APPROVAL: '#ef4444',
  IN_PROGRESS: '#f97316',
  COMPLETED: '#10b981',
  DELIVERING: '#8b5cf6',
  DELIVERED: '#22c55e',
  FINISHED: '#16a34a',
  CANCELLED: '#6b7280',
};

const SERVICE_TYPE_LABELS: Record<string, string> = {
  DROP_OFF: 'Drop Off',
  PICKUP_DELIVERY: 'Antar Jemput',
  SCHEDULE: 'Jadwalkan',
  ON_SITE: 'Panggilan',
};

const SERVICE_TYPE_ICONS: Record<string, React.ReactNode> = {
  DROP_OFF: <Navigation size={12} />,
  PICKUP_DELIVERY: <Truck size={12} />,
  SCHEDULE: <Clock size={12} />,
  ON_SITE: <Wrench size={12} />,
};

type FilterTab = 'ALL' | 'ACTIVE' | 'COMPLETED';

const ORDER_FINAL_STATUSES = ['FINISHED', 'DELIVERED', 'CANCELLED'];

const CustomerHistory = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<FilterTab>('ALL');
  const navigate = useNavigate();

  const fetchOrders = async () => {
    try {
      const res = await axios.get('/user/orders');
      setOrders(res.data.data || []);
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

  const filteredOrders = orders.filter(o => {
    if (activeFilter === 'ACTIVE') return !ORDER_FINAL_STATUSES.includes(o.status);
    if (activeFilter === 'COMPLETED') return ORDER_FINAL_STATUSES.includes(o.status) && o.status !== 'CANCELLED';
    return true; // ALL
  });

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  };

  const formatPrice = (price: number) => {
    return `Rp ${price.toLocaleString('id-ID')}`;
  };

  const handleCardClick = (orderId: string) => {
    navigate(`/customer/order/${orderId}`);
  };

  const filterTabs: { key: FilterTab; label: string; count: number }[] = [
    { key: 'ALL', label: 'Semua', count: orders.length },
    { key: 'ACTIVE', label: 'Aktif', count: orders.filter(o => !ORDER_FINAL_STATUSES.includes(o.status)).length },
    { key: 'COMPLETED', label: 'Selesai', count: orders.filter(o => ORDER_FINAL_STATUSES.includes(o.status) && o.status !== 'CANCELLED').length },
  ];

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <h1 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#0f172a', margin: 0 }}>
          Riwayat Servis
        </h1>
        <p style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginTop: '4px' }}>
          Lacak semua pesanan servis Anda
        </p>
      </div>

      {/* Filter Tabs */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '16px',
        overflowX: 'auto',
        scrollbarWidth: 'none',
      }}>
        <style>{`div::-webkit-scrollbar { display: none; }`}</style>
        {filterTabs.map(tab => {
          const isActive = activeFilter === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveFilter(tab.key)}
              style={{
                padding: '8px 16px',
                borderRadius: '99px',
                border: isActive ? '2px solid #ff6b2c' : '1px solid #e2e8f0',
                background: isActive ? '#fff7ed' : '#fff',
                color: isActive ? '#ff6b2c' : '#64748b',
                fontWeight: 700,
                fontSize: '0.78rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                transition: 'all 0.15s ease',
              }}
            >
              {tab.label}
              <span style={{
                background: isActive ? '#ff6b2c' : '#f1f5f9',
                color: isActive ? '#fff' : '#64748b',
                padding: '1px 7px',
                borderRadius: '99px',
                fontSize: '0.68rem',
                fontWeight: 800,
              }}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex justify-center items-center py-16" style={{ flexDirection: 'column', gap: '12px' }}>
          <div style={{
            width: '32px', height: '32px',
            border: '3px solid #fed7aa', borderTopColor: '#ff6b2c',
            borderRadius: '50%', animation: 'spin 1s linear infinite'
          }} />
          <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#64748b' }}>Memuat data...</div>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : filteredOrders.length === 0 ? (
        /* Empty State */
        <div style={{
          background: '#fff',
          border: '1px solid #e2e8f0',
          borderRadius: '16px',
          padding: '48px 24px',
          textAlign: 'center',
          boxShadow: 'var(--shadow-sm)',
        }}>
          <div style={{
            width: '64px', height: '64px',
            borderRadius: '50%', background: '#f1f5f9',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
          }}>
            <Inbox size={28} color="#94a3b8" />
          </div>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#475569', marginBottom: '8px' }}>
            {activeFilter === 'ALL' ? 'Belum Ada Riwayat Servis'
              : activeFilter === 'ACTIVE' ? 'Tidak Ada Servis Aktif'
                : 'Belum Ada Servis Selesai'}
          </h3>
          <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0, maxWidth: '320px', marginLeft: 'auto', marginRight: 'auto' }}>
            {activeFilter === 'ALL'
              ? 'Pesan servis pertama Anda dan pantau progresnya di sini.'
              : activeFilter === 'ACTIVE'
                ? 'Semua servis telah selesai atau dibatalkan.'
                : 'Servis yang telah selesai akan muncul di sini.'}
          </p>
        </div>
      ) : (
        /* Order Cards */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filteredOrders.map(order => {
            const statusColor = STATUS_COLORS[order.status] || '#6b7280';
            const statusLabel = STATUS_LABELS[order.status] || order.status;
            const serviceTypeLabel = SERVICE_TYPE_LABELS[order.serviceType] || order.serviceType;
            const isCancelled = order.status === 'CANCELLED';

            return (
              <div
                key={order.id}
                onClick={() => handleCardClick(order.id)}
                style={{
                  background: '#fff',
                  border: `1px solid ${isCancelled ? '#e2e8f0' : statusColor}22`,
                  borderLeft: `4px solid ${statusColor}`,
                  borderRadius: '12px',
                  padding: '14px 16px',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'all 0.15s ease',
                  opacity: isCancelled ? 0.7 : 1,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                }}
              >
                {/* Top Row: Ticket ID + Status */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: '10px',
                  flexWrap: 'wrap',
                  gap: '8px'
                }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{
                      fontSize: '0.86rem',
                      fontWeight: 900,
                      color: '#1e293b',
                      letterSpacing: '0.3px'
                    }}>
                      {order.ticketId}
                    </div>
                    <div style={{
                      fontSize: '0.68rem',
                      color: '#94a3b8',
                      fontWeight: 600,
                      marginTop: '2px'
                    }}>
                      {formatDate(order.createdAt)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                    {/* Service Type Badge */}
                    <span style={{
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: '6px',
                      background: '#f1f5f9',
                      color: '#64748b',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      {SERVICE_TYPE_ICONS[order.serviceType]}
                      {serviceTypeLabel}
                    </span>
                    {/* Status Chip */}
                    <span style={{
                      fontSize: '0.64rem',
                      fontWeight: 800,
                      padding: '4px 10px',
                      borderRadius: '6px',
                      background: `${statusColor}18`,
                      color: statusColor,
                    }}>
                      {statusLabel}
                    </span>
                  </div>
                </div>

                {/* Middle Row: Vehicle + Mitra */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  marginBottom: '10px',
                  flexWrap: 'wrap'
                }}>
                  {order.vehicle && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.74rem', color: '#475569', fontWeight: 700 }}>
                      <Car size={14} color="#94a3b8" />
                      {order.vehicle.plateNumber}
                      <span style={{ color: '#94a3b8', fontWeight: 500 }}>
                        — {order.vehicle.brand}
                      </span>
                    </div>
                  )}
                  {order.mitra && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.74rem', color: '#475569', fontWeight: 700 }}>
                      <MapPin size={14} color="#94a3b8" />
                      {order.mitra.name}
                    </div>
                  )}
                </div>

                {/* Bottom Row: Price + Action */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderTop: '1px solid #f1f5f9',
                  paddingTop: '10px',
                }}>
                  <div style={{ fontWeight: 900, fontSize: '0.86rem', color: '#ff6b2c' }}>
                    {formatPrice(order.totalPrice)}
                  </div>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    color: '#ff6b2c',
                  }}>
                    Detail <ChevronRight size={14} />
                  </div>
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
