import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Phone, MapPin, Save, Calendar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const CustomerProfile = () => {
  const { user: authUser, login } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [createdAt, setCreatedAt] = useState('');

  const fetchProfile = async () => {
    try {
      const res = await axios.get('/user/profile');
      const data = res.data.data;
      setName(data.name);
      setPhone(data.phone);
      setAddress(data.address || '');
      setCreatedAt(data.createdAt);
    } catch (err) {
      console.error('Failed to fetch profile', err);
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
    
    try {
      const res = await axios.patch('/user/profile', { name, phone, address });
      const updatedUser = res.data.data;
      
      // Update local storage via AuthContext
      if (authUser) {
        login({ ...authUser, name: updatedUser.name, phone: updatedUser.phone }, localStorage.getItem('ottocare_token') || '');
      }
      
      alert('Profil berhasil diperbarui!');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal memperbarui profil');
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return <div style={{ fontWeight: 800, padding: '20px', textAlign: 'center' }}>MEMUAT DATA PROFIL...</div>;
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 style={{ borderBottom: '3px solid #000', margin: 0, paddingBottom: '10px' }}>PROFIL SAYA</h1>
        <p style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginTop: '8px' }}>
          Kelola informasi akun dan alamat pengiriman Anda
        </p>
      </div>

      <div className="card" style={{ border: '2px solid #000', padding: '32px', maxWidth: '800px' }}>
        <form onSubmit={handleUpdateProfile} className="flex flex-col gap-8">
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
            <div className="input-group">
              <label><User size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> NAMA LENGKAP</label>
              <input 
                type="text" className="input-field" 
                value={name} onChange={(e) => setName(e.target.value)} 
                style={{ fontWeight: 700 }} required
              />
            </div>

            <div className="input-group">
              <label><Phone size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> NOMOR WHATSAPP</label>
              <input 
                type="text" className="input-field" 
                value={phone} onChange={(e) => setPhone(e.target.value)} 
                style={{ fontWeight: 700 }} required
              />
            </div>
          </div>

          <div className="input-group">
            <label><MapPin size={14} style={{ verticalAlign: 'middle', marginRight: '6px' }} /> ALAMAT DEFAULT</label>
            <textarea 
              className="input-field" 
              value={address} onChange={(e) => setAddress(e.target.value)}
              placeholder="Contoh: Perumahan Indah Blok A1 No. 5, Jakarta Selatan"
              style={{ minHeight: '100px', fontWeight: 600 }}
            />
            <p style={{ fontSize: '0.65rem', color: '#666', marginTop: '8px' }}>
              * Alamat ini akan otomatis terisi saat Anda melakukan booking servis.
            </p>
          </div>

          <div style={{ background: '#f4f4f4', padding: '16px', border: '1px solid #ddd', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Calendar size={18} color="#888" />
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#888' }}>
              BERGABUNG SEJAK: {new Date(createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()}
            </div>
          </div>

          <div className="pt-4" style={{ borderTop: '2px solid #eee' }}>
            <button 
              type="submit" className="btn btn-primary btn-full" 
              disabled={isUpdating} style={{ padding: '16px' }}
            >
              {isUpdating ? 'MEMPERBARUI...' : <><Save size={20} /> SIMPAN PERUBAHAN PROFIL</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerProfile;
