import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Camera, Save, Navigation, LogOut } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useAuth } from '../../context/AuthContext';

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

const MitraProfile = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  
  // Profile Form State
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [maxCapacity, setMaxCapacity] = useState<number>(10);
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const fetchProfile = async () => {
    try {
      const res = await axios.get('/mitra/profile');
      const data = res.data.data;
      setName(data.name);
      setAddress(data.address);
      setLatitude(data.latitude);
      setLongitude(data.longitude);
      setMaxCapacity(data.maxCapacity || 10);
      
      if (data.imageUrl) {
        setPreviewUrl(axios.defaults.baseURL?.replace('/api/v1', '') + data.imageUrl);
      } else {
        setPreviewUrl('https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&q=80&w=500');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    
    const formData = new FormData();
    formData.append('name', name);
    formData.append('address', address);
    formData.append('maxCapacity', maxCapacity.toString());
    if (latitude) formData.append('latitude', latitude.toString());
    if (longitude) formData.append('longitude', longitude.toString());
    if (image) formData.append('image', image);

    try {
      await axios.patch('/mitra/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Profil berhasil diperbarui!');
      fetchProfile();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal memperbarui profil');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  if (isLoading) {
    return <div style={{ fontWeight: 800, padding: '20px', textAlign: 'center' }}>MEMUAT DATA PROFIL...</div>;
  }

  return (
    <div className="animate-fade-in" style={{ marginBottom: '80px' }}>
      <div className="card" style={{ border: '2px solid #000', padding: '32px' }}>
        <h1 style={{ borderBottom: '3px solid #000', margin: '0 0 32px 0', paddingBottom: '10px' }}>PROFIL BENGKEL</h1>
        
        <form onSubmit={handleUpdateProfile} style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '40px' }}>
            {/* Image Upload Card */}
            <div className="flex flex-col gap-4">
              <label style={{ fontSize: '0.75rem', fontWeight: 900, textTransform: 'uppercase' }}>FOTO PROFIL BENGKEL</label>
              <div style={{ 
                width: '100%', 
                height: '200px', 
                border: '2px solid #000', 
                position: 'relative',
                background: '#f4f4f4',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {previewUrl ? (
                  <img src={previewUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div className="text-center" style={{ color: '#ccc' }}>
                    <Camera size={48} className="mx-auto mb-2" />
                    <div style={{ fontSize: '0.7rem', fontWeight: 800 }}>BELUM ADA FOTO</div>
                  </div>
                )}
                <label style={{ 
                  position: 'absolute', bottom: '10px', right: '10px', 
                  background: '#000', color: '#fff', padding: '8px', 
                  cursor: 'pointer', display: 'flex' 
                }}>
                  <Camera size={18} />
                  <input type="file" hidden accept="image/*" onChange={handleImageChange} />
                </label>
              </div>
              <p style={{ fontSize: '0.65rem', color: '#666', fontWeight: 700 }}>* Gunakan foto depan bengkel agar mudah ditemukan pelanggan</p>
            </div>

            {/* Information Form */}
            <div className="flex flex-col gap-6">
              <div className="input-group">
                <label>NAMA BENGKEL</label>
                <input 
                  type="text" className="input-field" 
                  value={name} onChange={(e) => setName(e.target.value)} 
                  style={{ fontWeight: 700, fontSize: '1.1rem' }} required
                />
              </div>

              <div className="input-group">
                <label>ALAMAT LENGKAP</label>
                <textarea 
                  className="input-field" 
                  value={address} onChange={(e) => setAddress(e.target.value)}
                  style={{ minHeight: '80px', fontWeight: 600 }} required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                 <div className="input-group">
                    <label>LATITUDE</label>
                    <input type="text" className="input-field" value={latitude || ''} readOnly style={{ background: '#eee' }} />
                 </div>
                 <div className="input-group">
                    <label>LONGITUDE</label>
                    <input type="text" className="input-field" value={longitude || ''} readOnly style={{ background: '#eee' }} />
                 </div>
              </div>

              <div className="input-group">
                <label>KAPASITAS MAKSIMAL SERVIS (UNIT/HARI)</label>
                <input 
                  type="number" className="input-field" 
                  value={maxCapacity} onChange={(e) => setMaxCapacity(parseInt(e.target.value))}
                  style={{ fontWeight: 700, width: '200px' }} required
                />
                <p style={{ fontSize: '0.65rem', color: '#666', marginTop: '8px' }}>
                  * Batas jumlah pengerjaan motor yang sanggup ditangani bengkel secara bersamaan.
                </p>
              </div>
            </div>
          </div>

          {/* Map Selection */}
          <div className="input-group">
            <label><Navigation size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> SET LOKASI MAP (PIN POINT)</label>
            <div style={{ height: '350px', border: '2px solid #000', overflow: 'hidden' }}>
              <MapContainer 
                center={latitude && longitude ? [latitude, longitude] : [-6.200000, 106.816666]} 
                zoom={13} 
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <LocationPicker 
                  position={latitude && longitude ? { lat: latitude, lng: longitude } : null} 
                  onLocationSelect={(latlng: any) => {
                    setLatitude(latlng.lat);
                    setLongitude(latlng.lng);
                  }} 
                />
              </MapContainer>
            </div>
            <p style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--brand-primary)', marginTop: '8px', textTransform: 'uppercase' }}>
              * Klik pada peta untuk memindahkan Pin Point lokasi bengkel Anda
            </p>
          </div>

          <div className="pt-8" style={{ borderTop: '2px solid #eee', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button 
              type="submit" className="btn btn-primary btn-full" 
              disabled={isUpdating} style={{ padding: '16px' }}
            >
              {isUpdating ? 'MEMPERBARUI...' : <><Save size={20} /> SIMPAN PERUBAHAN PROFIL</>}
            </button>
            
            <button 
              type="button" 
              onClick={handleLogout}
              className="btn btn-full" 
              style={{ 
                padding: '16px', 
                color: '#ef4444', 
                background: 'rgba(239, 68, 68, 0.08)', 
                border: '1px solid rgba(239, 68, 68, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontWeight: 800
              }}
            >
              <LogOut size={20} />
              KELUAR (LOGOUT)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MitraProfile;
