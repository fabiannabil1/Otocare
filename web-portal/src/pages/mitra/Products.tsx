import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Package, Trash2, Image as ImageIcon, X } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  type: string;
  price: number;
  description: string;
  imageUrl?: string;
}

const MitraProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [name, setName] = useState('');
  const [type, setType] = useState('PART');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchProducts = async () => {
    try {
      const res = await axios.get('/mitra/products');
      setProducts(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('type', type);
    formData.append('price', price);
    formData.append('description', description);
    if (image) formData.append('image', image);

    try {
      await axios.post('/mitra/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setIsModalOpen(false);
      resetForm();
      fetchProducts();
      alert('Produk berhasil ditambahkan!');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menambahkan produk');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setName('');
    setType('PART');
    setPrice('');
    setDescription('');
    setImage(null);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Hapus produk ini?')) return;
    try {
      await axios.delete(`/mitra/products/${id}`);
      fetchProducts();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menghapus produk');
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2>Manajemen Produk & Layanan</h2>
          <p>Kelola daftar sparepart dan jasa khusus di bengkel Anda.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={20} className="mr-2" /> Tambah Produk
        </button>
      </div>

      {isLoading ? (
        <p>Memuat produk...</p>
      ) : products.length === 0 ? (
        <div className="glass-panel text-center py-5">
          <Package size={48} color="var(--text-muted)" className="mx-auto mb-3" />
          <h3 className="mb-2">Belum Ada Produk</h3>
          <p>Tambahkan produk pertama Anda untuk mulai berjualan di platform.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {products.map(product => (
            <div key={product.id} className="glass-panel hover-scale" style={{ padding: '0', overflow: 'hidden', position: 'relative' }}>
              <div style={{ height: '160px', background: 'var(--bg-tertiary)', position: 'relative' }}>
                {product.imageUrl ? (
                  <img 
                    src={axios.defaults.baseURL?.replace('/api/v1', '') + product.imageUrl} 
                    alt={product.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  />
                ) : (
                  <div className="flex items-center justify-center h-full text-muted">
                    <ImageIcon size={48} opacity={0.2} />
                  </div>
                )}
                <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '4px' }}>
                  <span className={`badge badge-${product.type === 'SERVICE' ? 'progress' : 'success'}`}>
                    {product.type === 'SERVICE' ? 'Jasa' : 'Part'}
                  </span>
                  <button 
                    onClick={() => handleDeleteProduct(product.id)}
                    className="badge" 
                    style={{ background: 'rgba(239, 68, 68, 0.8)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: '50%', color: 'white' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div style={{ padding: '16px' }}>
                <h4 className="mb-1">{product.name}</h4>
                <div style={{ color: 'var(--brand-primary)', fontWeight: 700, fontSize: '1.1rem', marginBottom: '8px' }}>
                  Rp {product.price.toLocaleString('id-ID')}
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', minHeight: '40px' }}>
                  {product.description || 'Tidak ada deskripsi.'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Tambah Produk */}
      {isModalOpen && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, padding: '20px'
        }}>
          <div className="glass-panel animate-scale-in" style={{ maxWidth: '500px', width: '100%', position: 'relative' }}>
            <button 
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              onClick={() => setIsModalOpen(false)}
            >
              <X size={24} />
            </button>
            
            <h3 className="mb-4">Tambah Produk Baru</h3>
            
            <form onSubmit={handleAddProduct}>
              <div className="input-group">
                <label>Nama Produk / Jasa</label>
                <input 
                  type="text" className="input-field" placeholder="Contoh: Oli Motul 10W-40" 
                  value={name} onChange={(e) => setName(e.target.value)} required
                />
              </div>

              <div className="flex gap-4">
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Tipe</label>
                  <select className="input-field" value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="PART">Sparepart / Produk</option>
                    <option value="SERVICE">Jasa Servis Khusus</option>
                  </select>
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label>Harga (Rp)</label>
                  <input 
                    type="number" className="input-field" placeholder="50000" 
                    value={price} onChange={(e) => setPrice(e.target.value)} required
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Deskripsi (Optional)</label>
                <textarea 
                  className="input-field" placeholder="Rincian keunggulan produk..." 
                  style={{ minHeight: '80px' }}
                  value={description} onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label>Foto Produk</label>
                <input 
                  type="file" className="input-field" accept="image/*"
                  onChange={(e) => setImage(e.target.files?.[0] || null)}
                />
              </div>

              <div className="flex gap-3 mt-4">
                <button type="submit" className="btn btn-primary flex-1" disabled={isSubmitting}>
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Produk'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MitraProducts;
