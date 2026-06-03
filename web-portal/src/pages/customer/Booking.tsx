import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import {
  Wrench, MapPin, Car, Calendar, Store, Truck, Navigation,
  AlertCircle, Check, ChevronLeft, ChevronRight, Clock,
  ArrowRight, FileText, CheckCircle, ArrowLeft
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

interface Vehicle {
  id: string;
  plateNumber: string;
  brand: string;
  model: string | null;
  nickname: string | null;
}

interface ActiveOrder {
  vehicleId: string;
  ticketId: string;
  status: string;
}

interface MasterItem {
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
  phone: string;
  imageUrl?: string;
}

interface SavedAddress {
  id: string;
  label: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  isDefault: boolean;
}

const STEPS = [
  { key: 'vehicle', label: 'Kendaraan', icon: <Car size={14} /> },
  { key: 'serviceType', label: 'Layanan', icon: <Truck size={14} /> },
  { key: 'location', label: 'Alamat', icon: <MapPin size={14} /> },
  { key: 'mitra', label: 'Bengkel', icon: <Store size={14} /> },
  { key: 'services', label: 'Servis', icon: <Wrench size={14} /> },
  { key: 'confirm', label: 'Konfirmasi', icon: <CheckCircle size={14} /> },
];

const SERVICE_TYPE_DISPLAY: Record<string, { label: string; icon: React.ReactNode; desc: string }> = {
  DROP_OFF: { label: 'Drop Off', icon: <Navigation size={32} />, desc: 'Antar motor sendiri ke bengkel' },
  PICKUP_DELIVERY: { label: 'Antar Jemput', icon: <Truck size={32} />, desc: 'Motor dijemput dan diantar kembali' },
  SCHEDULE: { label: 'Jadwalkan', icon: <Calendar size={32} />, desc: 'Tentukan jadwal kunjungan ke bengkel' },
};

const Booking = () => {
  const { mitraId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const preselectedVehicleId = (location.state as any)?.preselectedVehicleId || '';

  // Data
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [mitras, setMitras] = useState<Mitra[]>([]);
  const [services, setServices] = useState<MasterItem[]>([]);
  const [activeOrders, setActiveOrders] = useState<ActiveOrder[]>([]);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);

  // Wizard
  const [currentStep, setCurrentStep] = useState(0);

  // Form State
  const [serviceType, setServiceType] = useState<'DROP_OFF' | 'PICKUP_DELIVERY' | 'SCHEDULE'>('DROP_OFF');
  const [vehicleId, setVehicleId] = useState('');
  const [complaint, setComplaint] = useState('');
  const [address, setAddress] = useState('');
  const [pickupLocation, setPickupLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [pickupSchedule, setPickupSchedule] = useState('');
  const [selectedMitraId, setSelectedMitraId] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch all data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vehRes, mitraRes, ordersRes, addrRes] = await Promise.all([
          axios.get('/user/vehicles'),
          axios.get('/user/mitra'),
          axios.get('/user/orders'),
          axios.get('/user/addresses')
        ]);
        setVehicles(vehRes.data.data);
        setMitras(mitraRes.data.data);

        const active: ActiveOrder[] = (ordersRes.data.data || [])
          .filter((o: any) => !['FINISHED', 'CANCELLED'].includes(o.status))
          .map((o: any) => ({ vehicleId: o.vehicleId, ticketId: o.ticketId, status: o.status }));
        setActiveOrders(active);

        const addrs: SavedAddress[] = addrRes.data.data || [];
        setSavedAddresses(addrs);

        // Pre-select vehicle
        const activeVehicleIds = new Set(active.map(a => a.vehicleId));
        if (preselectedVehicleId && !activeVehicleIds.has(preselectedVehicleId)) {
          setVehicleId(preselectedVehicleId);
        } else {
          const available = vehRes.data.data.find((v: Vehicle) => !activeVehicleIds.has(v.id));
          if (available) setVehicleId(available.id);
          else if (vehRes.data.data.length > 0) setVehicleId(vehRes.data.data[0].id);
        }

        // Pre-select mitra if mitraId in URL
        if (mitraId) {
          setSelectedMitraId(mitraId);
          const srvRes = await axios.get('/user/services', { params: { mitraId } });
          setServices(srvRes.data.data);
        }

        // Default address
        const defaultAddr = addrs.find(a => a.isDefault);
        if (defaultAddr) {
          setSelectedAddressId(defaultAddr.id);
          setAddress(defaultAddr.address);
          if (defaultAddr.latitude && defaultAddr.longitude) {
            setPickupLocation({ lat: defaultAddr.latitude, lng: defaultAddr.longitude });
          }
        }

        // Try geolocation
        if (navigator.geolocation && !defaultAddr) {
          navigator.geolocation.getCurrentPosition((pos) => {
            setPickupLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          });
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const activeOrderForSelected = activeOrders.find(o => o.vehicleId === vehicleId);
  const selectedMitra = mitras.find(m => m.id === selectedMitraId);

  // When mitra changes, fetch its services
  useEffect(() => {
    if (selectedMitraId) {
      axios.get('/user/services', { params: { mitraId: selectedMitraId } })
        .then(res => setServices(res.data.data))
        .catch(() => {});
    }
  }, [selectedMitraId]);

  const handleToggleService = (id: string) => {
    setSelectedServices(prev =>
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const totalPrice = services
    .filter(s => selectedServices.includes(s.id))
    .reduce((sum, s) => sum + s.price, 0);

  const canProceedStep = (): boolean => {
    switch (currentStep) {
      case 0: return !!vehicleId && !isVehicleBusy();
      case 1: return !!serviceType;
      case 2:
        if (serviceType === 'PICKUP_DELIVERY') return !!address && !!pickupLocation;
        if (serviceType === 'SCHEDULE') return !!pickupSchedule;
        return true; // DROP_OFF
      case 3: return !!selectedMitraId;
      case 4: return selectedServices.length > 0;
      case 5: return true;
      default: return false;
    }
  };

  const isVehicleBusy = () => !!activeOrderForSelected;

  const handleNext = () => {
    // For DROP_OFF, skip step 2 (location)
    if (currentStep === 1 && serviceType === 'DROP_OFF') {
      setCurrentStep(3); // skip to mitra
      return;
    }
    if (currentStep < 5) setCurrentStep(prev => prev + 1);
  };

  const handlePrev = () => {
    if (currentStep === 3 && serviceType === 'DROP_OFF') {
      setCurrentStep(1);
      return;
    }
    if (currentStep > 0) setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    setError('');
    setIsSubmitting(true);
    try {
      await axios.post('/user/orders', {
        mitraId: selectedMitraId,
        vehicleId,
        serviceType,
        complaint,
        address: address || undefined,
        latitude: pickupLocation?.lat,
        longitude: pickupLocation?.lng,
        pickupSchedule: pickupSchedule ? new Date(pickupSchedule).toISOString() : undefined,
        serviceIds: selectedServices
      });
      navigate('/customer/riwayat');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Gagal membuat pesanan');
      setIsSubmitting(false);
    }
  };

  const getStepClass = (idx: number) => {
    if (idx === currentStep) return 'active';
    if (idx < currentStep) return 'done';
    return '';
  };

  const renderStepIndicator = () => (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '24px',
      gap: '0',
      flexWrap: 'wrap'
    }}>
      {STEPS.map((step, idx) => (
        <React.Fragment key={step.key}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
              minWidth: '60px',
              cursor: idx < currentStep ? 'pointer' : 'default',
              opacity: idx > currentStep ? 0.4 : 1,
            }}
            onClick={() => { if (idx < currentStep) setCurrentStep(idx); }}
          >
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: idx < currentStep ? '#10b981' : idx === currentStep ? '#ff6b2c' : '#e2e8f0',
              color: idx <= currentStep ? '#fff' : '#94a3b8',
              fontWeight: 900,
              fontSize: '0.75rem',
              transition: 'all 0.3s ease',
              boxShadow: idx === currentStep ? '0 0 0 4px rgba(255,107,44,0.2)' : 'none',
            }}>
              {idx < currentStep ? <Check size={16} /> : step.icon}
            </div>
            <span style={{
              fontSize: '0.6rem',
              fontWeight: 700,
              color: idx <= currentStep ? '#1e293b' : '#94a3b8',
              textTransform: 'uppercase',
              letterSpacing: '0.5px'
            }}>
              {step.label}
            </span>
          </div>
          {idx < STEPS.length - 1 && (
            <div style={{
              width: '24px',
              height: '2px',
              background: idx < currentStep ? '#10b981' : '#e2e8f0',
              marginBottom: '20px',
              transition: 'all 0.3s ease'
            }} />
          )}
        </React.Fragment>
      ))}
    </div>
  );

  const renderStepContent = () => {
    switch (currentStep) {
      // Step 1: Select Vehicle
      case 0:
        return (
          <div className="flex flex-col gap-4">
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
              Pilih Kendaraan
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
              Pilih motor yang akan diservis dari garasi Anda.
            </p>

            {vehicles.length === 0 ? (
              <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '12px', padding: '24px', textAlign: 'center' }}>
                <Car size={40} style={{ color: '#ff6b2c', marginBottom: '12px' }} />
                <p style={{ fontWeight: 700, color: '#c2410c', margin: '0 0 16px' }}>
                  Belum ada kendaraan terdaftar di garasi Anda.
                </p>
                <button
                  className="btn btn-primary"
                  onClick={() => navigate('/customer')}
                  style={{ background: '#ff6b2c', borderColor: '#ff6b2c' }}
                >
                  Daftarkan Kendaraan Dulu
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {vehicles.map(v => {
                  const isBusy = activeOrders.some(o => o.vehicleId === v.id);
                  return (
                    <div
                      key={v.id}
                      onClick={() => !isBusy && setVehicleId(v.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        padding: '14px 16px',
                        border: vehicleId === v.id ? '2px solid #ff6b2c' : isBusy ? '1px solid #fed7aa' : '1px solid #e2e8f0',
                        borderRadius: '12px',
                        cursor: isBusy ? 'not-allowed' : 'pointer',
                        background: vehicleId === v.id ? '#fff7ed' : isBusy ? '#fefce8' : '#fff',
                        opacity: isBusy ? 0.65 : 1,
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '10px',
                        background: vehicleId === v.id ? '#ff6b2c' : '#f1f5f9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}>
                        <Car size={20} color={vehicleId === v.id ? '#fff' : '#64748b'} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 800, fontSize: '0.88rem', color: '#1e293b' }}>
                          {v.plateNumber}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600 }}>
                          {v.nickname || v.brand} {v.model ? `— ${v.model}` : ''}
                        </div>
                      </div>
                      {isBusy && (
                        <span style={{
                          fontSize: '0.64rem',
                          fontWeight: 700,
                          color: '#b45309',
                          background: '#fef3c7',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          whiteSpace: 'nowrap'
                        }}>
                          Sedang Diservis
                        </span>
                      )}
                      {vehicleId === v.id && (
                        <Check size={18} color="#ff6b2c" />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {activeOrderForSelected && (
              <div style={{
                background: '#fff5f5',
                border: '1px solid #fecaca',
                borderRadius: '10px',
                padding: '12px 14px',
                fontSize: '0.78rem',
                fontWeight: 700,
                color: '#dc2626',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <AlertCircle size={16} />
                Kendaraan ini memiliki order aktif: {activeOrderForSelected.ticketId}
              </div>
            )}

            {/* Complaint */}
            <div className="input-group mt-2">
              <label style={{
                fontSize: '0.75rem',
                fontWeight: 800,
                color: '#475569',
                marginBottom: '6px',
                display: 'block',
                textTransform: 'uppercase'
              }}>
                Keluhan Utama *
              </label>
              <textarea
                className="input-field"
                placeholder="Contoh: Mesin brebet, suara kasar saat gas, rem blong..."
                style={{ minHeight: '90px', fontWeight: 600, fontSize: '0.82rem' }}
                value={complaint}
                onChange={(e) => setComplaint(e.target.value)}
                required
              />
            </div>
          </div>
        );

      // Step 2: Select Service Type
      case 1:
        return (
          <div className="flex flex-col gap-4">
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
              Tipe Layanan
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
              Bagaimana Anda ingin melakukan servis kali ini?
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '8px' }}>
              {(Object.keys(SERVICE_TYPE_DISPLAY) as Array<'DROP_OFF' | 'PICKUP_DELIVERY' | 'SCHEDULE'>).map(type => {
                const info = SERVICE_TYPE_DISPLAY[type];
                const isActive = serviceType === type;
                return (
                  <div
                    key={type}
                    onClick={() => setServiceType(type)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                      padding: '16px',
                      border: isActive ? '2px solid #ff6b2c' : '1px solid #e2e8f0',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      background: isActive ? '#fff7ed' : '#fff',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: '12px',
                      background: isActive ? '#ff6b2c' : '#f1f5f9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      color: isActive ? '#fff' : '#64748b',
                    }}>
                      {info.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#1e293b' }}>
                        {info.label}
                      </div>
                      <div style={{ fontSize: '0.74rem', color: '#64748b', marginTop: '2px' }}>
                        {info.desc}
                      </div>
                    </div>
                    {isActive && (
                      <div style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        background: '#ff6b2c',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Check size={12} color="#fff" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );

      // Step 3: Location / Schedule (conditional)
      case 2:
        if (serviceType === 'PICKUP_DELIVERY') {
          return (
            <div className="flex flex-col gap-4">
              <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
                Alamat Penjemputan
              </h3>
              <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
                Tentukan alamat dan lokasi untuk penjemputan motor Anda.
              </p>

              {/* Saved Addresses */}
              {savedAddresses.length > 0 && (
                <div className="input-group">
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', marginBottom: '6px', display: 'block' }}>
                    PILIH ALAMAT TERSIMPAN
                  </label>
                  <select
                    className="input-field"
                    value={selectedAddressId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSelectedAddressId(id);
                      if (id === '') {
                        setAddress('');
                      } else {
                        const selected = savedAddresses.find(a => a.id === id);
                        if (selected) {
                          setAddress(selected.address);
                          if (selected.latitude && selected.longitude) {
                            setPickupLocation({ lat: selected.latitude, lng: selected.longitude });
                          }
                        }
                      }
                    }}
                    style={{ fontWeight: 700, height: '42px', marginBottom: '8px' }}
                  >
                    <option value="">-- Tulis alamat manual --</option>
                    {savedAddresses.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.label}{a.isDefault ? ' ⭐' : ''} — {a.address.substring(0, 50)}{a.address.length > 50 ? '...' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="input-group">
                <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', marginBottom: '6px', display: 'block' }}>
                  ALAMAT LENGKAP *
                </label>
                <textarea
                  className="input-field"
                  placeholder="Nama jalan, patokan, perumahan, blok, no rumah..."
                  style={{ minHeight: '70px', fontWeight: 600 }}
                  value={address}
                  onChange={(e) => { setAddress(e.target.value); setSelectedAddressId(''); }}
                  required
                />
              </div>

              {/* Map */}
              <div>
                <label style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', marginBottom: '6px', display: 'block' }}>
                  <MapPin size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                  PIN POINT LOKASI *
                </label>
                <div style={{ height: '220px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                  <MapContainer
                    center={pickupLocation ? [pickupLocation.lat, pickupLocation.lng] : [-6.200000, 106.816666]}
                    zoom={13}
                    style={{ height: '100%', width: '100%' }}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    />
                    <LocationPicker onLocationSelect={setPickupLocation} position={pickupLocation} />
                  </MapContainer>
                </div>
                <p style={{ fontSize: '0.65rem', fontWeight: 600, color: '#94a3b8', marginTop: '4px' }}>
                  Klik pada peta untuk memindahkan pin point lokasi
                </p>
              </div>
            </div>
          );
        }

        if (serviceType === 'SCHEDULE') {
          return (
            <div className="flex flex-col gap-4">
              <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
                Jadwal Servis
              </h3>
              <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
                Pilih tanggal dan waktu kunjungan ke bengkel.
              </p>

              <div style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '16px',
                padding: '24px',
                textAlign: 'center',
              }}>
                <Calendar size={40} color="#ff6b2c" style={{ marginBottom: '12px' }} />
                <div style={{ fontWeight: 800, fontSize: '0.88rem', color: '#334155', marginBottom: '16px' }}>
                  Pilih waktu yang sesuai untuk Anda
                </div>
                <input
                  type="datetime-local"
                  className="input-field"
                  value={pickupSchedule}
                  onChange={(e) => setPickupSchedule(e.target.value)}
                  style={{
                    fontWeight: 700,
                    height: '48px',
                    fontSize: '0.9rem',
                    textAlign: 'center',
                    maxWidth: '300px',
                  }}
                  required
                  min={new Date().toISOString().slice(0, 16)}
                />
              </div>
            </div>
          );
        }

        // DROP_OFF — should not render (handled by skip in handleNext)
        return null;

      // Step 4: Select Mitra
      case 3:
        return (
          <div className="flex flex-col gap-4">
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
              Pilih Bengkel
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
              Pilih bengkel mitra untuk servis kendaraan Anda.
            </p>

            {mitras.length === 0 ? (
              <div style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '32px',
                textAlign: 'center'
              }}>
                <Store size={40} color="#94a3b8" style={{ marginBottom: '12px' }} />
                <p style={{ fontWeight: 700, color: '#64748b' }}>Tidak ada bengkel tersedia saat ini.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {mitras.map(m => {
                  const isSelected = selectedMitraId === m.id;
                  return (
                    <div
                      key={m.id}
                      onClick={() => setSelectedMitraId(m.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        padding: '14px 16px',
                        border: isSelected ? '2px solid #ff6b2c' : '1px solid #e2e8f0',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        background: isSelected ? '#fff7ed' : '#fff',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '10px',
                        background: isSelected ? '#ff6b2c' : '#f1f5f9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        overflow: 'hidden'
                      }}>
                        {m.imageUrl ? (
                          <img
                            src={m.imageUrl.startsWith('http') ? m.imageUrl : `http://localhost:3000${m.imageUrl.startsWith('/') ? '' : '/'}${m.imageUrl}`}
                            alt={m.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <Store size={20} color={isSelected ? '#fff' : '#64748b'} />
                        )}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 800, fontSize: '0.88rem', color: '#1e293b' }}>
                          {m.name}
                        </div>
                        <div style={{ fontSize: '0.72rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <MapPin size={11} /> {m.address}
                        </div>
                      </div>
                      {isSelected && <Check size={18} color="#ff6b2c" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );

      // Step 5: Select Services
      case 4:
        return (
          <div className="flex flex-col gap-4">
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
              Pilih Layanan
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
              {selectedMitra ? (
                <>Pilih layanan dari <strong>{selectedMitra.name}</strong></>
              ) : (
                'Pilih bengkel terlebih dahulu di langkah sebelumnya.'
              )}
            </p>

            {!selectedMitraId ? (
              <div style={{
                background: '#fff7ed',
                border: '1px solid #fed7aa',
                borderRadius: '12px',
                padding: '20px',
                textAlign: 'center',
                color: '#c2410c',
                fontWeight: 700
              }}>
                Pilih bengkel dulu di langkah sebelumnya.
              </div>
            ) : services.length === 0 ? (
              <div style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '20px',
                textAlign: 'center',
                color: '#64748b',
                fontWeight: 700
              }}>
                Bengkel ini belum memiliki daftar layanan.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {services.map(srv => {
                  const isSelected = selectedServices.includes(srv.id);
                  return (
                    <div
                      key={srv.id}
                      onClick={() => handleToggleService(srv.id)}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '12px 14px',
                        border: isSelected ? '2px solid #ff6b2c' : '1px solid #e2e8f0',
                        borderRadius: '10px',
                        cursor: 'pointer',
                        background: isSelected ? '#fff7ed' : '#fff',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 800, fontSize: '0.84rem', color: '#1e293b' }}>
                          {srv.name}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                          <span style={{
                            fontSize: '0.62rem',
                            fontWeight: 700,
                            padding: '2px 6px',
                            borderRadius: '4px',
                            background: srv.type === 'SERVICE' ? '#dbeafe' : '#dcfce7',
                            color: srv.type === 'SERVICE' ? '#1d4ed8' : '#15803d',
                          }}>
                            {srv.type === 'SERVICE' ? 'JASA' : 'PART'}
                          </span>
                          {srv.description && (
                            <span style={{ fontSize: '0.68rem', color: '#94a3b8' }}>
                              {srv.description.substring(0, 40)}{srv.description.length > 40 ? '...' : ''}
                            </span>
                          )}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', marginLeft: '12px' }}>
                        <div style={{ fontWeight: 900, fontSize: '0.88rem', color: '#ff6b2c' }}>
                          Rp {srv.price.toLocaleString('id-ID')}
                        </div>
                      </div>
                      {isSelected && (
                        <div style={{
                          width: '20px', height: '20px', borderRadius: '50%',
                          background: '#ff6b2c', display: 'flex', alignItems: 'center',
                          justifyContent: 'center', marginLeft: '10px', flexShrink: 0
                        }}>
                          <Check size={11} color="#fff" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {selectedServices.length > 0 && (
              <div style={{
                background: '#1e293b',
                borderRadius: '10px',
                padding: '14px 16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                color: '#fff'
              }}>
                <span style={{ fontWeight: 700, fontSize: '0.8rem' }}>Total Estimasi</span>
                <span style={{ fontWeight: 900, fontSize: '1.1rem', color: '#ff6b2c' }}>
                  Rp {totalPrice.toLocaleString('id-ID')}
                </span>
              </div>
            )}
          </div>
        );

      // Step 6: Review & Confirm
      case 5:
        const selectedVehicle = vehicles.find(v => v.id === vehicleId);
        const selectedSrvItems = services.filter(s => selectedServices.includes(s.id));

        return (
          <div className="flex flex-col gap-4">
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
              Review Pesanan
            </h3>
            <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
              Periksa kembali detail pesanan Anda sebelum konfirmasi.
            </p>

            {error && (
              <div style={{
                background: '#fff5f5',
                border: '1px solid #fecaca',
                borderRadius: '8px',
                padding: '12px 14px',
                color: '#dc2626',
                fontWeight: 700,
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <AlertCircle size={16} /> {error}
              </div>
            )}

            {/* Summary Cards */}
            <div style={{
              background: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              overflow: 'hidden',
            }}>
              {/* Vehicle */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ color: '#ff6b2c' }}><Car size={18} /></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.64rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Kendaraan</div>
                  <div style={{ fontWeight: 800, fontSize: '0.84rem', color: '#1e293b' }}>
                    {selectedVehicle?.plateNumber} — {selectedVehicle?.nickname || selectedVehicle?.brand}
                  </div>
                </div>
              </div>

              {/* Service Type */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ color: '#ff6b2c' }}><Truck size={18} /></div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.64rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Tipe Layanan</div>
                  <div style={{ fontWeight: 800, fontSize: '0.84rem', color: '#1e293b' }}>
                    {SERVICE_TYPE_DISPLAY[serviceType]?.label || serviceType}
                  </div>
                </div>
              </div>

              {/* Location / Schedule */}
              {(serviceType === 'PICKUP_DELIVERY' && address) && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px 16px', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ color: '#ff6b2c', marginTop: '2px' }}><MapPin size={18} /></div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.64rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Alamat Penjemputan</div>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#1e293b' }}>{address}</div>
                  </div>
                </div>
              )}

              {serviceType === 'SCHEDULE' && pickupSchedule && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ color: '#ff6b2c' }}><Calendar size={18} /></div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.64rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Jadwal</div>
                    <div style={{ fontWeight: 800, fontSize: '0.84rem', color: '#1e293b' }}>
                      {new Date(pickupSchedule).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              )}

              {/* Mitra */}
              {selectedMitra && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ color: '#ff6b2c' }}><Store size={18} /></div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.64rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Bengkel</div>
                    <div style={{ fontWeight: 800, fontSize: '0.84rem', color: '#1e293b' }}>{selectedMitra.name}</div>
                  </div>
                </div>
              )}

              {/* Complaint */}
              {complaint && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px 16px', borderBottom: '1px solid #f1f5f9' }}>
                  <div style={{ color: '#ff6b2c', marginTop: '2px' }}><FileText size={18} /></div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.64rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Keluhan</div>
                    <div style={{ fontWeight: 600, fontSize: '0.8rem', color: '#475569' }}>{complaint}</div>
                  </div>
                </div>
              )}

              {/* Services */}
              <div style={{ padding: '14px 16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <Wrench size={14} color="#ff6b2c" />
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>
                    Layanan Dipilih ({selectedSrvItems.length})
                  </span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {selectedSrvItems.map(srv => (
                    <div key={srv.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                      <span style={{ fontWeight: 700, color: '#334155' }}>{srv.name}</span>
                      <span style={{ fontWeight: 800, color: '#ff6b2c' }}>Rp {srv.price.toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Total */}
            <div style={{
              background: '#1e293b',
              borderRadius: '12px',
              padding: '16px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              color: '#fff'
            }}>
              <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>Total Pembayaran</span>
              <span style={{ fontWeight: 900, fontSize: '1.2rem', color: '#ff6b2c' }}>
                Rp {totalPrice.toLocaleString('id-ID')}
              </span>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Derive step label for the "location" step
  const getLocationStepLabel = () => {
    if (serviceType === 'PICKUP_DELIVERY') return 'Alamat Penjemputan';
    if (serviceType === 'SCHEDULE') return 'Jadwal Servis';
    return 'Alamat';
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 style={{ fontSize: '1.35rem', fontWeight: 900, color: '#0f172a', margin: 0 }}>
          Booking Servis
        </h1>
        <p style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748b', marginTop: '4px' }}>
          Isi data untuk membuat pesanan servis baru
        </p>
      </div>

      {/* Step Indicator */}
      {renderStepIndicator()}

      {/* Step Content */}
      <div style={{
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: '16px',
        padding: '24px',
        minHeight: '300px',
        boxShadow: 'var(--shadow-sm)',
      }}>
        {renderStepContent()}
      </div>

      {/* Navigation Buttons */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: '20px',
        gap: '12px'
      }}>
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentStep === 0}
          className="btn btn-secondary"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            opacity: currentStep === 0 ? 0.4 : 1,
            pointerEvents: currentStep === 0 ? 'none' : 'auto',
            padding: '12px 20px',
            fontWeight: 700
          }}
        >
          <ArrowLeft size={16} /> Sebelumnya
        </button>

        {currentStep < 5 ? (
          <button
            type="button"
            onClick={handleNext}
            disabled={!canProceedStep()}
            className="btn btn-primary"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: !canProceedStep() ? '#cbd5e1' : '#ff6b2c',
              borderColor: !canProceedStep() ? '#cbd5e1' : '#ff6b2c',
              opacity: !canProceedStep() ? 0.6 : 1,
              pointerEvents: !canProceedStep() ? 'none' : 'auto',
              padding: '12px 20px',
              fontWeight: 700
            }}
          >
            Selanjutnya <ArrowRight size={16} />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || isVehicleBusy()}
            className="btn btn-primary"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: '#10b981',
              borderColor: '#10b981',
              padding: '14px 28px',
              fontWeight: 800,
              fontSize: '0.88rem',
              opacity: isVehicleBusy() ? 0.5 : 1,
            }}
          >
            {isSubmitting ? (
              <>Memproses...</>
            ) : (
              <>
                <CheckCircle size={18} /> Konfirmasi Pesanan
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default Booking;
