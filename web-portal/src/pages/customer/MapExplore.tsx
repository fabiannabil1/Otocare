import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapPin, Phone, ChevronRight, Store, Star, Crosshair } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Custom Marker Icon
const customIcon = L.icon({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Component to handle map recentering
const RecenterButton = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  return (
    <button 
      onClick={() => map.setView(center, 12)}
      style={{
        position: 'absolute',
        top: '10px',
        right: '10px',
        zIndex: 1000,
        background: '#fff',
        border: '2px solid #000',
        padding: '8px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '2px 2px 0px #000'
      }}
      title="Kembali ke Pusat"
    >
      <Crosshair size={20} />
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
  const navigate = useNavigate();
  const DEFAULT_CENTER: [number, number] = [-6.200000, 106.816666];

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
        const res = await axios.get('/user/mitra');
        const data = res.data.data;
        setMitras(data || []);
      } catch (err) {
        console.error('Failed to fetch mitras', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMitra();
  }, []);

  const validMitras = mitras.filter(m => m.latitude !== null && m.longitude !== null && m.latitude !== undefined && m.longitude !== undefined);

  return (
    <div style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      <div className="mb-4">
        <h1 style={{ borderBottom: '3px solid #000', margin: 0, paddingBottom: '10px' }}>PETA SEBARAN BENGKEL</h1>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', margin: 0 }}>
            Terdeteksi <span className="text-brand">{validMitras.length}</span> Bengkel Aktif dalam jangkauan
          </p>
          <button 
            onClick={() => navigate('/customer/explore')}
            className="btn btn-secondary"
            style={{ padding: '4px 12px', fontSize: '0.65rem', height: 'auto', border: '1px solid #000' }}
          >
            LIHAT DAFTAR
          </button>
        </div>
      </div>

      <div style={{ 
        flex: 1, 
        border: '2px solid #000', 
        position: 'relative',
        background: '#eee',
        overflow: 'hidden'
      }}>
        {isLoading ? (
          <div className="flex items-center justify-center h-full bg-white">
            <div className="flex flex-col items-center gap-4">
              <div className="animate-spin" style={{ width: '40px', height: '40px', border: '4px solid #eee', borderTopColor: '#000', borderRadius: '50%' }}></div>
              <div style={{ fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase' }}>MEMUAT DATA SPASIAL...</div>
            </div>
          </div>
        ) : (
          <MapContainer 
            center={DEFAULT_CENTER} 
            zoom={12} 
            style={{ height: '100%', width: '100%', zIndex: 1 }}
            zoomControl={true}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            
            <RecenterButton center={DEFAULT_CENTER} />
            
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
        
        {/* Legend/Stats Overlay */}
        <div style={{ 
          position: 'absolute', 
          bottom: '20px', 
          right: '20px', 
          zIndex: 1000, 
          background: '#000', 
          color: '#fff',
          padding: '10px 16px', 
          border: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          boxShadow: '4px 4px 0px rgba(0,0,0,0.2)'
        }}>
           <Store size={18} />
           <div style={{ borderLeft: '1px solid #444', paddingLeft: '12px' }}>
              <div style={{ fontWeight: 900, fontSize: '0.9rem', lineHeight: 1 }}>{validMitras.length}</div>
              <div style={{ fontSize: '0.55rem', fontWeight: 700, textTransform: 'uppercase', opacity: 0.7 }}>UNIT BENGKEL</div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default MapExplore;
