import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { MapPin, Phone, ChevronRight, Store } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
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

interface Mitra {
  id: string;
  name: string;
  address: string;
  phone: string;
  latitude?: number;
  longitude?: number;
}

const MapExplore = () => {
  const [mitras, setMitras] = useState<Mitra[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchMitra = async () => {
      try {
        const res = await axios.get('/user/mitra');
        const data = res.data.data;
        setMitras(data);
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
    <div style={{ height: 'calc(100vh - 180px)', display: 'flex', flexDirection: 'column' }}>
      <div className="mb-4">
        <h1 style={{ border: 'none', margin: 0, padding: 0 }}>PETA SEBARAN BENGKEL</h1>
        <p style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase' }}>
          Terdeteksi <span className="text-brand">{validMitras.length}</span> Bengkel Aktif
        </p>
      </div>

      <div style={{ 
        flex: 1, 
        border: '2px solid #000', 
        position: 'relative',
        background: '#eee',
        minHeight: '500px'
      }}>
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div style={{ fontWeight: 800 }}>MEMUAT PETA...</div>
          </div>
        ) : (
          <MapContainer 
            center={[-6.200000, 106.816666]} 
            zoom={12} 
            style={{ height: '100%', width: '100%', zIndex: 1 }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            {validMitras.map(mitra => (
              <Marker 
                key={mitra.id} 
                position={[Number(mitra.latitude), Number(mitra.longitude)]}
                icon={customIcon}
              >
                <Popup maxWidth={300}>
                  <div style={{ padding: '4px', minWidth: '200px' }}>
                    <div style={{ fontWeight: 900, fontSize: '1rem', color: '#000', marginBottom: '4px', textTransform: 'uppercase' }}>{mitra.name}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontWeight: 900, marginBottom: '8px' }}>
                      <Star size={14} fill="#000" /> 5.0 <span style={{ color: '#888', fontWeight: 400 }}>(120 Ulasan)</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#444', marginBottom: '8px', borderBottom: '1px solid #ddd', paddingBottom: '8px' }}>
                       {mitra.address}
                    </div>
                    <button 
                      className="btn btn-primary btn-full" 
                      style={{ padding: '8px', fontSize: '0.75rem' }}
                      onClick={() => navigate(`/customer/shop/${mitra.id}`)}
                    >
                      LIHAT KATALOG BENGKEL
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        )}
        
        {/* Stats Overlay - Industrial */}
        <div style={{ 
          position: 'absolute', 
          bottom: '20px', 
          right: '20px', 
          zIndex: 1000, 
          background: '#fff', 
          padding: '12px', 
          border: '2px solid #000',
          boxShadow: '4px 4px 0px #000'
        }}>
           <div className="flex items-center gap-3">
              <Store size={20} color="var(--brand-primary)" />
              <div>
                <div style={{ fontWeight: 900, fontSize: '0.85rem' }}>{validMitras.length} UNIT</div>
                <div style={{ fontSize: '0.6rem', fontWeight: 800, textTransform: 'uppercase' }}>Bengkel Tersedia</div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default MapExplore;
