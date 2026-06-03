import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { 
  Store, MapPin, Star, Clock, ShoppingCart, 
  ChevronRight, Check, Package, Car, Calendar,
  Truck, Navigation, AlertCircle
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet marker icon
const customIcon = L.icon({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const LocationPicker = ({ onLocationSelect, position }: any) => {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng);
    },
  });
  return position ? <Marker position={position} icon={customIcon} /> : null;
};

interface ServiceItem {
  id: string;
  name: string;
  type: string;
  price: number;
  description: string;
  imageUrl?: string;
}

interface Mitra {
  id: string;
  name: string;
  address: string;
  imageUrl?: string;
  rating?: number;
}

interface Vehicle {
  id: string;
  plateNumber: string;
  brand: string;
}

const ShopDetail = () => {
  const { mitraId } = useParams();
  const navigate = useNavigate();
  const locationState = useLocation().state as { preselectedVehicleId?: string } | null;
  const [activeTab, setActiveTab] = useState<'katalog' | 'booking'>('katalog');
  
  // Helper to get image URL
  const getImageUrl = (url?: string, type: 'WORKSHOP' | 'SERVICE' | 'PART' = 'WORKSHOP') => {
    if (!url) {
      if (type === 'SERVICE') return 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80&w=500';
      if (type === 'PART') return 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&q=80&w=500';
      return 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&q=80&w=1200';
    }
    if (url.startsWith('http')) return url;
    const base = axios.defaults.baseURL?.replace('/api/v1', '') || 'http://localhost:3000';
    return `${base}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const [mitra, setMitra] = useState<Mitra | null>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [cart, setCart] = useState<ServiceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Booking Form State
  const [serviceType, setServiceType] = useState<'PICKUP_DELIVERY' | 'ON_SITE'>('PICKUP_DELIVERY');
  const [vehicleId, setVehicleId] = useState('');
  const [complaint, setComplaint] = useState('');
  const [address, setAddress] = useState('');
  const [pickupSchedule, setPickupSchedule] = useState('');
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [mitraRes, srvRes, vehRes, addrRes] = await Promise.all([
          axios.get('/user/mitra'),
          axios.get('/user/services', { params: { mitraId } }),
          axios.get('/user/vehicles'),
          axios.get('/user/addresses').catch(() => ({ data: { data: [] } }))
        ]);

        const selectedMitra = mitraRes.data.data.find((m: any) => m.id === mitraId);
        setMitra(selectedMitra);
        setServices(srvRes.data.data);
        setVehicles(vehRes.data.data);
        
        // Auto select preselected vehicle if matching
        if (locationState?.preselectedVehicleId && vehRes.data.data.some((v: any) => v.id === locationState.preselectedVehicleId)) {
          setVehicleId(locationState.preselectedVehicleId);
        } else if (vehRes.data.data.length > 0) {
          setVehicleId(vehRes.data.data[0].id);
        }

        // Set default address and coordinates
        const defaultAddr = (addrRes.data?.data || []).find((a: any) => a.isDefault);
        if (defaultAddr) {
          setAddress(defaultAddr.address);
          if (defaultAddr.latitude !== null && defaultAddr.longitude !== null) {
            setLocation({ lat: defaultAddr.latitude, lng: defaultAddr.longitude });
          }
        } else if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition((pos) => {
            setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          });
        }
      } catch (err) {
        console.error('Failed to fetch shop details', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [mitraId]);

  const toggleCart = (item: ServiceItem) => {
    setCart(prev => {
      const exists = prev.find(i => i.id === item.id);
      if (exists) return prev.filter(i => i.id !== item.id);
      return [...prev, item];
    });
  };

  const totalPrice = cart.reduce((sum, item) => sum + item.price, 0);

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setError('Pilih minimal 1 layanan di Katalog.');
      setActiveTab('katalog');
      return;
    }
    if (!location) {
      setError('Silakan tandai lokasi Anda di peta.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await axios.post('/user/orders', {
        mitraId,
        vehicleId,
        serviceType,
        complaint,
        address,
        latitude: location.lat,
        longitude: location.lng,
        pickupSchedule: pickupSchedule ? new Date(pickupSchedule).toISOString() : undefined,
        serviceIds: cart.map(i => i.id)
      });
      navigate('/customer/riwayat');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Gagal membuat pesanan');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <div className="p-10 text-center font-bold">MEMUAT DETAIL BENGKEL...</div>;
  if (!mitra) return <div className="p-10 text-center font-bold text-danger">BENGKEL TIDAK DITEMUKAN</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', marginBottom: '80px' }}>
      {/* Shop Header Banner */}
      <div className="shop-header-banner">
        <img 
          src={getImageUrl(mitra.imageUrl, 'WORKSHOP')} 
          alt={mitra.name}
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }}
        />
        <div style={{ position: 'relative', zIndex: 1, color: '#fff' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px', flexWrap: 'wrap' }}>
            <h1 className="shop-header-title">{mitra.name}</h1>
            <div className="badge badge-success" style={{ padding: '4px 12px' }}>VERIFIED</div>
          </div>
          <div className="shop-header-meta">
            <div className="flex items-center gap-2">
              <Star size={18} fill="var(--brand-primary)" color="var(--brand-primary)" /> {mitra.rating || '5.0'} (120 Ulasan)
            </div>
            <div className="flex items-center gap-2">
              <MapPin size={18} /> {mitra.address}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="shop-tabs-nav">
        <button 
          onClick={() => setActiveTab('katalog')}
          className="shop-tab-btn"
          style={{ 
            background: activeTab === 'katalog' ? '#fff' : 'transparent',
            color: activeTab === 'katalog' ? '#000' : '#888',
          }}
        >
          Katalog Layanan
        </button>
        <button 
          onClick={() => setActiveTab('booking')}
          className="shop-tab-btn"
          style={{ 
            background: activeTab === 'booking' ? '#fff' : 'transparent',
            color: activeTab === 'booking' ? '#000' : '#888',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
          }}
        >
          Janji Temu / Booking {cart.length > 0 && <span style={{ background: 'var(--brand-primary)', color: '#000', padding: '2px 6px', fontSize: '0.6rem' }}>{cart.length}</span>}
        </button>
      </div>

      {/* Tab Content */}
      <div style={{ flex: 1, padding: '24px 0' }}>
        {activeTab === 'katalog' ? (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', 
            gap: '12px' 
          }}>
            {services.map(srv => {
              const inCart = cart.find(i => i.id === srv.id);
              return (
                <div key={srv.id} style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  background: '#ffffff',
                  border: '1px solid rgba(255, 107, 44, 0.15)',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  boxShadow: 'var(--shadow-sm)',
                  height: '100%'
                }}>
                  <div style={{ height: '110px', background: '#f1f5f9', borderBottom: '1px solid #dfe6ef' }}>
                    <img 
                      src={getImageUrl(srv.imageUrl, srv.type as any)} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      alt={srv.name}
                    />
                  </div>
                  <div style={{ padding: '12px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '8px' }}>
                    <div>
                      <h3 style={{ 
                        fontSize: '0.85rem', 
                        fontWeight: 800, 
                        color: '#0f172a',
                        margin: '0 0 4px 0',
                        lineHeight: 1.25,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {srv.name}
                      </h3>
                      <p style={{ 
                        fontSize: '0.68rem', 
                        color: '#64748b', 
                        margin: 0,
                        lineHeight: 1.3,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {srv.description}
                      </p>
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
                      <div style={{ fontWeight: 900, fontSize: '0.88rem', color: '#0f172a' }}>
                        Rp {srv.price.toLocaleString('id-ID')}
                      </div>
                      <button 
                        onClick={() => toggleCart(srv)}
                        className={`btn ${inCart ? 'btn-secondary' : 'btn-primary'}`}
                        style={{ 
                          width: '100%',
                          padding: '8px 10px', 
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          borderRadius: '8px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px',
                          transition: 'all 0.2s',
                          border: inCart ? '1px solid #dfe6ef' : 'none'
                        }}
                      >
                        {inCart ? <><Check size={12} /> TERPILIH</> : 'TAMBAH'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="booking-card">
            <h2 style={{ fontSize: '1.25rem', marginBottom: '24px' }}>KONFIRMASI JADWAL & UNIT</h2>
            
            {error && (
              <div className="mb-6 p-4 text-xs font-bold" style={{ background: '#ffebee', color: 'var(--danger)', border: '1px solid var(--danger)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={16} /> ERROR: {error}
              </div>
            )}

            <form onSubmit={handleBooking} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Service Type Selection */}
              <div style={{ display: 'flex', border: '2px solid #000', padding: '2px', background: '#000' }}>
                <button 
                  type="button"
                  onClick={() => setServiceType('PICKUP_DELIVERY')}
                  style={{ 
                    flex: 1, padding: '12px', border: 'none', cursor: 'pointer', fontWeight: 900, fontSize: '0.75rem', textTransform: 'uppercase',
                    background: serviceType === 'PICKUP_DELIVERY' ? 'var(--brand-primary)' : '#fff',
                    color: '#000',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                  }}
                >
                  <Truck size={18} /> Antar Jemput
                </button>
                <button 
                  type="button"
                  onClick={() => setServiceType('ON_SITE')}
                  style={{ 
                    flex: 1, padding: '12px', border: 'none', cursor: 'pointer', fontWeight: 900, fontSize: '0.75rem', textTransform: 'uppercase',
                    background: serviceType === 'ON_SITE' ? 'var(--brand-primary)' : '#fff',
                    color: '#000',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                  }}
                >
                  <Navigation size={18} /> Servis Panggilan
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                <div className="input-group">
                  <label><Car size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> UNIT KENDARAAN</label>
                  <select 
                    className="input-field" 
                    value={vehicleId} 
                    onChange={(e) => setVehicleId(e.target.value)}
                    required
                    style={{ height: '42px', fontWeight: 700 }}
                  >
                    {vehicles.map(v => (
                      <option key={v.id} value={v.id}>{v.plateNumber} - {v.brand}</option>
                    ))}
                    {vehicles.length === 0 && <option>Belum ada kendaraan</option>}
                  </select>
                </div>

                <div className="input-group">
                  <label><Calendar size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> JADWAL PENGERJAAN</label>
                  <input 
                    type="datetime-local" 
                    className="input-field" 
                    value={pickupSchedule}
                    onChange={(e) => setPickupSchedule(e.target.value)}
                    required
                    style={{ height: '42px', fontWeight: 700 }}
                  />
                </div>
              </div>

              <div className="input-group">
                <label>KELUHAN / CATATAN TAMBAHAN</label>
                <textarea 
                  className="input-field"
                  placeholder="Contoh: Rem bunyi saat ditekan, oli rembes..."
                  style={{ minHeight: '80px', fontWeight: 600 }}
                  value={complaint}
                  onChange={(e) => setComplaint(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <label><MapPin size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> PIN POINT LOKASI {serviceType === 'ON_SITE' ? 'SERVIS' : 'PENJEMPUTAN'}</label>
                <div className="booking-map-shell booking-map-shell-compact">
                  <MapContainer 
                    center={location ? [location.lat, location.lng] : [-6.200000, 106.816666]} 
                    zoom={13} 
                    key={location ? `${location.lat}-${location.lng}` : 'default'}
                    style={{ height: '100%', width: '100%' }}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    <LocationPicker onLocationSelect={setLocation} position={location} />
                  </MapContainer>
                </div>
              </div>

              <div className="input-group">
                <label>ALAMAT LENGKAP DETAIL</label>
                <textarea 
                  className="input-field"
                  placeholder="Nama Jalan, No Rumah, Patokan..."
                  style={{ minHeight: '60px', fontWeight: 600 }}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>

              {/* Order Summary in Booking Tab */}
              <div style={{ background: '#f4f4f4', padding: '20px', border: '2px solid #000' }}>
                <h4 style={{ fontSize: '0.8rem', marginBottom: '12px' }}>RINGKASAN LAYANAN TERPILIH</h4>
                {cart.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, marginBottom: '4px' }}>
                    <span>{item.name.toUpperCase()}</span>
                    <span>Rp {item.price.toLocaleString('id-ID')}</span>
                  </div>
                ))}
                <div style={{ borderTop: '2px solid #000', marginTop: '12px', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontWeight: 900 }}>
                  <span>TOTAL ESTIMASI</span>
                  <span className="text-brand">Rp {totalPrice.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary btn-full" 
                disabled={isSubmitting || cart.length === 0}
                style={{ padding: '16px' }}
              >
                {isSubmitting ? 'MENGIRIM PESANAN...' : 'KONFIRMASI BOOKING'}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Cart Bottom Bar */}
      {cart.length > 0 && activeTab === 'katalog' && (
        <div className="cart-bottom-bar">
          <div className="flex items-center gap-4">
            <div style={{ background: 'var(--brand-primary)', color: '#000', padding: '8px', fontWeight: 900 }}>
              <ShoppingCart size={20} />
            </div>
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 900 }}>{cart.length} LAYANAN TERPILIH</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--brand-primary)', fontWeight: 800 }}>ESTIMASI: Rp {totalPrice.toLocaleString('id-ID')}</div>
            </div>
          </div>
          <button 
            onClick={() => setActiveTab('booking')}
            className="btn btn-primary" 
            style={{ background: 'var(--brand-primary)', color: '#000', border: 'none', padding: '10px 24px' }}
          >
            LANJUT BOOKING <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
};

export default ShopDetail;
