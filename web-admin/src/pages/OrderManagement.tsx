import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Calendar, Eye, Receipt, Search, Store, User, Filter } from 'lucide-react';

const currency = (value?: number) => `Rp ${(value || 0).toLocaleString('id-ID')}`;

const SERVICE_TYPES = ['', 'DROP_OFF', 'PICKUP_DELIVERY', 'SCHEDULE', 'ON_SITE'] as const;
const ALL_STATUSES = [
  '', 'PENDING', 'CONFIRMED', 'DRIVER_ASSIGNED', 'PICKUP_READY',
  'ARRIVED_AT_PICKUP', 'IN_TRANSIT_TO_WORKSHOP', 'AT_MITRA', 'RECEIVED_AT_WORKSHOP',
  'RECEIVED_BY_MITRA', 'INSPECTING', 'WAITING_APPROVAL', 'AWAITING_APPROVAL',
  'IN_PROGRESS', 'COMPLETED', 'READY_FOR_PICKUP', 'DELIVERING', 'IN_DELIVERY',
  'DELIVERED', 'FINISHED', 'CANCELLED'
];

const getStatusClass = (status?: string) => {
  if (!status) return 'badge-pending';
  if (status === 'FINISHED' || status === 'COMPLETED' || status === 'DELIVERED') return 'badge-success';
  if (status === 'CANCELLED') return 'badge-danger';
  if (status === 'PENDING' || status === 'WAITING_APPROVAL' || status === 'AWAITING_APPROVAL') return 'badge-warning';
  return 'badge-progress';
};

const getServiceTypeBadge = (type?: string) => {
  if (!type) return null;
  const colors: Record<string, string> = {
    DROP_OFF: 'badge-progress',
    PICKUP_DELIVERY: 'badge-warning',
    SCHEDULE: 'badge-success',
    ON_SITE: 'badge-progress',
  };
  return colors[type] || 'badge-pending';
};

const OrderManagement = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [serviceTypeFilter, setServiceTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const params: any = {};
        if (statusFilter) params.status = statusFilter;
        const orderRes = await axios.get('/admin/orders', { params });
        setOrders(orderRes.data.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, [statusFilter]);

  const filteredOrders = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    let result = orders;

    if (keyword) {
      result = result.filter((order) => {
        const haystack = [
          order.ticketId,
          order.status,
          order.serviceType,
          order.customer?.name,
          order.customer?.phone,
          order.mitra?.name,
        ].filter(Boolean).join(' ').toLowerCase();
        return haystack.includes(keyword);
      });
    }

    if (serviceTypeFilter) {
      result = result.filter((order) => order.serviceType === serviceTypeFilter);
    }

    return result;
  }, [orders, search, serviceTypeFilter]);

  const groupedOrders = useMemo(() => {
    const groups = new Map<string, { id: string; name: string; address?: string; phone?: string; orders: any[] }>();

    filteredOrders.forEach((order) => {
      const mitraId = order.mitra?.id || 'unassigned';
      if (!groups.has(mitraId)) {
        groups.set(mitraId, {
          id: mitraId,
          name: order.mitra?.name || 'Belum Terhubung Bengkel',
          address: order.mitra?.address,
          phone: order.mitra?.user?.phone,
          orders: [],
        });
      }
      groups.get(mitraId)?.orders.push(order);
    });

    return Array.from(groups.values()).sort((a, b) => b.orders.length - a.orders.length);
  }, [filteredOrders]);

  const totalRevenue = filteredOrders.reduce((sum, order) => sum + (order.totalPrice || 0), 0);
  const finishedOrders = filteredOrders.filter((order) => order.status === 'FINISHED').length;

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div>
          <div className="dashboard-eyebrow">Monitoring Admin</div>
          <h1 className="dashboard-title">Transaksi Per Bengkel</h1>
          <p className="dashboard-subtitle">
            Admin memantau transaksi yang masuk pada setiap bengkel. Pengelolaan mekanik,
            driver, dan operasional pekerjaan tetap menjadi tanggung jawab bengkel.
          </p>
        </div>
        <div className="relative" style={{ width: 'min(100%, 340px)' }}>
          <Search size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="input-field"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari tiket, bengkel, customer..."
            style={{ paddingLeft: 40 }}
          />
        </div>
      </section>

      {/* Filters Row */}
      <section className="soft-card soft-card-pad">
        <div className="flex items-center gap-3 mb-4">
          <Filter size={18} style={{ color: 'var(--brand-primary)' }} />
          <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>Filter</span>
        </div>
        <div className="flex gap-3" style={{ flexWrap: 'wrap' }}>
          <select
            className="input-field"
            value={serviceTypeFilter}
            onChange={(e) => setServiceTypeFilter(e.target.value)}
            style={{ width: 'auto', minWidth: 180 }}
          >
            <option value="">Semua Tipe Layanan</option>
            {SERVICE_TYPES.filter(Boolean).map((type) => (
              <option key={type} value={type}>{type.replaceAll('_', ' ')}</option>
            ))}
          </select>
          <select
            className="input-field"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ width: 'auto', minWidth: 200 }}
          >
            <option value="">Semua Status</option>
            {ALL_STATUSES.filter(Boolean).map((status) => (
              <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>
            ))}
          </select>
          {(serviceTypeFilter || statusFilter) && (
            <button
              className="btn btn-secondary"
              onClick={() => { setServiceTypeFilter(''); setStatusFilter(''); }}
            >
              Reset Filter
            </button>
          )}
        </div>
      </section>

      <section className="dashboard-grid">
        <SummaryCard icon={<Store size={22} />} label="Bengkel dengan transaksi" value={groupedOrders.length} tone="#3b82f6" />
        <SummaryCard icon={<Receipt size={22} />} label="Total transaksi" value={filteredOrders.length} tone="#f97316" />
        <SummaryCard icon={<Receipt size={22} />} label="Transaksi selesai" value={finishedOrders} tone="#16a34a" />
        <SummaryCard icon={<Receipt size={22} />} label="Nilai transaksi" value={currency(totalRevenue)} tone="#8b5cf6" />
      </section>

      {isLoading ? (
        <div className="soft-card soft-card-pad text-center" style={{ fontWeight: 800 }}>
          Memuat transaksi bengkel...
        </div>
      ) : groupedOrders.length === 0 ? (
        <div className="soft-card soft-card-pad text-center">
          <p style={{ margin: 0, fontWeight: 700 }}>Belum ada transaksi yang sesuai.</p>
        </div>
      ) : (
        <section className="soft-list">
          {groupedOrders.map((group) => {
            const groupRevenue = group.orders.reduce((sum, order) => sum + (order.totalPrice || 0), 0);
            const activeCount = group.orders.filter((order) => !['FINISHED', 'CANCELLED'].includes(order.status)).length;

            return (
              <article key={group.id} className="soft-card soft-card-pad">
                <div className="flex justify-between items-start gap-4 mb-4">
                  <div className="flex items-start gap-3">
                    <span className="soft-icon">
                      <Store size={20} />
                    </span>
                    <div>
                      <h2 className="soft-section-title">{group.name}</h2>
                      <p style={{ margin: 0 }}>{group.address || 'Alamat bengkel belum tersedia'}</p>
                      {group.phone && <div className="soft-label mt-2">Kontak: {group.phone}</div>}
                    </div>
                  </div>
                  <div className="flex gap-2" style={{ flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                    <span className="badge badge-progress">{group.orders.length} transaksi</span>
                    <span className="badge badge-warning">{activeCount} aktif</span>
                    <span className="badge badge-success">{currency(groupRevenue)}</span>
                  </div>
                </div>

                <div className="soft-list">
                  {group.orders.map((order) => (
                    <div key={order.id} className="soft-list-card">
                      <div className="flex justify-between items-start gap-4">
                        <div style={{ minWidth: 0 }}>
                          <div className="flex items-center gap-2 mb-2" style={{ flexWrap: 'wrap' }}>
                            <strong>{order.ticketId}</strong>
                            <span className={`badge ${getStatusClass(order.status)}`}>{order.status?.replaceAll('_', ' ')}</span>
                            {order.serviceType && (
                              <span className={`badge ${getServiceTypeBadge(order.serviceType)}`}>{order.serviceType?.replaceAll('_', ' ')}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 soft-label mb-1">
                            <User size={14} />
                            <span>{order.customer?.name || 'Customer'} | {order.customer?.phone || '-'}</span>
                          </div>
                          <div className="flex items-center gap-2 soft-label">
                            <Calendar size={14} />
                            <span>{new Date(order.createdAt).toLocaleString('id-ID')}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3" style={{ flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                          <div style={{ textAlign: 'right' }}>
                            <div className="soft-label">Total</div>
                            <div style={{ fontWeight: 800 }}>{currency(order.totalPrice)}</div>
                          </div>
                          <Link to={`/orders/${order.id}`} className="btn btn-primary">
                            <Eye size={16} />
                            Detail
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};

const SummaryCard = ({ icon, label, value, tone }: any) => (
  <div className="soft-stat-card">
    <span className="soft-icon" style={{ background: tone }}>
      {icon}
    </span>
    <div style={{ minWidth: 0 }}>
      <div className="soft-label">{label}</div>
      <div className="soft-value">{value}</div>
    </div>
  </div>
);

export default OrderManagement;
