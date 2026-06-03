import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const MasterData = () => {
  const [items, setItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  // Form State
  const [name, setName] = useState('');
  const [type, setType] = useState('SERVICE');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');

  const fetchItems = async () => {
    try {
      const res = await axios.get('/admin/master-data');
      setItems(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const data = { name, type, price: parseFloat(price), description };
    try {
      if (editingItem) {
        await axios.put(`/admin/master-data/${editingItem.id}`, data);
      } else {
        await axios.post('/admin/master-data', data);
      }
      setIsModalOpen(false);
      resetForm();
      fetchItems();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal simpan data');
    }
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setName(item.name);
    setType(item.type);
    setPrice(item.price.toString());
    setDescription(item.description || '');
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Hapus item ini dari katalog global?')) return;
    try {
      await axios.delete(`/admin/master-data/${id}`);
      fetchItems();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal hapus data');
    }
  };

  const resetForm = () => {
    setEditingItem(null);
    setName('');
    setType('SERVICE');
    setPrice('');
    setDescription('');
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6 gap-4">
        <div>
          <h2>Master Data Katalog (HET)</h2>
          <p>Kelola harga eceran tertinggi untuk jasa dan suku cadang secara global.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { resetForm(); setIsModalOpen(true); }}>
          <Plus size={20} className="mr-2" /> Tambah Item
        </button>
      </div>

      <div className="glass-panel">
        <div className="table-scroll">
        <table style={{ width: '100%', minWidth: '760px', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '16px' }}>Nama Item</th>
              <th style={{ padding: '16px' }}>Tipe</th>
              <th style={{ padding: '16px' }}>Harga (Rp)</th>
              <th style={{ padding: '16px' }}>Bengkel (Pemilik)</th>
              <th style={{ padding: '16px', textAlign: 'right' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} style={{ padding: '28px', textAlign: 'center', color: 'var(--text-muted)', fontWeight: 800 }}>
                  Memuat data katalog...
                </td>
              </tr>
            ) : items.map(item => (
              <tr key={item.id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                <td style={{ padding: '16px' }}>
                   <div style={{ fontWeight: 600 }}>{item.name}</div>
                   <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.description}</div>
                </td>
                <td style={{ padding: '16px' }}>
                  <span className={`badge badge-${item.type === 'SERVICE' ? 'progress' : 'success'}`}>
                    {item.type}
                  </span>
                </td>
                <td style={{ padding: '16px', fontWeight: 600 }}>{item.price.toLocaleString('id-ID')}</td>
                <td style={{ padding: '16px', fontSize: '0.875rem' }}>
                  {item.mitraId ? (
                    <span style={{ color: 'var(--brand-primary)' }}>Bengkel: {item.mitra?.name}</span>
                  ) : (
                    <span style={{ color: 'var(--success)' }}>Global (Admin)</span>
                  )}
                </td>
                <td style={{ padding: '16px', textAlign: 'right' }}>
                  <button className="btn btn-secondary mr-2" onClick={() => handleEdit(item)}><Edit2 size={16} /></button>
                  <button className="btn btn-secondary" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(item.id)}><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>

      {/* Modal CRUD */}
      {isModalOpen && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="glass-panel animate-scale-in" style={{ maxWidth: '500px', width: '100%' }}>
            <h3 className="mb-4">{editingItem ? 'Edit Item' : 'Tambah Item Baru'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Nama Item</label>
                <input type="text" className="input-field" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="flex gap-4">
                <div className="input-group flex-1">
                  <label>Tipe</label>
                  <select className="input-field" value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="SERVICE">SERVICE</option>
                    <option value="PART">PART</option>
                  </select>
                </div>
                <div className="input-group flex-1">
                  <label>Harga (HET)</label>
                  <input type="number" className="input-field" value={price} onChange={(e) => setPrice(e.target.value)} required />
                </div>
              </div>
              <div className="input-group">
                <label>Deskripsi</label>
                <textarea className="input-field" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div className="flex gap-2 mt-4">
                <button type="submit" className="btn btn-primary flex-1">Simpan</button>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Batal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MasterData;
