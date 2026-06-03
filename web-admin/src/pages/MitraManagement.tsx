import { useState, useEffect } from 'react';
import axios from 'axios';
import { Store, User, MapPin, Check, X, Search } from 'lucide-react';

const MitraManagement = () => {
  const [mitras, setMitras] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchMitra = async () => {
    try {
      const res = await axios.get('/admin/mitra');
      setMitras(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMitra();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    if (!window.confirm(`Ubah status bengkel menjadi ${status}?`)) return;
    try {
      await axios.put(`/admin/mitra/${id}`, { status });
      alert('Status bengkel berhasil diperbarui!');
      fetchMitra();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal update status');
    }
  };

  const filteredMitra = mitras.filter(m => 
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.user?.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6 gap-4">
        <div>
          <h2>Manajemen Mitra Bengkel</h2>
          <p>Verifikasi pendaftar baru dan kelola status bengkel aktif.</p>
        </div>
        <div className="relative" style={{ width: 'min(100%, 320px)' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input 
            type="text" className="input-field" placeholder="Cari bengkel atau pemilik..." 
            style={{ paddingLeft: '40px' }}
            value={search} onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="glass-panel text-center" style={{ fontWeight: 800 }}>
          Memuat data mitra...
        </div>
      ) : (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
        {filteredMitra.map(mitra => (
          <div key={mitra.id} className="glass-panel" style={{ borderTop: `4px solid ${mitra.status === 'ACTIVE' ? 'var(--success)' : 'var(--warning)'}` }}>
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <div style={{ background: 'var(--brand-glow)', padding: '10px', borderRadius: '8px' }}>
                  <Store size={20} color="var(--brand-primary)" />
                </div>
                <div>
                  <div style={{ fontWeight: 700 }}>{mitra.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Status: <span style={{ fontWeight: 600 }}>{mitra.status}</span></div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 mb-4" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              <div className="flex items-center gap-2">
                <User size={14} /> <span>Pemilik: {mitra.user?.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={14} /> <span className="truncate">{mitra.address}</span>
              </div>
            </div>

            {mitra.imageUrl && (
              <div className="mb-4 rounded overflow-hidden" style={{ height: '120px' }}>
                <img 
                  src={axios.defaults.baseURL?.replace('/api/v1', '') + mitra.imageUrl} 
                  alt={mitra.name} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
              </div>
            )}

            <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
              {mitra.status === 'INACTIVE' ? (
                <button 
                  className="btn btn-primary flex-1" 
                  style={{ background: 'var(--success)' }}
                  onClick={() => handleUpdateStatus(mitra.id, 'ACTIVE')}
                >
                  <Check size={18} className="mr-1" /> Approve
                </button>
              ) : (
                <button 
                  className="btn btn-secondary flex-1"
                  onClick={() => handleUpdateStatus(mitra.id, 'INACTIVE')}
                >
                  Deactivate
                </button>
              )}
              <button className="btn btn-secondary"><X size={18} /></button>
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
};

export default MitraManagement;
