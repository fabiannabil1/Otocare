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
}

const ExploreMitra = () => {
  const [mitras, setMitras] = useState<Mitra[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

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
                padding: '24px',
                background: '#fff',
                border: '2px solid #000',
                borderTop: '8px solid #000',
                height: '100%',
                cursor: 'pointer',
                transition: 'transform 0.1s ease'
              }}
              onClick={() => navigate(`/customer/booking/${mitra.id}`)}
              onMouseOver={(e) => e.currentTarget.style.transform = 'translate(-2px, -2px)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'none'}
            >
              <div className="flex items-start justify-between mb-6">
                <div style={{ background: '#000', padding: '8px', color: '#fff' }}>
                  <Store size={24} />
                </div>
                <div className="badge badge-success" style={{ fontSize: '0.6rem' }}>VERIFIED</div>
              </div>

              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 900, marginBottom: '8px', textTransform: 'uppercase' }}>{mitra.name}</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
                  <div className="flex items-start gap-2" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                    <MapPin size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ color: '#444' }}>{mitra.address}</span>
                  </div>
                  <div className="flex items-center gap-2" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                    <Phone size={14} />
                    <span style={{ color: '#444' }}>{mitra.phone}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center pt-4" style={{ borderTop: '1px solid #ddd' }}>
                <div className="flex items-center gap-1" style={{ fontSize: '0.8rem', fontWeight: 900 }}>
                  <Star size={14} fill="#000" /> 5.0
                </div>
                <button className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.75rem' }}>
                  BOOKING <ChevronRight size={14} />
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
