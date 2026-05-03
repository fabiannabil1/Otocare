import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Shield, Phone, Lock } from 'lucide-react';

const AdminLogin = () => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Endpoint login admin biasanya sama dengan user tapi role-nya dicek
      const response = await axios.post('/user/auth/login', { phone, password });
      const { user, token } = response.data.data;
      
      if (user.role !== 'ADMIN') {
        throw new Error('Akses ditolak. Anda bukan Admin.');
      }
      
      login(user, token);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Gagal login admin.');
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
              <Shield color="#fff" size={28} />
            </div>
          </div>
          <h1 style={{ fontSize: '1.25rem', border: 'none', margin: '0 0 8px 0', padding: 0 }}>OTTOCARE ADMIN</h1>
          <p style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Akses Dashboard Pusat</p>
        </div>

        {error && (
          <div className="mb-4 p-3 text-xs font-bold" style={{ background: '#ffebee', color: 'var(--danger)', border: '1px solid var(--danger)' }}>
            ERROR: {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label>ADMIN PHONE</label>
            <div style={{ position: 'relative' }}>
              <Phone size={16} style={{ position: 'absolute', top: '12px', left: '12px', color: '#000' }} />
              <input 
                type="text" 
                className="input-field" 
                placeholder="08xxxxxxxx" 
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
            {isLoading ? 'MEMVALIDASI...' : 'MASUK DASHBOARD'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p style={{ fontSize: '0.65rem', color: '#888', fontWeight: 800 }}>
            PRIVATE SYSTEM ACCESS • IP LOGGED
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
