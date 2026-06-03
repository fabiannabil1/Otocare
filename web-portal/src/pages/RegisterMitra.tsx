import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { User, Phone, Lock, Store, MapPin } from 'lucide-react';

const RegisterMitra = () => {
  const [name, setName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('ownerName', ownerName);
    formData.append('phone', phone);
    formData.append('address', address);
    formData.append('password', password);
    if (image) formData.append('image', image);

    try {
      await axios.post('/mitra/auth/register', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setSuccess('Pendaftaran berhasil! Akun Anda sedang direview oleh Admin.');
      
      // Redirect ke login setelah 3 detik
      setTimeout(() => navigate('/login'), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Terjadi kesalahan saat registrasi bengkel.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container flex flex-col items-center justify-center" style={{ minHeight: '100vh', padding: '20px' }}>
      <div className="glass-panel animate-fade-in" style={{ maxWidth: '450px', width: '100%' }}>
        <div className="text-center mb-4">
          <div className="flex justify-center mb-2">
            <div style={{ background: 'var(--brand-glow)', padding: '12px', borderRadius: '50%' }}>
              <Store color="var(--brand-primary)" size={32} />
            </div>
          </div>
          <h2 className="mb-1 text-brand">Daftar Mitra Bengkel</h2>
          <p>Bergabung dengan jaringan Ottocare</p>
        </div>

        {error && (
          <div className="mb-3 p-3 rounded text-sm text-center" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            {error}
          </div>
        )}

        {success && (
          <div className="mb-3 p-3 rounded text-sm text-center" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
            {success}
          </div>
        )}

        <form onSubmit={handleRegister}>
          <div className="input-group">
            <label>Nama Bengkel</label>
            <div style={{ position: 'relative' }}>
              <Store size={18} style={{ position: 'absolute', top: '15px', left: '16px', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="input-field" 
                placeholder="Bengkel Jaya Motor" 
                style={{ paddingLeft: '44px' }}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label>Nama Pemilik</label>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', top: '15px', left: '16px', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="input-field" 
                placeholder="Budi Santoso" 
                style={{ paddingLeft: '44px' }}
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label>Nomor HP / WhatsApp Bengkel</label>
            <div style={{ position: 'relative' }}>
              <Phone size={18} style={{ position: 'absolute', top: '15px', left: '16px', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                className="input-field" 
                placeholder="081234567890" 
                style={{ paddingLeft: '44px' }}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label>Alamat Lengkap</label>
            <div style={{ position: 'relative' }}>
              <MapPin size={18} style={{ position: 'absolute', top: '15px', left: '16px', color: 'var(--text-muted)' }} />
              <textarea 
                className="input-field" 
                placeholder="Jl. Merdeka No 123..." 
                style={{ paddingLeft: '44px', minHeight: '80px', resize: 'vertical' }}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', top: '15px', left: '16px', color: 'var(--text-muted)' }} />
              <input 
                type="password" 
                className="input-field" 
                placeholder="Buat sandi yang kuat" 
                style={{ paddingLeft: '44px' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>
          </div>

          <div className="input-group">
            <label>Foto Bengkel / Banner (Optional)</label>
            <input 
              type="file" 
              className="input-field" 
              accept="image/*"
              onChange={(e) => setImage(e.target.files?.[0] || null)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full mt-2" disabled={isLoading || !!success}>
            {isLoading ? 'Memproses...' : 'Daftar sebagai Bengkel'}
          </button>
        </form>

        <div className="text-center mt-4" style={{ fontSize: '0.875rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Sudah terdaftar? </span>
          <Link to="/login" style={{ color: 'var(--brand-primary)', textDecoration: 'none', fontWeight: 600 }}>
            Login di sini
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterMitra;
