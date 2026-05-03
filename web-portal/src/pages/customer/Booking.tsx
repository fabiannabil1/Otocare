import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';
import { Wrench, MapPin, Car, Calendar, Store, Truck, Navigation } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet marker icon
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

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

const LocationPicker = ({ onLocationSelect, position }: any) => {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng);
    },
  });
  return position ? <Marker position={position} /> : null;
};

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
        <h2>Booking Servis</h2>
        <p>Pilih layanan terbaik untuk kendaraan Anda.</p>
      </div>

      <div className="glass-panel" style={{ borderTop: '4px solid var(--brand-primary)' }}>
        {error && <div className="mb-3 p-2 text-danger text-sm text-center" style={{ background: 'rgba(239, 68, 68, 0.1)', borderRadius: '8px' }}>{error}</div>}
        
        <form onSubmit={handleBooking} className="flex flex-col gap-4">
          
          <div className="p-3 mb-2 rounded" style={{ background: 'var(--brand-glow)', border: '1px solid var(--brand-primary)' }}>
            <div className="flex items-center gap-2">
              <Store size={18} color="var(--brand-primary)" />
              <span style={{ fontWeight: 600, color: 'var(--brand-primary)' }}>Bengkel: {mitraName || 'Memuat...'}</span>
            </div>
          </div>

          {/* Tipe Servis */}
          <div className="flex gap-4 mb-2">
             <div 
               className={`flex-1 p-4 rounded-lg border-2 cursor-pointer text-center transition-all ${serviceType === 'PICKUP_DELIVERY' ? 'border-brand bg-brand-glow' : 'border-glass'}`}
               onClick={() => setServiceType('PICKUP_DELIVERY')}
             >
                <Truck size={24} className="mx-auto mb-2" color={serviceType === 'PICKUP_DELIVERY' ? 'var(--brand-primary)' : 'var(--text-muted)'} />
                <div style={{ fontWeight: 700 }}>Antar Jemput</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Mekanik jemput motor Anda</div>
             </div>
             <div 
               className={`flex-1 p-4 rounded-lg border-2 cursor-pointer text-center transition-all ${serviceType === 'ON_SITE' ? 'border-brand bg-brand-glow' : 'border-glass'}`}
               onClick={() => setServiceType('ON_SITE')}
             >
                <Navigation size={24} className="mx-auto mb-2" color={serviceType === 'ON_SITE' ? 'var(--brand-primary)' : 'var(--text-muted)'} />
                <div style={{ fontWeight: 700 }}>Servis Panggilan</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Mekanik datang ke lokasi Anda</div>
             </div>
          </div>
          
          {/* Kendaraan & Layanan */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '20px' }}>
            <div className="flex flex-col gap-4">
               <div>
                  <label className="flex items-center gap-2 mb-2 label-bold">
                    <Car size={18} /> Pilih Kendaraan
                  </label>
                  <select 
                    className="input-field" 
                    value={vehicleId} 
                    onChange={(e) => setVehicleId(e.target.value)}
                    required
                  >
                    {vehicles.map(v => (
                      <option key={v.id} value={v.id}>{v.plateNumber} - {v.brand}</option>
                    ))}
                  </select>
               </div>

               <div>
                  <label className="flex items-center gap-2 mb-2 label-bold">
                    Keluhan
                  </label>
                  <textarea 
                    className="input-field"
                    placeholder="Contoh: Mesin brebet..."
                    style={{ minHeight: '120px' }}
                    value={complaint}
                    onChange={(e) => setComplaint(e.target.value)}
                    required
                  />
               </div>
            </div>

            <div>
              <label className="flex items-center gap-2 mb-2 label-bold">
                <Wrench size={18} /> Pilih Layanan
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', maxHeight: '250px', overflowY: 'auto' }}>
                {services.map(srv => {
                  const isSelected = selectedServices.includes(srv.id);
                  return (
                    <div 
                      key={srv.id}
                      onClick={() => handleToggleService(srv.id)}
                      className={`p-3 rounded-md border cursor-pointer transition-all ${isSelected ? 'border-brand bg-brand-glow' : 'border-glass bg-tertiary'}`}
                    >
                      <div className="flex justify-between items-start">
                        <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{srv.name}</div>
                      </div>
                      <div className="flex justify-between items-center mt-2">
                        <span className="badge" style={{ fontSize: '0.65rem' }}>{srv.type}</span>
                        <span style={{ color: 'var(--brand-primary)', fontWeight: 700, fontSize: '0.85rem' }}>Rp {srv.price.toLocaleString('id-ID')}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Lokasi Pin Point Maps */}
          <div>
            <label className="flex items-center gap-2 mb-2 label-bold">
              <MapPin size={18} /> Pin Point Lokasi {serviceType === 'ON_SITE' ? 'Servis' : 'Penjemputan'}
            </label>
            <div style={{ height: '300px', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '2px solid var(--glass-border)' }}>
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
            <p className="mt-1 text-muted" style={{ fontSize: '0.75rem' }}>Klik pada peta untuk memindahkan Pin Point lokasi Anda.</p>
          </div>

          {/* Alamat & Jadwal */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <label className="flex items-center gap-2 mb-2 label-bold">
                Alamat Detail
              </label>
              <textarea 
                className="input-field"
                placeholder="Patokan, Nama Perumahan, No Rumah..."
                style={{ minHeight: '80px' }}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="flex items-center gap-2 mb-2 label-bold">
                <Calendar size={18} /> Jadwal (Opsional)
              </label>
              <input 
                type="datetime-local" 
                className="input-field" 
                value={pickupSchedule}
                onChange={(e) => setPickupSchedule(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--glass-border)' }}>
            <button type="submit" className="btn btn-primary btn-full" disabled={isLoading || vehicles.length === 0}>
              {isLoading ? 'Mengirim Booking...' : 'Konfirmasi & Cari Mekanik'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default Booking;
