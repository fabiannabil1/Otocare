import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Wrench, Phone, Lock } from 'lucide-react';

const Login = () => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [roleType, setRoleType] = useState<'USER' | 'MITRA'>('USER');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const endpoint = roleType === 'USER' ? '/user/auth/login' : '/mitra/auth/login';
      const response = await axios.post(endpoint, { phone, password });
      
      const { user, mitra, token } = response.data.data;
      const userData = roleType === 'USER' ? user : { ...mitra, role: 'MITRA' };
      
      login(userData, token);
      
      // Redirect berdasarkan role
      if (roleType === 'USER') {
        if (userData.role === 'DRIVER') navigate('/driver');
        else if (userData.role === 'MECHANIC') navigate('/mechanic');
        else navigate('/customer');
      } else {
        navigate('/mitra');
      }
      
    } catch (err: any) {
      setError(err.response?.data?.error || 'Terjadi kesalahan saat login.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ background: '#f4f4f4', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card" style={{ maxWidth: '400px', width: '100%', border: '2px solid #000', padding: '32px' }}>
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <div style={{ background: 'var(--brand-charcoal)', padding: '12px', borderRadius: '0' }}>
              <Wrench color="#fff" size={28} />
            </div>
          </div>
          <h1 style={{ fontSize: '1.25rem', border: 'none', margin: '0 0 8px 0', padding: 0 }}>OTTOCARE LOGIN</h1>
          <p style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Pilih portal akses Anda</p>
        </div>

        {/* Role Switcher - Industrial Tabs */}
        <div className="flex mb-6" style={{ border: '2px solid #000', padding: '2px', background: '#000' }}>
          <button 
            style={{ 
              flex: 1, padding: '10px', border: 'none', cursor: 'pointer', fontWeight: 900, fontSize: '0.7rem', textTransform: 'uppercase',
              background: roleType === 'USER' ? 'var(--brand-primary)' : '#fff',
              color: roleType === 'USER' ? '#000' : '#888',
            }}
            onClick={() => setRoleType('USER')}
          >
            Pelanggan / Driver
          </button>
          <button 
            style={{ 
              flex: 1, padding: '10px', border: 'none', cursor: 'pointer', fontWeight: 900, fontSize: '0.7rem', textTransform: 'uppercase',
              background: roleType === 'MITRA' ? 'var(--brand-primary)' : '#fff',
              color: roleType === 'MITRA' ? '#000' : '#888',
            }}
            onClick={() => setRoleType('MITRA')}
          >
            Bengkel Mitra
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 text-xs font-bold" style={{ background: '#ffebee', color: 'var(--danger)', border: '1px solid var(--danger)' }}>
            ERROR: {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label>NOMOR WHATSAPP</label>
            <div style={{ position: 'relative' }}>
              <Phone size={16} style={{ position: 'absolute', top: '12px', left: '12px', color: '#000' }} />
              <input 
                type="text" 
                className="input-field" 
                placeholder="081234567890" 
                style={{ paddingLeft: '40px', fontWeight: 600 }}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label>PASSWORD</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', top: '12px', left: '12px', color: '#000' }} />
              <input 
                type="password" 
                className="input-field" 
                placeholder="••••••••" 
                style={{ paddingLeft: '40px', fontWeight: 600 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full mt-2" disabled={isLoading}>
            {isLoading ? 'MEMPROSES...' : 'MASUK KE SISTEM'}
          </button>
        </form>

        <div className="mt-6 pt-6" style={{ borderTop: '1px solid #ddd' }}>
          {roleType === 'USER' ? (
            <div className="text-center" style={{ fontSize: '0.7rem', fontWeight: 800 }}>
              <span>BELUM PUNYA AKUN? </span>
              <Link to="/register" style={{ color: 'var(--brand-primary)', textDecoration: 'underline' }}>
                DAFTAR PELANGGAN
              </Link>
            </div>
          ) : (
            <div className="text-center" style={{ fontSize: '0.7rem', fontWeight: 800 }}>
              <span>BENGKEL BARU? </span>
              <Link to="/register-mitra" style={{ color: 'var(--brand-primary)', textDecoration: 'underline' }}>
                DAFTAR MITRA BENGKEL
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
