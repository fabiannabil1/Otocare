import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { Store, MapPin, Star, ChevronRight, Shield, Search, SlidersHorizontal, Clock, LocateFixed, Loader2, Navigation } from 'lucide-react';

interface Mitra {
  id: string;
  name: string;
  address: string;
  phone: string;
  imageUrl?: string;
  rating?: number;
  distance: number; // in km
  isOpen: boolean;
}

const ExploreMitra = () => {
  const [mitras, setMitras] = useState<Mitra[]>([]);
  const [filteredMitras, setFilteredMitras] = useState<Mitra[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'NEARBY' | 'TOP_RATED' | 'OPEN'>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Haversine formula: calculate distance between two coordinates in km
  const haversineDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return parseFloat((R * c).toFixed(1));
  };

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
        // Map mocked marketplace data like distance and open status
        const mappedData = res.data.data.map((m: any, idx: number) => {
          // Generate deterministic mock distance (e.g. 0.8 km, 2.3 km, etc.)
          const distance = parseFloat((0.5 + ((idx * 1.3) % 4.8)).toFixed(1));
          // Generate mock open/closed status
          const isOpen = idx % 4 !== 3;
          return {
            ...m,
            distance,
            isOpen
          };
        });
        setMitras(mappedData);
        setFilteredMitras(mappedData);

        // Fetch user default address coordinates
        try {
          const addrRes = await axios.get('/user/addresses');
          const defaultAddr = (addrRes.data.data || []).find((a: any) => a.isDefault);
          if (defaultAddr && defaultAddr.latitude && defaultAddr.longitude) {
            setUserLocation({ lat: defaultAddr.latitude, lng: defaultAddr.longitude });
          }
        } catch (addrErr) {
          console.error('Failed to fetch user default address for geolocation fallback:', addrErr);
        }
      } catch (err) {
        console.error('Failed to fetch mitras', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchMitra();
  }, []);

  // Handler: Get user's current location via Geolocation API
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolokasi tidak didukung browser Anda.');
      return;
    }

    setIsLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        setIsLocating(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        setIsLocating(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError('Izin lokasi ditolak. Aktifkan di pengaturan browser.');
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError('Lokasi tidak tersedia. Coba lagi.');
            break;
          case error.TIMEOUT:
            setLocationError('Waktu habis. Coba lagi.');
            break;
          default:
            setLocationError('Gagal mendapatkan lokasi.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  // Update distances when userLocation changes
  useEffect(() => {
    if (userLocation && mitras.length > 0) {
      const updated = mitras.map(m => {
        const mCoord = (m as any).latitude && (m as any).longitude
          ? { lat: Number((m as any).latitude), lng: Number((m as any).longitude) }
          : null;
        if (mCoord) {
          return { ...m, distance: haversineDistance(userLocation.lat, userLocation.lng, mCoord.lat, mCoord.lng) };
        }
        return m;
      });
      setMitras(updated);
    }
  }, [userLocation]);

  // Handle live search and filter updates
  useEffect(() => {
    let result = [...mitras];

    // 1. Search Query Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(m => 
        m.name.toLowerCase().includes(q) || 
        m.address.toLowerCase().includes(q)
      );
    }

    // 2. Tab Filter Pills
    if (activeFilter === 'NEARBY') {
      // Sort by nearest distance first
      result = result.sort((a, b) => a.distance - b.distance);
    } else if (activeFilter === 'TOP_RATED') {
      // Sort by rating descending
      result = result.sort((a, b) => (b.rating || 5.0) - (a.rating || 5.0));
    } else if (activeFilter === 'OPEN') {
      // Show open status only
      result = result.filter(m => m.isOpen);
    }

    setFilteredMitras(result);
  }, [searchQuery, activeFilter, mitras]);

  return (
    <div style={{ width: '100%', padding: '4px' }}>
      {/* MARKETPLACE HEADER & CURRENT LOCATION */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          background: userLocation
            ? 'rgba(59, 130, 246, 0.08)'
            : locationError
              ? 'rgba(220, 38, 38, 0.06)'
              : 'rgba(255, 107, 44, 0.06)',
          padding: '8px 12px',
          borderRadius: '10px',
          border: userLocation
            ? '1px solid rgba(59, 130, 246, 0.2)'
            : locationError
              ? '1px solid rgba(220, 38, 38, 0.2)'
              : '1px solid rgba(255, 107, 44, 0.15)',
          marginBottom: '14px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flex: 1, minWidth: 0 }}>
            <MapPin size={14} color={userLocation ? '#3b82f6' : locationError ? '#dc2626' : '#ff6b2c'} />
            <span style={{ fontSize: '0.74rem', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {isLocating ? (
                'Mencari lokasi Anda...'
              ) : locationError ? (
                <span style={{ color: '#dc2626' }}>{locationError}</span>
              ) : userLocation ? (
                <>Lokasi Anda: <strong style={{ color: '#3b82f6' }}>{userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}</strong></>
              ) : (
                <>Lokasi Anda: <strong style={{ color: '#0f172a' }}>Sukun, Malang</strong></>
              )}
            </span>
          </div>
          <button
            onClick={() => navigate('/customer/map', { state: userLocation ? { userLocation } : undefined })}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '6px 12px',
              fontSize: '0.74rem',
              fontWeight: 800,
              color: userLocation ? '#3b82f6' : '#ff6b2c',
              background: userLocation ? 'rgba(59, 130, 246, 0.08)' : 'rgba(255, 107, 44, 0.08)',
              border: userLocation ? '1px solid rgba(59, 130, 246, 0.2)' : '1px solid rgba(255, 107, 44, 0.2)',
              borderRadius: '8px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s'
            }}
            title="Lihat Peta Bengkel"
          >
            <Navigation size={12} />
            Lihat Peta
          </button>
        </div>
        
        <h1 style={{ 
          fontSize: '1.35rem', 
          fontWeight: 900, 
          color: '#0f172a',
          marginBottom: '4px'
        }}>
          Explore Bengkel Mitra
        </h1>
        <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>
          Temukan mitra bengkel terbaik dengan layanan terpercaya.
        </p>
      </div>

      {/* SEARCH BAR (MARKETPLACE STYLE) */}
      <div style={{ position: 'relative', marginBottom: '12px' }}>
        <input 
          type="text" 
          placeholder="Cari nama bengkel atau alamat..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            padding: '10px 12px 10px 38px',
            borderRadius: '12px',
            border: '1px solid #dfe6ef',
            fontSize: '0.86rem',
            outline: 'none',
            boxShadow: 'var(--shadow-sm)',
            background: '#ffffff',
            color: '#1e293b',
            transition: 'all 0.2s'
          }}
        />
        <Search size={16} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
      </div>

      {/* FILTER PILLS (HORIZONTAL SCROLL) */}
      <div style={{ 
        display: 'flex', 
        gap: '8px', 
        overflowX: 'auto', 
        paddingBottom: '8px', 
        marginBottom: '16px',
        scrollbarWidth: 'none', // hide firefox scrollbar
      }}>
        <style>{`
          div::-webkit-scrollbar {
            display: none;
          }
        `}</style>
        
        <button
          onClick={() => setActiveFilter('ALL')}
          style={{
            whiteSpace: 'nowrap',
            padding: '6px 14px',
            fontSize: '0.76rem',
            fontWeight: 700,
            borderRadius: '99px',
            border: '1px solid',
            borderColor: activeFilter === 'ALL' ? '#ff6b2c' : '#e2e8f0',
            background: activeFilter === 'ALL' ? '#ff6b2c' : '#ffffff',
            color: activeFilter === 'ALL' ? '#ffffff' : '#64748b',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          Semua
        </button>

        <button
          onClick={() => setActiveFilter('NEARBY')}
          style={{
            whiteSpace: 'nowrap',
            padding: '6px 14px',
            fontSize: '0.76rem',
            fontWeight: 700,
            borderRadius: '99px',
            border: '1px solid',
            borderColor: activeFilter === 'NEARBY' ? '#ff6b2c' : '#e2e8f0',
            background: activeFilter === 'NEARBY' ? '#ff6b2c' : '#ffffff',
            color: activeFilter === 'NEARBY' ? '#ffffff' : '#64748b',
            cursor: 'pointer',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <MapPin size={12} />
          Terdekat
        </button>

        <button
          onClick={() => setActiveFilter('TOP_RATED')}
          style={{
            whiteSpace: 'nowrap',
            padding: '6px 14px',
            fontSize: '0.76rem',
            fontWeight: 700,
            borderRadius: '99px',
            border: '1px solid',
            borderColor: activeFilter === 'TOP_RATED' ? '#ff6b2c' : '#e2e8f0',
            background: activeFilter === 'TOP_RATED' ? '#ff6b2c' : '#ffffff',
            color: activeFilter === 'TOP_RATED' ? '#ffffff' : '#64748b',
            cursor: 'pointer',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <Star size={12} />
          Rating Teratas
        </button>

        <button
          onClick={() => setActiveFilter('OPEN')}
          style={{
            whiteSpace: 'nowrap',
            padding: '6px 14px',
            fontSize: '0.76rem',
            fontWeight: 700,
            borderRadius: '99px',
            border: '1px solid',
            borderColor: activeFilter === 'OPEN' ? '#ff6b2c' : '#e2e8f0',
            background: activeFilter === 'OPEN' ? '#ff6b2c' : '#ffffff',
            color: activeFilter === 'OPEN' ? '#ffffff' : '#64748b',
            cursor: 'pointer',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <Clock size={12} />
          Terbuka
        </button>
      </div>

      {/* LOADING STATE */}
      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              border: '3px solid #fed7aa',
              borderTopColor: '#ff6b2c',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }} />
            <div style={{ fontSize: '0.86rem', fontWeight: 800, color: '#64748b' }}>Mencari Bengkel...</div>
            <style>{`
              @keyframes spin {
                to { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        </div>
      ) : filteredMitras.length === 0 ? (
        <div className="card text-center" style={{ padding: '40px 20px', borderRadius: '16px', background: '#ffffff' }}>
          <Store size={48} style={{ color: '#cbd5e1', marginBottom: '16px' }} className="mx-auto" />
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#475569', marginBottom: '8px' }}>Tidak Ada Hasil</h3>
          <p style={{ fontSize: '0.86rem', color: '#94a3b8', margin: 0 }}>Coba ganti kata kunci pencarian atau filter Anda.</p>
        </div>
      ) : (
        /* RESPONSIVE GRID LIST */
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', 
          gap: '12px',
          width: '100%' 
        }}>
          {filteredMitras.map(mitra => (
            <div 
              key={mitra.id} 
              style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                background: '#ffffff',
                border: '1px solid rgba(255, 107, 44, 0.15)',
                borderRadius: '16px',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-sm)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                height: '100%'
              }}
              onClick={() => navigate(`/customer/shop/${mitra.id}`, { state: location.state })}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                e.currentTarget.style.borderColor = '#ff6b2c';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none';
                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                e.currentTarget.style.borderColor = 'rgba(255, 107, 44, 0.15)';
              }}
            >
              {/* Shop Image Header */}
              <div style={{ 
                height: '110px', 
                width: '100%', 
                background: '#f1f5f9', 
                position: 'relative', 
                overflow: 'hidden' 
              }}>
                <img 
                  src={getImageUrl(mitra.imageUrl, 'WORKSHOP')} 
                  alt={mitra.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                
                {/* Distance Badge */}
                <div style={{ 
                  position: 'absolute', 
                  top: '8px', 
                  left: '8px', 
                  background: 'rgba(15, 23, 42, 0.75)', 
                  color: '#fff', 
                  padding: '3px 6px', 
                  fontSize: '0.58rem', 
                  fontWeight: 800,
                  borderRadius: '6px',
                  backdropFilter: 'blur(4px)',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                  {mitra.distance} km
                </div>

                {/* Open/Closed Indicator */}
                <div style={{ 
                  position: 'absolute', 
                  top: '8px', 
                  right: '8px', 
                  background: mitra.isOpen ? 'rgba(22, 163, 74, 0.9)' : 'rgba(220, 38, 38, 0.9)', 
                  color: '#fff', 
                  padding: '3px 6px', 
                  fontSize: '0.58rem', 
                  fontWeight: 800,
                  borderRadius: '6px',
                  backdropFilter: 'blur(4px)'
                }}>
                  {mitra.isOpen ? 'Buka' : 'Tutup'}
                </div>

                {/* Rating Rating */}
                <div style={{
                  position: 'absolute',
                  bottom: '8px',
                  right: '8px',
                  background: 'rgba(255, 255, 255, 0.9)',
                  color: '#1e293b',
                  padding: '3px 6px',
                  fontSize: '0.62rem',
                  fontWeight: 800,
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2px',
                  backdropFilter: 'blur(4px)'
                }}>
                  <Star size={10} fill="#ff8e53" color="#ff8e53" />
                  {mitra.rating || '5.0'}
                </div>
              </div>

              {/* Shop Info Details */}
              <div style={{ 
                flex: 1, 
                padding: '12px', 
                display: 'flex', 
                flexDirection: 'column', 
                justifyContent: 'space-between',
                gap: '8px'
              }}>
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
                    {mitra.name}
                  </h3>
                  
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'flex-start', 
                    gap: '4px',
                    fontSize: '0.68rem', 
                    color: '#64748b',
                    lineHeight: 1.3
                  }}>
                    <MapPin size={11} style={{ flexShrink: 0, marginTop: '2px', color: '#ff6b2c' }} />
                    <span style={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {mitra.address}
                    </span>
                  </div>
                </div>

                <button 
                  style={{ 
                    width: '100%',
                    padding: '8px 10px', 
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    color: '#ff6b2c',
                    background: 'rgba(255, 107, 44, 0.08)',
                    border: '1px solid rgba(255, 107, 44, 0.2)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#ff6b2c';
                    e.currentTarget.style.color = '#fff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 107, 44, 0.08)';
                    e.currentTarget.style.color = '#ff6b2c';
                  }}
                >
                  Katalog <ChevronRight size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- FLOATING "SET LOKASI" FAB --- */}
      <button
        onClick={handleLocateMe}
        disabled={isLocating}
        style={{
          position: 'fixed',
          bottom: '90px',
          right: '20px',
          zIndex: 50,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: isLocating ? '12px 20px' : '14px 22px',
          background: userLocation
            ? 'rgba(59, 130, 246, 0.95)'
            : 'rgba(255, 107, 44, 0.95)',
          border: userLocation
            ? '2px solid rgba(59, 130, 246, 1)'
            : '2px solid rgba(255, 107, 44, 1)',
          borderRadius: '16px',
          color: '#fff',
          fontSize: '0.78rem',
          fontWeight: 700,
          cursor: isLocating ? 'wait' : 'pointer',
          boxShadow: userLocation
            ? '0 8px 28px rgba(59, 130, 246, 0.45)'
            : '0 8px 28px rgba(255, 107, 44, 0.45)',
          transition: 'all 0.25s ease',
          backdropFilter: 'blur(10px)',
          opacity: isLocating ? 0.85 : 1,
          whiteSpace: 'nowrap',
        }}
        title={userLocation ? 'Lokasi sudah disetel. Klik untuk atur ulang.' : 'Set lokasi Anda saat ini'}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = userLocation
            ? '0 12px 34px rgba(59, 130, 246, 0.55)'
            : '0 12px 34px rgba(255, 107, 44, 0.55)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'none';
          e.currentTarget.style.boxShadow = userLocation
            ? '0 8px 28px rgba(59, 130, 246, 0.45)'
            : '0 8px 28px rgba(255, 107, 44, 0.45)';
        }}
      >
        {isLocating ? (
          <>
            <Loader2 size={17} style={{ animation: 'spin 1s linear infinite' }} />
            Mencari...
          </>
        ) : userLocation ? (
          <>
            <LocateFixed size={18} />
            Setel Ulang Lokasi
          </>
        ) : (
          <>
            <LocateFixed size={18} />
            Set Lokasi Saya
          </>
        )}
      </button>
    </div>
  );
};

export default ExploreMitra;
