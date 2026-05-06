import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { Wrench, MapPin, Car, Calendar, Store, Truck, Navigation, AlertCircle, Check } from 'lucide-react';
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

interface Vehicle {
  id: string;
  plateNumber: string;
  brand: string;
}

interface ServiceItem {
  id: string;
  name: string;
  type: string;
  price: number;
  description: string;
  imageUrl?: string;
}

const Booking = () => {
  const { mitraId } = useParams();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [mitraName, setMitraName] = useState('');
  
  // Form State
  const [serviceType, setServiceType] = useState<'PICKUP_DELIVERY' | 'ON_SITE'>('PICKUP_DELIVERY');
  const [vehicleId, setVehicleId] = useState('');
  const [complaint, setComplaint] = useState('');
  const [address, setAddress] = useState('');
  const [pickupSchedule, setPickupSchedule] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Get current location as default
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      });
    }

    const fetchData = async () => {
      try {
        const [vehRes, srvRes, mitraRes] = await Promise.all([
          axios.get('/user/vehicles'),
          axios.get('/user/services', { params: { mitraId } }),
          axios.get('/user/mitra') 
        ]);
        setVehicles(vehRes.data.data);
        if (vehRes.data.data.length > 0) setVehicleId(vehRes.data.data[0].id);
        setServices(srvRes.data.data);
        const selectedMitra = mitraRes.data.data.find((m: any) => m.id === mitraId);
        if (selectedMitra) setMitraName(selectedMitra.name);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const handleToggleService = (id: string) => {
    setSelectedServices(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedServices.length === 0) {
      setError('Pilih minimal 1 jenis servis.');
      return;
    }
    if (!location) {
      setError('Silakan tandai lokasi Anda di peta (Pin Point).');
      return;
    }
    
    setError('');
    setIsLoading(true);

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
        serviceIds: selectedServices
      });
      navigate('/customer/riwayat');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Gagal membuat pesanan');
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-4">
        <h1 style={{ borderBottom: '3px solid #000', margin: 0, paddingBottom: '10px' }}>BOOKING SERVIS</h1>
        <p style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginTop: '8px' }}>
          Lengkapi data untuk reservasi teknisi Ottocare
        </p>
      </div>

      <div className="card" style={{ border: '2px solid #000', padding: '32px' }}>
        {error && (
          <div className="mb-6 p-4 text-xs font-bold" style={{ background: '#ffebee', color: 'var(--danger)', border: '1px solid var(--danger)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={16} /> ERROR: {error}
          </div>
        )}
        
        <form onSubmit={handleBooking} className="flex flex-col gap-8">
          
          <div style={{ background: '#000', color: '#fff', padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Store size={18} />
            <span style={{ fontWeight: 900, textTransform: 'uppercase', fontSize: '0.9rem' }}>BENGKEL: {mitraName || 'MEMUAT...'}</span>
          </div>

          {/* Tipe Servis */}
          <div>
            <label className="input-group label" style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '8px', display: 'block' }}>TIPE LAYANAN</label>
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
          </div>
          
          {/* Kendaraan & Layanan */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            <div className="flex flex-col gap-6">
               <div className="input-group">
                  <label><Car size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> UNIT KENDARAAN</label>
                  <select 
                    className="input-field" 
                    value={vehicleId} 
                    onChange={(e) => setVehicleId(e.target.value)}
                    required
                    style={{ fontWeight: 700, height: '42px' }}
                  >
                    {vehicles.map(v => (
                      <option key={v.id} value={v.id}>{v.plateNumber} - {v.brand}</option>
                    ))}
                    {vehicles.length === 0 && <option>Belum ada kendaraan</option>}
                  </select>
               </div>

               <div className="input-group">
                  <label>KELUHAN UTAMA</label>
                  <textarea 
                    className="input-field"
                    placeholder="Contoh: Mesin brebet, suara kasar..."
                    style={{ minHeight: '120px', fontWeight: 600 }}
                    value={complaint}
                    onChange={(e) => setComplaint(e.target.value)}
                    required
                  />
               </div>
            </div>

            <div className="input-group">
              <label><Wrench size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> DETAIL LAYANAN</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px', maxHeight: '250px', overflowY: 'auto', border: '2px solid #000', padding: '12px' }}>
                {services.map(srv => {
                  const isSelected = selectedServices.includes(srv.id);
                  return (
                    <div 
                      key={srv.id}
                      onClick={() => handleToggleService(srv.id)}
                      style={{ 
                        padding: '12px', 
                        border: '1px solid #000', 
                        cursor: 'pointer', 
                        background: isSelected ? '#000' : '#fff',
                        color: isSelected ? '#fff' : '#000',
                        transition: 'all 0.1s ease'
                      }}
                    >
                      <div className="flex justify-between items-center">
                        <div style={{ fontWeight: 900, fontSize: '0.8rem' }}>{srv.name.toUpperCase()}</div>
                        {isSelected && <Check size={14} />}
                      </div>
                      <div className="flex justify-between items-center mt-2">
                        <span style={{ fontSize: '0.6rem', fontWeight: 700, background: isSelected ? '#444' : '#eee', padding: '2px 6px' }}>{srv.type}</span>
                        <span style={{ color: isSelected ? 'var(--brand-primary)' : '#000', fontWeight: 900, fontSize: '0.85rem' }}>Rp {srv.price.toLocaleString('id-ID')}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Lokasi Pin Point Maps */}
          <div className="input-group">
            <label>
              <MapPin size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> 
              PIN POINT LOKASI {serviceType === 'ON_SITE' ? 'PENGERJAAN' : 'PENJEMPUTAN'}
            </label>
            <div style={{ height: '300px', border: '2px solid #000', overflow: 'hidden' }}>
              <MapContainer 
                center={location ? [location.lat, location.lng] : [-6.200000, 106.816666]} 
                zoom={13} 
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <LocationPicker onLocationSelect={setLocation} position={location} />
              </MapContainer>
            </div>
            <p style={{ fontSize: '0.65rem', fontWeight: 700, color: '#666', marginTop: '8px', textTransform: 'uppercase' }}>
              * Klik pada peta untuk memindahkan Pin Point lokasi presisi
            </p>
          </div>

          {/* Alamat & Jadwal */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            <div className="input-group">
              <label>ALAMAT LENGKAP DETAIL</label>
              <textarea 
                className="input-field"
                placeholder="Patokan, Nama Perumahan, No Rumah..."
                style={{ minHeight: '80px', fontWeight: 600 }}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <label><Calendar size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> JADWAL JEMPUT / DATANG</label>
              <input 
                type="datetime-local" 
                className="input-field" 
                value={pickupSchedule}
                onChange={(e) => setPickupSchedule(e.target.value)}
                style={{ fontWeight: 700, height: '42px' }}
                required
              />
            </div>
          </div>

          <div className="mt-4 pt-8" style={{ borderTop: '2px solid #eee' }}>
            <button type="submit" className="btn btn-primary btn-full" disabled={isLoading || vehicles.length === 0} style={{ padding: '16px' }}>
              {isLoading ? 'MEMPROSES PESANAN...' : 'KONFIRMASI & CARI MEKANIK'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default Booking;
