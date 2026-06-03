import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Car, Plus, Trash2 } from 'lucide-react';

interface Vehicle {
  id: string;
  plateNumber: string;
  brand: string;
  model: string | null;
}

const Garasi = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  
  // Form State
  const [plateNumber, setPlateNumber] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [error, setError] = useState('');
  const [fetchError, setFetchError] = useState('');

  const fetchVehicles = async () => {
    try {
      setFetchError('');
      const res = await axios.get('/user/vehicles');
      console.log('[Garasi] Raw res.data:', JSON.stringify(res.data));
      const data = res.data.data;
      console.log('[Garasi] Parsed data:', JSON.stringify(data), 'isArray:', Array.isArray(data), 'length:', data?.length);
      if (!Array.isArray(data)) {
        console.error('[Garasi] Expected array but got:', typeof data, data);
        setFetchError('Format data kendaraan tidak valid. Silakan refresh halaman.');
        return;
      }
      setVehicles(data);
    } catch (err: any) {
      const msg = err.response?.status === 401
        ? 'Sesi login telah berakhir. Silakan login kembali.'
        : `Gagal memuat garasi. Periksa koneksi jaringan Anda.`;
      setFetchError(msg);
      console.error('[Garasi] Failed to fetch vehicles:', err.code || err.message, err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    try {
      await axios.post('/user/vehicles', { plateNumber, brand, model });
      setIsAdding(false);
      setPlateNumber('');
      setBrand('');
      setModel('');
      fetchVehicles(); // Refresh data
    } catch (err: any) {
      setError(err.response?.data?.error || 'Gagal menambahkan kendaraan');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2>Garasi Saya</h2>
          <p>Kelola daftar kendaraan Anda untuk mempercepat proses booking.</p>
        </div>
        {!isAdding && (
          <button className="btn btn-primary" onClick={() => setIsAdding(true)}>
            <Plus size={18} /> Tambah Kendaraan
          </button>
        )}
      </div>

      {isAdding && (
        <div className="glass-panel mb-4 animate-fade-in" style={{ borderLeft: '4px solid var(--brand-primary)' }}>
          <h3 className="mb-2">Tambah Kendaraan Baru</h3>
          
          {error && <div className="mb-2 p-2 text-danger text-sm">{error}</div>}
          
          <form onSubmit={handleAddVehicle} className="flex flex-col gap-3">
            <div className="flex gap-3" style={{ flexWrap: 'wrap' }}>
              <div className="input-group" style={{ flex: '1', minWidth: '200px', marginBottom: 0 }}>
                <label>Plat Nomor *</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="B 1234 ABC" 
                  value={plateNumber}
                  onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
                  required
                />
              </div>
              <div className="input-group" style={{ flex: '1', minWidth: '200px', marginBottom: 0 }}>
                <label>Merk *</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Honda, Yamaha..." 
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  required
                />
              </div>
              <div className="input-group" style={{ flex: '1', minWidth: '200px', marginBottom: 0 }}>
                <label>Model / Tipe</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Beat Street 2021" 
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-2 mt-2">
              <button type="submit" className="btn btn-primary">Simpan Kendaraan</button>
              <button type="button" className="btn btn-secondary" onClick={() => setIsAdding(false)}>Batal</button>
            </div>
          </form>
        </div>
      )}

      {fetchError && (
        <div className="glass-panel mb-4" style={{ borderLeft: '4px solid var(--danger, #ef4444)', padding: '16px' }}>
          <div className="flex items-center gap-3 mb-2">
            <span style={{ fontSize: '1.25rem' }}>⚠️</span>
            <span style={{ color: 'var(--danger, #ef4444)', fontWeight: 600 }}>Gagal Memuat Garasi</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '12px' }}>{fetchError}</p>
          <button className="btn btn-secondary" onClick={() => { setFetchError(''); setIsLoading(true); fetchVehicles(); }}>
            Coba Lagi
          </button>
        </div>
      )}

      {isLoading ? (
        <p>Memuat garasi...</p>
      ) : !fetchError && vehicles.length === 0 ? (
        <div className="glass-panel text-center py-5" style={{ padding: '60px 20px' }}>
          <div className="flex justify-center mb-3">
            <div style={{ background: 'var(--bg-tertiary)', padding: '20px', borderRadius: '50%' }}>
              <Car size={48} color="var(--text-muted)" />
            </div>
          </div>
          <h3 className="mb-1">Garasi Masih Kosong</h3>
          <p className="mb-3">Anda belum mendaftarkan kendaraan apa pun.</p>
          {!isAdding && (
            <button className="btn btn-secondary" onClick={() => setIsAdding(true)}>
              Tambah Kendaraan Pertama
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {vehicles.map(v => (
            <div key={v.id} className="glass-panel flex items-center justify-between" style={{ padding: '20px' }}>
              <div className="flex items-center gap-3">
                <div style={{ background: 'var(--brand-glow)', padding: '12px', borderRadius: '12px' }}>
                  <Car color="var(--brand-primary)" size={24} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.2rem', letterSpacing: '1px' }}>{v.plateNumber}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                    {v.brand} {v.model ? `- ${v.model}` : ''}
                  </div>
                </div>
              </div>
              <button className="btn" style={{ background: 'transparent', padding: '8px', color: 'var(--text-muted)' }}>
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Garasi;
