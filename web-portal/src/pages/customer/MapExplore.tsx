import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapPin, ChevronRight, Store, Star, Crosshair, LocateFixed, Loader2, ArrowLeft } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Haversine formula: calculate distance between two coordinates in km
const haversineDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
};

// Custom Marker Icon (workshops)
const customIcon = L.icon({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Custom User Location Marker Icon (blue)
const userLocationIcon = L.divIcon({
  className: 'user-location-marker',
  html: `<div style="
    width: 20px;
    height: 20px;
    background: #3b82f6;
    border: 3px solid #fff;
    border-radius: 50%;
    box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.35), 0 2px 6px rgba(0,0,0,0.3);
  "></div>
  <div style="
    width: 2px;
    height: 16px;
    background: #3b82f6;
    margin: 0 auto;
    box-shadow: 0 2px 4px rgba(0,0,0,0.2);
  "></div>`,
  iconSize: [20, 38],
  iconAnchor: [10, 38],
  popupAnchor: [0, -38],
});

// Component to fly map to user location
const FlyToUser = ({ position }: { position: [number, number] | null }) => {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.flyTo(position, 15, { duration: 1.5 });
    }
  }, [position, map]);
  return null;
};

// Component to handle map recentering
const RecenterButton = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  return (
    <button
      onClick={() => map.setView(center, 12)}
      style={{
        position: 'absolute',
        top: '80px',
        right: '16px',
        zIndex: 800,
        background: 'rgba(255, 255, 255, 0.95)',
        border: '1px solid rgba(0, 0, 0, 0.1)',
        borderRadius: '10px',
        padding: '10px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
        backdropFilter: 'blur(10px)',
        transition: 'all 0.2s ease',
      }}
      title="Kembali ke Pusat"
    >
      <Crosshair size={18} color="#475569" />
    </button>
  );
};

// Component to locate user
const LocateMeButton = ({ onLocate, isLocating }: { onLocate: () => void; isLocating: boolean }) => {
  return (
    <button
      onClick={onLocate}
      disabled={isLocating}
      style={{
        position: 'absolute',
        top: '130px',
        right: '16px',
        zIndex: 800,
        background: 'rgba(255, 255, 255, 0.95)',
        border: '1px solid rgba(0, 0, 0, 0.1)',
        borderRadius: '10px',
        padding: '10px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
        backdropFilter: 'blur(10px)',
        transition: 'all 0.2s ease',
      }}
      title="Temukan Lokasi Saya"
    >
      {isLocating ? (
        <Loader2 className="animate-spin" size={18} color="#ff6b2c" />
      ) : (
        <LocateFixed size={18} color="#475569" />
      )}
    </button>
  );
};

interface Mitra {
  id: string;
  name: string;
  address: string;
  phone: string;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
}

const MapExplore = () => {
  const [mitras, setMitras] = useState<Mitra[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const navigate = useNavigate();
  const DEFAULT_CENTER: [number, number] = [-6.200000, 106.816666];
  const [mapCenter, setMapCenter] = useState<[number, number]>(DEFAULT_CENTER);
  const [radius, setRadius] = useState<number>(5);
  const [hasManuallyAdjustedRadius, setHasManuallyAdjustedRadius] = useState<boolean>(false);

  // Helper to get image URL
  const getImageUrl = (url?: string, type: 'WORKSHOP' | 'SERVICE' | 'PART' = 'WORKSHOP') => {
    if (!url) {
      if (type === 'SERVICE') return 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80&w=500';
      if (type === 'PART') return 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&q=80&w=500';
      return 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&q=80&w=500';
    }
    if (url.startsWith('http')) return url;
    const base = axios.defaults.baseURL?.replace('/api/v1', '') || 'http://localhost:3000';
    return `${base}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  useEffect(() => {
    const fetchMitra = async () => {
      try {
        const [mitraRes, addrRes] = await Promise.all([
          axios.get('/user/mitra'),
          axios.get('/user/addresses').catch(() => ({ data: { data: [] } }))
        ]);
        const data = mitraRes.data.data;
        setMitras(data || []);

        const defaultAddr = (addrRes.data?.data || []).find((a: any) => a.isDefault);
        if (defaultAddr && defaultAddr.latitude && defaultAddr.longitude) {
          const coords: [number, number] = [defaultAddr.latitude, defaultAddr.longitude];
          setUserLocation(coords);
          setMapCenter(coords);
        }
      } catch (err) {
        console.error('Failed to fetch mitras or addresses', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMitra();
  }, []);

  // Dynamically set radius to closest workshop if not manually adjusted
  useEffect(() => {
    if (hasManuallyAdjustedRadius || mitras.length === 0) return;
    const centerCoord = userLocation || mapCenter;
    const validLocs = mitras.filter(m => m.latitude !== null && m.longitude !== null && m.latitude !== undefined && m.longitude !== undefined);
    if (validLocs.length > 0) {
      let minDistance = Infinity;
      validLocs.forEach(m => {
        const dist = haversineDistance(centerCoord[0], centerCoord[1], Number(m.latitude), Number(m.longitude));
        if (dist < minDistance) {
          minDistance = dist;
        }
      });
      if (minDistance !== Infinity) {
        const autoRadius = Math.max(1, Math.min(20, Math.ceil(minDistance)));
        setRadius(autoRadius);
      }
    }
  }, [userLocation, mapCenter, mitras, hasManuallyAdjustedRadius]);

  // Handler: Get user's current location via Geolocation API
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert('Geolokasi tidak didukung oleh browser Anda.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation([latitude, longitude]);
        setIsLocating(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        setIsLocating(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            alert('Izin lokasi ditolak. Silakan aktifkan izin lokasi di pengaturan browser Anda.');
            break;
          case error.POSITION_UNAVAILABLE:
            alert('Informasi lokasi tidak tersedia. Coba lagi nanti.');
            break;
          case error.TIMEOUT:
            alert('Waktu permintaan lokasi habis. Coba lagi.');
            break;
          default:
            alert('Gagal mendapatkan lokasi. Silakan coba lagi.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const centerCoord = userLocation || mapCenter;

  const validMitras = mitras.filter(m => {
    if (m.latitude === null || m.longitude === null || m.latitude === undefined || m.longitude === undefined) return false;
    const dist = haversineDistance(centerCoord[0], centerCoord[1], m.latitude, m.longitude);
    return dist <= radius;
  });

  return (
    <div style={{
      margin: '-28px',
      height: 'calc(100vh)',
      background: '#eef3f8',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {isLoading ? (
        <div style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0f172a',
          color: '#fff',
          gap: '16px',
        }}>
          <div className="animate-spin" style={{
            width: '48px',
            height: '48px',
            border: '4px solid rgba(255,255,255,0.15)',
            borderTopColor: '#ff6b2c',
            borderRadius: '50%',
          }} />
          <div style={{ fontWeight: 800, fontSize: '0.85rem', letterSpacing: '0.5px' }}>
            MEMUAT PETA BENGKEL...
          </div>
        </div>
      ) : (
        <MapContainer
          center={mapCenter}
          zoom={12}
          key={`${mapCenter[0]}-${mapCenter[1]}`}
          style={{ height: '100%', width: '100%', zIndex: 0 }}
          zoomControl={true}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          
          {/* Visualisasi Buffer Radius */}
          <Circle
            center={centerCoord}
            radius={radius * 1000}
            pathOptions={{
              color: '#ff6b2c',
              fillColor: '#ff6b2c',
              fillOpacity: 0.08,
              weight: 2,
              dashArray: '6, 6'
            }}
          />
          
          <RecenterButton center={mapCenter} />
          
          <FlyToUser position={userLocation} />
          <LocateMeButton onLocate={handleLocateMe} isLocating={isLocating} />
          
          {/* User Location Marker */}
          {userLocation && (
            <Marker
              position={userLocation}
              icon={userLocationIcon}
            >
              <Popup>
                <div style={{ fontWeight: 700, fontSize: '0.8rem', color: '#3b82f6' }}>
                  📍 Lokasi Anda
                </div>
              </Popup>
            </Marker>
          )}
          
          {validMitras.map(mitra => (
            <Marker
              key={mitra.id}
              position={[Number(mitra.latitude), Number(mitra.longitude)]}
              icon={customIcon}
            >
              <Popup maxWidth={300}>
                <div style={{ padding: '0', minWidth: '240px', overflow: 'hidden' }}>
                  {/* Shop Image in Popup */}
                  <div style={{ height: '100px', width: '100%', background: '#eee', borderBottom: '1px solid #eee' }}>
                    <img
                      src={getImageUrl(mitra.imageUrl, 'WORKSHOP')}
                      alt={mitra.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  
                  <div style={{ padding: '12px' }}>
                    <div style={{ fontWeight: 900, fontSize: '0.9rem', color: '#000', marginBottom: '4px', textTransform: 'uppercase', lineHeight: '1.2' }}>
                      {mitra.name}
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', fontWeight: 900, marginBottom: '8px' }}>
                      <Star size={12} fill="#ff5e00" color="#ff5e00" /> 5.0
                      <span style={{ color: '#888', fontWeight: 500, marginLeft: '4px' }}>(120 Ulasan)</span>
                    </div>

                    <div style={{
                      fontSize: '0.7rem',
                      color: '#444',
                      marginBottom: '12px',
                      borderTop: '1px solid #eee',
                      paddingTop: '8px',
                      display: 'flex',
                      gap: '6px'
                    }}>
                      <MapPin size={12} style={{ flexShrink: 0 }} />
                      <span>{mitra.address}</span>
                    </div>

                    <button
                      className="btn btn-primary btn-full"
                      style={{ padding: '8px', fontSize: '0.7rem', height: 'auto' }}
                      onClick={() => navigate(`/customer/shop/${mitra.id}`)}
                    >
                      LIHAT BENGKEL <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      )}

      {/* --- OVERLAYS (positioned above the map) --- */}
      
      {/* Back Button - Top Left */}
      <button
        onClick={() => navigate('/customer/bengkel')}
        style={{
          position: 'absolute',
          top: '16px',
          left: '16px',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '10px 16px',
          background: 'rgba(255, 255, 255, 0.95)',
          border: '1px solid rgba(0, 0, 0, 0.08)',
          borderRadius: '12px',
          color: '#0f172a',
          fontSize: '0.8rem',
          fontWeight: 700,
          cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
          backdropFilter: 'blur(12px)',
          transition: 'all 0.2s ease',
        }}
        title="Kembali ke daftar bengkel"
      >
        <ArrowLeft size={16} />
        Kembali
      </button>

      {/* Radius Control Card - Bottom Center */}
      <div style={{
        position: 'absolute',
        bottom: '24px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1000,
        width: '320px',
        background: 'rgba(255, 255, 255, 0.95)',
        border: '1px solid rgba(0, 0, 0, 0.08)',
        borderRadius: '16px',
        padding: '14px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#1e293b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Radius Pencarian
          </span>
          <span style={{ fontSize: '0.85rem', fontWeight: 900, color: '#ff6b2c' }}>
            {radius} km
          </span>
        </div>
        
        <input 
          type="range" 
          min="1" 
          max="20" 
          step="1"
          value={radius} 
          onChange={(e) => {
            setRadius(parseInt(e.target.value));
            setHasManuallyAdjustedRadius(true);
          }}
          style={{
            width: '100%',
            cursor: 'pointer',
            accentColor: '#ff6b2c',
            height: '6px',
            borderRadius: '999px',
            background: '#e2e8f0',
            outline: 'none'
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.62rem', color: '#94a3b8', fontWeight: 700 }}>
          <span>1 km</span>
          <span>10 km</span>
          <span>20 km</span>
        </div>

        <div style={{ fontSize: '0.68rem', color: '#64748b', fontWeight: 600, borderTop: '1px solid #f1f5f9', paddingTop: '8px', marginTop: '2px' }}>
          Menampilkan <strong style={{ color: '#0f172a' }}>{validMitras.length}</strong> dari <strong style={{ color: '#0f172a' }}>{mitras.length}</strong> bengkel.
        </div>
      </div>

      {/* Stats Badge - Top Right */}
      <div style={{
        position: 'absolute',
        top: '16px',
        right: '16px',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '10px 16px',
        background: 'rgba(15, 23, 42, 0.88)',
        borderRadius: '12px',
        color: '#fff',
        boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
        backdropFilter: 'blur(12px)',
      }}>
        <Store size={16} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontWeight: 900, fontSize: '0.85rem', lineHeight: 1 }}>{validMitras.length}</div>
          <div style={{ fontSize: '0.55rem', fontWeight: 700, opacity: 0.7, whiteSpace: 'nowrap' }}>BENGKEL AKTIF</div>
        </div>
      </div>
    </div>
  );
};

export default MapExplore;
