import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Bike, Calendar, CreditCard, Receipt, Store, User } from 'lucide-react';

const currency = (value?: number) => `Rp ${(value || 0).toLocaleString('id-ID')}`;

const statusClass = (status?: string) => {
  if (status === 'FINISHED') return 'badge-success';
  if (status === 'CANCELLED') return 'badge-danger';
  if (status === 'PENDING' || status === 'WAITING_APPROVAL') return 'badge-warning';
  return 'badge-progress';
};

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await axios.get(`/admin/orders/${id}`);
        setOrder(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (isLoading) {
    return (
      <div className="soft-card soft-card-pad text-center" style={{ fontWeight: 800 }}>
        Memuat detail transaksi...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="soft-card soft-card-pad text-center">
        <p>Transaksi tidak ditemukan.</p>
        <Link to="/orders" className="btn btn-primary">Kembali ke transaksi</Link>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <section className="dashboard-hero">
        <div>
          <Link to="/orders" className="btn btn-secondary mb-4">
            <ArrowLeft size={16} />
            Kembali
          </Link>
          <div className="dashboard-eyebrow">Detail Transaksi</div>
          <h1 className="dashboard-title">{order.ticketId}</h1>
          <p className="dashboard-subtitle">
            Detail transaksi yang dipantau admin. Tindak lanjut pekerjaan tetap dilakukan oleh bengkel mitra.
          </p>
        </div>
        <div className="flex gap-2" style={{ flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <span className={`badge ${statusClass(order.status)}`}>{order.status?.replaceAll('_', ' ')}</span>
          <span className="badge badge-success">{currency(order.totalPrice)}</span>
        </div>
      </section>

      <section className="dashboard-grid">
        <InfoCard
          icon={<User size={20} />}
          title="Customer"
          rows={[
            ['Nama', order.customer?.name || '-'],
            ['Telepon', order.customer?.phone || '-'],
            ['Alamat', order.customer?.address || order.pickupAddress || '-'],
          ]}
        />
        <InfoCard
          icon={<Store size={20} />}
          title="Bengkel"
          rows={[
            ['Nama', order.mitra?.name || '-'],
            ['Pemilik/Kontak', order.mitra?.user?.name || order.mitra?.user?.phone || '-'],
            ['Alamat', order.mitra?.address || '-'],
          ]}
        />
        <InfoCard
          icon={<Bike size={20} />}
          title="Kendaraan"
          rows={[
            ['Plat Nomor', order.vehicle?.plateNumber || '-'],
            ['Brand', order.vehicle?.brand || '-'],
            ['Model', order.vehicle?.model || '-'],
          ]}
        />
      </section>

      <section className="dashboard-grid-wide">
        <div className="soft-card soft-card-pad">
          <h2 className="soft-section-title">Rincian Keluhan & Pekerjaan</h2>
          <div className="soft-list">
            <div className="soft-info-box">
              <div className="soft-label mb-1">Tipe Layanan</div>
              <div style={{ fontWeight: 800 }}>{order.serviceType?.replaceAll('_', ' ')}</div>
            </div>
            <div className="soft-info-box">
              <div className="soft-label mb-1">Keluhan Customer</div>
              <div>{order.complaint || '-'}</div>
            </div>
            <div className="soft-info-box">
              <div className="soft-label mb-1">Diagnosis Bengkel</div>
              <div>{order.diagnosis || '-'}</div>
            </div>
            <div className="soft-info-box">
              <div className="soft-label mb-1">Catatan Inspeksi</div>
              <div>{order.inspectionNotes || '-'}</div>
            </div>
          </div>
        </div>

        <div className="soft-card soft-card-pad">
          <h2 className="soft-section-title">Ringkasan Biaya</h2>
          <CostRow label="Biaya servis" value={order.serviceCost} />
          <CostRow label="Biaya antar/jemput" value={order.deliveryFee} />
          <div style={{ borderTop: '1px solid var(--border-color)', marginTop: 12, paddingTop: 12 }}>
            <CostRow label="Total transaksi" value={order.totalPrice} strong />
          </div>

          <div className="soft-info-box mt-4">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard size={17} color="var(--brand-primary)" />
              <strong>Pembayaran</strong>
            </div>
            <div className="soft-label">Status: {order.payment?.status || 'Belum ada data'}</div>
            <div className="soft-label">Metode: {order.payment?.paymentMethod || '-'}</div>
          </div>
        </div>
      </section>

      <section className="soft-card soft-card-pad">
        <h2 className="soft-section-title">Item Transaksi</h2>
        {order.items?.length ? (
          <div className="soft-list">
            {order.items.map((item: any) => (
              <div key={item.id} className="soft-list-card flex justify-between items-center gap-3">
                <div className="flex items-center gap-3">
                  <span className="soft-icon soft-icon-muted" style={{ width: 40, height: 40, flexBasis: 40 }}>
                    <Receipt size={17} />
                  </span>
                  <div>
                    <div style={{ fontWeight: 800 }}>{item.item?.name || 'Item'}</div>
                    <div className="soft-label">Qty {item.quantity} | {item.item?.type}</div>
                  </div>
                </div>
                <div style={{ fontWeight: 800 }}>{currency(item.priceSnapshot * item.quantity)}</div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ margin: 0 }}>Belum ada item transaksi.</p>
        )}
      </section>

      <section className="soft-card soft-card-pad">
        <h2 className="soft-section-title">Histori Status</h2>
        {order.statusHistory?.length ? (
          <div className="soft-list">
            {order.statusHistory.map((history: any) => (
              <div key={history.id} className="soft-info-box">
                <div className="flex justify-between items-center gap-3">
                  <span className={`badge ${statusClass(history.status)}`}>{history.status?.replaceAll('_', ' ')}</span>
                  <span className="soft-label">
                    <Calendar size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                    {new Date(history.createdAt).toLocaleString('id-ID')}
                  </span>
                </div>
                {history.notes && <p style={{ margin: '8px 0 0' }}>{history.notes}</p>}
              </div>
            ))}
          </div>
        ) : (
          <p style={{ margin: 0 }}>Belum ada histori status.</p>
        )}
      </section>
    </div>
  );
};

const InfoCard = ({ icon, title, rows }: { icon: ReactNode; title: string; rows: Array<[string, string]> }) => (
  <div className="soft-card soft-card-pad">
    <div className="flex items-center gap-3 mb-4">
      <span className="soft-icon">{icon}</span>
      <h2 className="soft-section-title" style={{ margin: 0 }}>{title}</h2>
    </div>
    <div className="soft-list">
      {rows.map(([label, value]) => (
        <div key={label}>
          <div className="soft-label">{label}</div>
          <div style={{ fontWeight: 700 }}>{value}</div>
        </div>
      ))}
    </div>
  </div>
);

const CostRow = ({ label, value, strong }: { label: string; value?: number; strong?: boolean }) => (
  <div className="flex justify-between items-center gap-3 mb-2">
    <span className="soft-label" style={strong ? { color: 'var(--text-primary)', fontWeight: 800 } : undefined}>{label}</span>
    <span style={{ fontWeight: strong ? 900 : 800, fontSize: strong ? '1.1rem' : undefined }}>{currency(value)}</span>
  </div>
);

export default OrderDetail;
