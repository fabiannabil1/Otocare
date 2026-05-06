import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Store, MapPin, Phone, Star, ChevronRight } from 'lucide-react';

interface Mitra {
  id: string;
  name: string;
  address: string;
  phone: string;
  imageUrl?: string;
  rating?: number;
}

const ExploreMitra = () => {
  const [mitras, setMitras] = useState<Mitra[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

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
        setMitras(res.data.data);
      } catch (err) {
        console.error('Failed to fetch mitras', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMitra();
  }, []);

  return (
    <div style={{ width: '100%' }}>
      <div className="mb-8">
        <h1 style={{ fontSize: '1.75rem', borderBottom: '3px solid #000', paddingBottom: '10px' }}>EXPLORE BENGKEL MITRA</h1>
        <p style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', color: '#666' }}>
          Daftar bengkel terverifikasi dalam sistem Ottocare
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div style={{ fontWeight: 800 }}>MEMUAT DATA MITRA...</div>
        </div>
      ) : mitras.length === 0 ? (
        <div className="card text-center py-20">
          <Store size={48} className="mx-auto mb-4" />
          <h3 className="mb-2">TIDAK ADA DATA</h3>
          <p>Belum ada bengkel mitra yang terdaftar.</p>
        </div>
      ) : (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', 
          gap: '20px',
          width: '100%' 
        }}>
          {mitras.map(mitra => (
            <div 
              key={mitra.id} 
              className="card" 
              style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                padding: '0',
                background: '#fff',
                border: '2px solid #000',
                height: '100%',
                cursor: 'pointer',
                transition: 'transform 0.1s ease',
                overflow: 'hidden'
              }}
              onClick={() => navigate(`/customer/shop/${mitra.id}`)}
              onMouseOver={(e) => e.currentTarget.style.transform = 'translate(-2px, -2px)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'none'}
            >
              {/* Shop Image */}
              <div style={{ height: '160px', width: '100%', background: '#eee', borderBottom: '2px solid #000', position: 'relative', overflow: 'hidden' }}>
                <img 
                  src={getImageUrl(mitra.imageUrl, 'WORKSHOP')} 
                  alt={mitra.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{ position: 'absolute', top: '12px', left: '12px', background: '#000', color: '#fff', padding: '4px 8px', fontSize: '0.6rem', fontWeight: 900 }}>
                  MITRA TERVERIFIKASI
                </div>
              </div>

              <div style={{ flex: 1, padding: '20px' }}>
                <div className="flex justify-between items-start mb-2">
                  <h3 style={{ fontSize: '1rem', fontWeight: 900, textTransform: 'uppercase', margin: 0 }}>{mitra.name}</h3>
                  <div className="flex items-center gap-1" style={{ fontSize: '0.8rem', fontWeight: 900 }}>
                    <Star size={14} fill="#ff5e00" color="#ff5e00" /> {mitra.rating || '5.0'}
                  </div>
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
                  <div className="flex items-start gap-2" style={{ fontSize: '0.7rem', fontWeight: 600 }}>
                    <MapPin size={12} style={{ flexShrink: 0, marginTop: '2px' }} color="var(--brand-primary)" />
                    <span style={{ color: '#666' }}>{mitra.address}</span>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5">
                <button className="btn btn-primary btn-full" style={{ padding: '10px', fontSize: '0.75rem' }}>
                  LIHAT KATALOG <ChevronRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExploreMitra;
