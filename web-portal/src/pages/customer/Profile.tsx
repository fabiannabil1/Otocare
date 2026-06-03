import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { User, Phone, MapPin, Save, Calendar, Plus, Trash2, Star, Edit3, X, Check, ChevronLeft, Camera, Mail, LogOut, Navigation } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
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


interface Address {
  id: string;
  label: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  isDefault: boolean;
}

const CustomerProfile = () => {
  const navigate = useNavigate();
  const { user: authUser, login, logout } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Profile Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [createdAt, setCreatedAt] = useState('');

  // Address State
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addrLabel, setAddrLabel] = useState('');
  const [addrDetail, setAddrDetail] = useState('');
  const [addrError, setAddrError] = useState('');
  const [addrLat, setAddrLat] = useState<number | null>(null);
  const [addrLng, setAddrLng] = useState<number | null>(null);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('/user/profile');
      const data = res.data.data;
      setName(data.name || '');
      setPhone(data.phone || '');
      setEmail(data.email || '');
      setBio(data.bio || '');
      setImageUrl(data.imageUrl || null);
      setCreatedAt(data.createdAt);
    } catch (err) {
      console.error('Failed to fetch profile', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAddresses = async () => {
    try {
      const res = await axios.get('/user/addresses');
      setAddresses(res.data.data);
    } catch (err) {
      console.error('Failed to fetch addresses', err);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchAddresses();
  }, []);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append('photo', file);
      const res = await axios.post('/user/profile/photo', formData);
      const newImageUrl = res.data.data.imageUrl;
      setImageUrl(newImageUrl);

      // Update auth context
      if (authUser) {
        login({ ...authUser, imageUrl: newImageUrl }, localStorage.getItem('ottocare_token') || '');
      }
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal mengupload foto');
    } finally {
      setIsUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);

    try {
      const res = await axios.patch('/user/profile', { name, phone, email, bio });
      const updatedUser = res.data.data;

      if (authUser) {
        login(
          { ...authUser, name: updatedUser.name, phone: updatedUser.phone, imageUrl: updatedUser.imageUrl },
          localStorage.getItem('ottocare_token') || ''
        );
      }

      alert('Profil berhasil diperbarui!');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal memperbarui profil');
    } finally {
      setIsUpdating(false);
    }
  };

  // Address handlers
  const handleGetGPSLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setAddrLat(pos.coords.latitude);
        setAddrLng(pos.coords.longitude);
      }, (err) => {
        alert("Gagal mendeteksi lokasi GPS: " + err.message);
      });
    } else {
      alert("Browser Anda tidak mendukung Geolocation");
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrError('');
    try {
      await axios.post('/user/addresses', { 
        label: addrLabel, 
        address: addrDetail,
        latitude: addrLat,
        longitude: addrLng
      });
      setShowAddAddress(false);
      setAddrLabel('');
      setAddrDetail('');
      setAddrLat(null);
      setAddrLng(null);
      fetchAddresses();
    } catch (err: any) {
      setAddrError(err.response?.data?.error || 'Gagal menambahkan alamat');
    }
  };

  const handleUpdateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrError('');
    try {
      await axios.patch(`/user/addresses/${editingAddressId}`, { 
        label: addrLabel, 
        address: addrDetail,
        latitude: addrLat,
        longitude: addrLng
      });
      setEditingAddressId(null);
      setAddrLabel('');
      setAddrDetail('');
      setAddrLat(null);
      setAddrLng(null);
      fetchAddresses();
    } catch (err: any) {
      setAddrError(err.response?.data?.error || 'Gagal memperbarui alamat');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    if (!confirm('Hapus alamat ini?')) return;
    try {
      await axios.delete(`/user/addresses/${id}`);
      fetchAddresses();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menghapus alamat');
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await axios.patch(`/user/addresses/${id}/default`);
      fetchAddresses();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal mengubah alamat default');
    }
  };

  const startEditAddress = (addr: Address) => {
    setEditingAddressId(addr.id);
    setAddrLabel(addr.label);
    setAddrDetail(addr.address);
    setAddrLat(addr.latitude);
    setAddrLng(addr.longitude);
    setShowAddAddress(false);
  };

  const cancelForm = () => {
    setShowAddAddress(false);
    setEditingAddressId(null);
    setAddrLabel('');
    setAddrDetail('');
    setAddrLat(null);
    setAddrLng(null);
    setAddrError('');
  };

  // Helper: build full image URL for display
  const getDisplayImageUrl = (url: string | null) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return url; // The backend returns '/uploads/filename.png' which the dev proxy handles
  };

  if (isLoading) {
    return <div style={{ fontWeight: 800, padding: '20px', textAlign: 'center' }}>Memuat data profil...</div>;
  }

  return (
    <div className="dashboard-page" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Premium Profile Header Card */}
      <div style={{
        background: 'linear-gradient(135deg, #172033, #0b0f19)',
        borderRadius: '24px',
        padding: '24px 20px 32px',
        color: '#fff',
        boxShadow: 'var(--shadow-lg)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glow decoration */}
        <div style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '180px',
          height: '180px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 107, 44, 0.15) 0%, rgba(255, 107, 44, 0) 70%)',
          pointerEvents: 'none'
        }} />

        {/* Top Navbar Row — ONLY back button, NO MoreVertical */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <button
            onClick={() => navigate('/customer')}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.08)',
              border: 'none',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'}
          >
            <ChevronLeft size={20} />
          </button>

          <span style={{ fontSize: '1.05rem', fontWeight: 800, letterSpacing: '0.3px', textTransform: 'none' }}>
            My Profile
          </span>

          {/* Placeholder to keep the title centered */}
          <div style={{ width: '40px' }} />
        </div>

        {/* Avatar and Name — with clickable upload */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div
            onClick={() => fileInputRef.current?.click()}
            style={{
              position: 'relative',
              width: '110px',
              height: '110px',
              borderRadius: '50%',
              border: '4px solid #0099ff',
              padding: '3px',
              background: 'rgba(255, 255, 255, 0.1)',
              boxShadow: '0 8px 24px rgba(0, 153, 255, 0.25)',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              overflow: 'hidden'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            {isUploadingPhoto ? (
              <div style={{
                width: '100%', height: '100%', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(0,0,0,0.5)',
              }}>
                <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#fff' }}>Uploading...</span>
              </div>
            ) : imageUrl ? (
              <img
                src={getDisplayImageUrl(imageUrl)!}
                alt="Profile"
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '50%',
                  objectFit: 'cover'
                }}
              />
            ) : (
              <div style={{
                width: '100%', height: '100%', borderRadius: '50%',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(255,255,255,0.08)',
                gap: '4px'
              }}>
                <Camera size={28} color="#94a3b8" />
                <span style={{ fontSize: '0.55rem', fontWeight: 700, color: '#94a3b8' }}>TAP TO UPLOAD</span>
              </div>
            )}

            {/* Camera badge overlay when photo exists */}
            {imageUrl && !isUploadingPhoto && (
              <div style={{
                position: 'absolute', bottom: '2px', right: '2px',
                width: '32px', height: '32px', borderRadius: '50%',
                background: '#0099ff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
              }}>
                <Camera size={14} color="#fff" />
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handlePhotoUpload}
          />

          <div style={{ textAlign: 'center' }}>
            <h1 style={{
              fontSize: '1.45rem',
              fontWeight: 800,
              color: '#ffffff',
              margin: '0 0 4px 0',
              letterSpacing: '-0.3px'
            }}>
              {name || 'User'}
            </h1>
            <p style={{
              fontSize: '0.82rem',
              color: '#94a3b8',
              margin: 0,
              fontWeight: 600
            }}>
              Customer Portal • Ottocare
            </p>
          </div>
        </div>
      </div>

      {/* Profile Card — expanded fields */}
      <section className="soft-card soft-card-pad" style={{ marginTop: 0 }}>
        <h2 style={{ margin: '0 0 4px', fontSize: '1.15rem' }}>Informasi Akun</h2>
        <p style={{ margin: '0 0 20px', fontSize: '0.85rem' }}>Kelola data diri Anda dengan lengkap.</p>

        <form onSubmit={handleUpdateProfile} className="flex flex-col gap-4">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label><User size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Nama Lengkap</label>
              <input type="text" className="input-field" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Nama lengkap Anda" />
            </div>
            <div className="input-group" style={{ marginBottom: 0 }}>
              <label><Phone size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Nomor WhatsApp</label>
              <input type="text" className="input-field" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="08xxxxxxxxxx" />
            </div>
          </div>

          <div className="input-group" style={{ marginBottom: 0 }}>
            <label><Mail size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Email</label>
            <input type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@example.com" />
          </div>

          <div className="input-group" style={{ marginBottom: 0 }}>
            <label><Edit3 size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> Bio Singkat</label>
            <textarea
              className="input-field"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Ceritakan sedikit tentang kendaraan atau kebutuhan servis Anda..."
              style={{ minHeight: '80px', resize: 'vertical' }}
            />
          </div>

          <div style={{ background: 'var(--bg-tertiary)', padding: '12px 16px', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Calendar size={16} color="var(--text-muted)" />
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>
              Bergabung sejak {new Date(createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
          </div>

          <button type="submit" className="btn btn-primary" disabled={isUpdating} style={{ alignSelf: 'flex-start' }}>
            {isUpdating ? 'Memperbarui...' : <><Save size={16} /> Simpan Profil</>}
          </button>
        </form>
      </section>

      {/* Address Management — keep existing, unchanged */}
      <section className="soft-card soft-card-pad">
        <div className="flex justify-between items-center" style={{ marginBottom: '16px' }}>
          <div>
            <h2 style={{ margin: '0 0 4px' }}>
              <MapPin size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
              Alamat Tersimpan
            </h2>
            <p style={{ margin: 0 }}>Kelola alamat penjemputan untuk mempercepat booking servis.</p>
          </div>
          {!showAddAddress && !editingAddressId && (
            <button className="btn btn-primary" onClick={() => { 
              setShowAddAddress(true); 
              setAddrLabel(''); 
              setAddrDetail(''); 
              setAddrLat(-6.200000); 
              setAddrLng(106.816666);
              if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition((pos) => {
                  setAddrLat(pos.coords.latitude);
                  setAddrLng(pos.coords.longitude);
                });
              }
            }}>
              <Plus size={16} /> Tambah Alamat
            </button>
          )}
        </div>

        {(showAddAddress || editingAddressId) && (
          <div style={{
            padding: '20px', marginBottom: '16px',
            background: '#FFFBF5', border: '1px solid #FED7AA',
            borderRadius: 'var(--radius-md)',
          }}>
            <h3 style={{ margin: '0 0 12px', fontSize: '0.95rem' }}>
              {editingAddressId ? 'Edit Alamat' : 'Tambah Alamat Baru'}
            </h3>
            {addrError && (
              <div className="mb-3 p-3" style={{ background: '#ffebee', color: 'var(--danger)', fontSize: '0.82rem', fontWeight: 700, borderRadius: 'var(--radius-sm)' }}>
                {addrError}
              </div>
            )}
            <form onSubmit={editingAddressId ? handleUpdateAddress : handleAddAddress} className="flex flex-col gap-3">
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label>Label Alamat</label>
                <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                  {['Kos', 'Rumah', 'Kantor', 'Kampus'].map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAddrLabel(preset)}
                      className="btn"
                      style={{
                        padding: '6px 14px', fontSize: '0.78rem', minHeight: '32px',
                        background: addrLabel === preset ? 'var(--brand-primary)' : '#fff',
                        color: addrLabel === preset ? '#fff' : 'var(--text-primary)',
                        borderColor: addrLabel === preset ? 'var(--brand-primary)' : 'var(--border-color)',
                      }}
                    >
                      {preset}
                    </button>
                  ))}
                  <input
                    type="text" className="input-field" placeholder="Atau ketik sendiri..."
                    value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)}
                    style={{ flex: 1, minWidth: '150px', minHeight: '32px', padding: '6px 10px' }}
                    required
                  />
                </div>
              </div>
              <div className="input-group" style={{ marginBottom: 0 }}>
                <label>Alamat Lengkap</label>
                <textarea
                  className="input-field" placeholder="Nama jalan, nomor rumah, RT/RW, patokan..."
                  value={addrDetail} onChange={(e) => setAddrDetail(e.target.value)}
                  style={{ minHeight: '80px' }} required
                />
              </div>

              {/* Koordinat & Map */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '4px' }}>
                <div className="input-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Latitude</label>
                  <input
                    type="number"
                    step="any"
                    className="input-field"
                    placeholder="Latitude"
                    value={addrLat !== null ? addrLat : ''}
                    onChange={(e) => setAddrLat(e.target.value === '' ? null : parseFloat(e.target.value))}
                    required
                    style={{ height: '36px', fontSize: '0.8rem' }}
                  />
                </div>
                <div className="input-group" style={{ marginBottom: 0 }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>Longitude</label>
                  <input
                    type="number"
                    step="any"
                    className="input-field"
                    placeholder="Longitude"
                    value={addrLng !== null ? addrLng : ''}
                    onChange={(e) => setAddrLng(e.target.value === '' ? null : parseFloat(e.target.value))}
                    required
                    style={{ height: '36px', fontSize: '0.8rem' }}
                  />
                </div>
              </div>

              <div style={{ marginTop: '4px', marginBottom: '4px' }}>
                <button
                  type="button"
                  className="btn"
                  onClick={handleGetGPSLocation}
                  style={{
                    width: '100%',
                    marginBottom: '10px',
                    fontSize: '0.78rem',
                    minHeight: '36px',
                    background: '#e0f2fe',
                    color: '#0369a1',
                    border: '1px solid #bae6fd',
                    borderRadius: '8px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                >
                  <Navigation size={14} />
                  Gunakan GPS (Deteksi Lokasi Perangkat)
                </button>

                <div style={{ height: '180px', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0', zIndex: 1 }}>
                  <MapContainer
                    center={addrLat && addrLng ? [addrLat, addrLng] : [-6.200000, 106.816666]}
                    zoom={13}
                    key={`${addrLat}-${addrLng}`}
                    style={{ height: '100%', width: '100%' }}
                  >
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    />
                    <LocationPicker
                      onLocationSelect={(latlng: any) => {
                        setAddrLat(latlng.lat);
                        setAddrLng(latlng.lng);
                      }}
                      position={addrLat && addrLng ? { lat: addrLat, lng: addrLng } : null}
                    />
                  </MapContainer>
                </div>
                <p style={{ fontSize: '0.65rem', fontWeight: 600, color: '#94a3b8', marginTop: '4px' }}>
                  Klik pada peta untuk memindahkan pin lokasi alamat Anda.
                </p>
              </div>

              <div className="flex gap-2">
                <button type="submit" className="btn btn-primary">
                  <Check size={14} /> {editingAddressId ? 'Simpan Perubahan' : 'Simpan Alamat'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={cancelForm}>
                  <X size={14} /> Batal
                </button>
              </div>
            </form>
          </div>
        )}

        {addresses.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <MapPin size={40} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
            <p style={{ fontWeight: 700, color: 'var(--text-muted)' }}>Belum ada alamat tersimpan.</p>
            {!showAddAddress && (
              <button className="btn btn-secondary" onClick={() => setShowAddAddress(true)}>
                <Plus size={14} /> Tambah Alamat Pertama
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '10px' }}>
            {addresses.map(addr => (
              <div
                key={addr.id}
                style={{
                  display: 'flex', alignItems: 'center', gap: '16px',
                  padding: '16px', borderRadius: 'var(--radius-md)',
                  border: addr.isDefault ? '2px solid var(--brand-primary)' : '1px solid var(--border-color)',
                  background: addr.isDefault ? 'rgba(255, 107, 44, 0.04)' : '#fff',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{
                  width: 44, height: 44, flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: addr.isDefault ? 'var(--brand-glow)' : 'var(--bg-tertiary)',
                  borderRadius: 'var(--radius-sm)',
                }}>
                  <MapPin size={20} color={addr.isDefault ? 'var(--brand-primary)' : 'var(--text-muted)'} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="flex items-center gap-2" style={{ marginBottom: '2px' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>{addr.label}</span>
                    {addr.isDefault && (
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: '4px',
                        padding: '2px 8px', fontSize: '0.65rem', fontWeight: 800,
                        color: 'var(--brand-primary)', background: 'var(--brand-glow)',
                        borderRadius: '99px',
                      }}>
                        <Star size={10} /> DEFAULT
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    {addr.address}
                  </div>
                  {addr.latitude !== null && addr.longitude !== null && (
                    <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
                      <Navigation size={10} style={{ transform: 'rotate(45deg)' }} /> {addr.latitude.toFixed(6)}, {addr.longitude.toFixed(6)}
                    </div>
                  )}
                </div>
                <div className="flex gap-1" style={{ flexShrink: 0 }}>
                  {!addr.isDefault && (
                    <button
                      className="btn" title="Jadikan Default"
                      onClick={() => handleSetDefault(addr.id)}
                      style={{ padding: '6px 10px', minHeight: '32px', fontSize: '0.72rem', color: 'var(--brand-primary)' }}
                    >
                      <Star size={14} />
                    </button>
                  )}
                  <button
                    className="btn" title="Edit"
                    onClick={() => startEditAddress(addr)}
                    style={{ padding: '6px 10px', minHeight: '32px', fontSize: '0.72rem' }}
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    className="btn" title="Hapus"
                    onClick={() => handleDeleteAddress(addr.id)}
                    style={{ padding: '6px 10px', minHeight: '32px', fontSize: '0.72rem', color: 'var(--danger)' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Logout Button Section for Mobile / Global */}
      <button 
        onClick={handleLogout}
        className="btn"
        style={{
          width: '100%',
          minHeight: '46px',
          color: '#ef4444',
          background: 'rgba(239, 68, 68, 0.08)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          borderRadius: 'var(--radius-md)',
          fontWeight: 800,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          cursor: 'pointer',
          marginTop: '10px',
          marginBottom: '80px' // Add enough margin to clear the fixed bottom nav bar
        }}
      >
        <LogOut size={18} />
        Keluar (Logout)
      </button>
    </div>
  );
};

export default CustomerProfile;
