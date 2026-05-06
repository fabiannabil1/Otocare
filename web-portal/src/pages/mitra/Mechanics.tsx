import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, User, Trash2, Phone, X, Save, ShieldCheck } from 'lucide-react';

interface Mechanic {
  id: string;
  name: string;
  phone: string;
  createdAt: string;
}

const MitraMechanics = () => {
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchMechanics = async () => {
    try {
      const res = await axios.get('/mitra/mechanics');
      setMechanics(res.data.data);
    } catch (err) {
      console.error('Failed to fetch mechanics', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMechanics();
  }, []);

  const handleAddMechanic = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await axios.post('/mitra/mechanics', { name, phone, password });
      setIsModalOpen(false);
      resetForm();
      fetchMechanics();
      alert('Mekanik berhasil ditambahkan!');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menambahkan mekanik');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setName('');
    setPhone('');
    setPassword('');
  };

  const handleDeleteMechanic = async (id: string) => {
    if (!window.confirm('Hapus mekanik ini dari bengkel Anda? Akses login mereka akan dicabut.')) return;
    try {
      await axios.delete(`/mitra/mechanics/${id}`);
      fetchMechanics();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menghapus mekanik');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 style={{ borderBottom: '3px solid #000', margin: 0, paddingBottom: '10px' }}>MANAJEMEN MEKANIK</h1>
          <p style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginTop: '8px' }}>
            Kelola tim mekanik dan kurir penjemputan bengkel Anda
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={20} className="mr-2" /> TAMBAH MEKANIK
        </button>
      </div>

      {isLoading ? (
        <p style={{ fontWeight: 800 }}>MEMUAT DATA...</p>
      ) : mechanics.length === 0 ? (
        <div className="card text-center py-20" style={{ border: '2px dashed #ccc' }}>
          <User size={48} color="#ccc" className="mx-auto mb-4" />
          <h3 style={{ color: '#999' }}>BELUM ADA MEKANIK</h3>
          <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#aaa' }}>Tambahkan tim mekanik Anda untuk mulai menerima order penjemputan.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {mechanics.map(m => (
            <div key={m.id} className="card" style={{ border: '2px solid #000', padding: '24px' }}>
              <div className="flex justify-between items-start mb-4">
                <div style={{ background: '#000', color: '#fff', padding: '8px', borderRadius: '0' }}>
                   <User size={24} />
                </div>
                <button 
                  onClick={() => handleDeleteMechanic(m.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)' }}
                >
                  <Trash2 size={20} />
                </button>
              </div>

              <h3 style={{ fontSize: '1.1rem', fontWeight: 900, textTransform: 'uppercase', marginBottom: '4px' }}>{m.name}</h3>
              <div className="flex items-center gap-2 mb-4" style={{ fontSize: '0.85rem', color: '#666', fontWeight: 700 }}>
                <Phone size={14} /> {m.phone}
              </div>

              <div style={{ borderTop: '1px solid #eee', paddingTop: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                 <ShieldCheck size={14} color="var(--success)" />
                 <span style={{ fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--success)' }}>Aktif sebagai Driver/Mekanik</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah Mekanik */}
      {isModalOpen && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, padding: '20px'
        }}>
          <div className="card animate-scale-in" style={{ maxWidth: '500px', width: '100%', position: 'relative', border: '3px solid #000' }}>
            <button 
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', color: '#000' }}
              onClick={() => setIsModalOpen(false)}
            >
              <X size={28} />
            </button>
            
            <h2 style={{ fontSize: '1.5rem', borderBottom: '3px solid #000', paddingBottom: '10px', marginBottom: '24px' }}>TAMBAH TIM MEKANIK</h2>
            
            <form onSubmit={handleAddMechanic} className="flex flex-col gap-6">
              <div className="input-group">
                <label>NAMA LENGKAP MEKANIK</label>
                <input 
                  type="text" className="input-field" placeholder="Contoh: Agus Mekanik" 
                  value={name} onChange={(e) => setName(e.target.value)} required
                  style={{ fontWeight: 700 }}
                />
              </div>

              <div className="input-group">
                <label>NOMOR WHATSAPP (LOGIN ID)</label>
                <input 
                  type="text" className="input-field" placeholder="08xxxxxxxxxx" 
                  value={phone} onChange={(e) => setPhone(e.target.value)} required
                  style={{ fontWeight: 700 }}
                />
              </div>

              <div className="input-group">
                <label>PASSWORD LOGIN</label>
                <input 
                  type="password" className="input-field" placeholder="******" 
                  value={password} onChange={(e) => setPassword(e.target.value)} required
                  style={{ fontWeight: 700 }}
                />
                <p style={{ fontSize: '0.6rem', color: '#666', marginTop: '4px' }}>* Password ini digunakan mekanik untuk login ke aplikasi Driver</p>
              </div>

              <div className="flex gap-4 mt-4">
                <button type="submit" className="btn btn-primary flex-1" disabled={isSubmitting} style={{ padding: '16px' }}>
                  {isSubmitting ? 'MENYIMPAN...' : <><Save size={20} /> SIMPAN MEKANIK</>}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)} style={{ padding: '16px' }}>
                  BATAL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MitraMechanics;
