import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Package, Trash2, Image as ImageIcon, X, Info, CheckCircle, Store } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  type: string;
  price: number;
  description: string;
  imageUrl?: string;
  mitraId?: string | null;
}

const MitraProducts = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [mitraId, setMitraId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [name, setName] = useState('');
  const [type, setType] = useState('PART');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      // 1. Dapatkan profil mitra dulu untuk tahu ID-nya
      const profileRes = await axios.get('/mitra/profile');
      const currentMitraId = profileRes.data.data.id;
      setMitraId(currentMitraId);

      // 2. Dapatkan katalog gabungan (Global + Milik Bengkel)
      // Gunakan endpoint user/services agar sama dengan yang dilihat customer
      const res = await axios.get(`/user/services`, { params: { mitraId: currentMitraId } });
      setProducts(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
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
      fetchData();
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
    if (!window.confirm('Hapus produk ini? Anda hanya bisa menghapus produk milik bengkel Anda sendiri.')) return;
    try {
      await axios.delete(`/mitra/products/${id}`);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menghapus produk');
    }
  };

  const myProducts = products.filter(p => p.mitraId === mitraId);
  const globalProducts = products.filter(p => p.mitraId === null);

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 style={{ borderBottom: '3px solid #000', margin: 0, paddingBottom: '10px' }}>MANAJEMEN KATALOG</h1>
          <p style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', marginTop: '8px' }}>
            Kelola sparepart dan layanan khusus bengkel Anda
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={20} className="mr-2" /> TAMBAH PRODUK
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
        
        {/* Milik Bengkel Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
             <Store size={20} color="var(--brand-primary)" />
             <h2 style={{ fontSize: '1.1rem', margin: 0, border: 'none' }}>PRODUK KHUSUS BENGKEL ANDA</h2>
          </div>
          
          {isLoading ? (
            <p style={{ fontWeight: 800 }}>MEMUAT DATA...</p>
          ) : myProducts.length === 0 ? (
            <div className="card text-center py-10" style={{ border: '2px dashed #ccc' }}>
              <Package size={32} color="#ccc" className="mx-auto mb-2" />
              <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#999' }}>BELUM ADA PRODUK KHUSUS</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
              {myProducts.map(product => (
                <div key={product.id} className="card" style={{ padding: '0', overflow: 'hidden', border: '2px solid #000' }}>
                  <div style={{ height: '160px', background: '#eee', position: 'relative' }}>
                    <img 
                      src={product.imageUrl 
                        ? (axios.defaults.baseURL?.replace('/api/v1', '') + product.imageUrl) 
                        : (product.type === 'SERVICE' 
                            ? 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80&w=500' 
                            : 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&q=80&w=500')
                      } 
                      alt={product.name} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                    <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '6px' }}>
                      <span className="badge badge-success" style={{ background: '#000', color: '#fff' }}>BENGKEL</span>
                      <button 
                        onClick={() => handleDeleteProduct(product.id)}
                        className="badge" 
                        style={{ background: '#ff5e00', color: '#fff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div style={{ padding: '16px' }}>
                    <div style={{ fontSize: '0.65rem', fontWeight: 900, color: '#888', textTransform: 'uppercase' }}>{product.type}</div>
                    <h4 style={{ fontSize: '0.95rem', margin: '4px 0 8px 0', height: '2.4rem', overflow: 'hidden' }}>{product.name.toUpperCase()}</h4>
                    <div style={{ fontWeight: 900, fontSize: '1.1rem', color: '#000' }}>
                      Rp {product.price.toLocaleString('id-ID')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Global Products Section */}
        <section>
          <div className="flex items-center gap-2 mb-4">
             <Info size={20} />
             <h2 style={{ fontSize: '1.1rem', margin: 0, border: 'none' }}>PRODUK GLOBAL (DITETAPKAN PUSAT)</h2>
          </div>
          <p style={{ fontSize: '0.75rem', color: '#666', marginBottom: '16px' }}>Produk di bawah ini otomatis tersedia di katalog Anda dengan harga standar platform.</p>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
            {globalProducts.map(product => (
              <div key={product.id} className="card" style={{ padding: '0', overflow: 'hidden', border: '2px solid #ccc', background: '#f9f9f9' }}>
                <div style={{ height: '120px', background: '#eee', position: 'relative' }}>
                  <img 
                    src={product.imageUrl 
                      ? (axios.defaults.baseURL?.replace('/api/v1', '') + product.imageUrl) 
                      : (product.type === 'SERVICE' 
                          ? 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80&w=500' 
                          : 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&q=80&w=500')
                    } 
                    alt={product.name} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.6 }} 
                  />
                </div>
                <div style={{ padding: '16px' }}>
                  <div className="flex justify-between items-start">
                    <span className="badge" style={{ background: '#eee', color: '#666', marginBottom: '8px' }}>GLOBAL</span>
                    <CheckCircle size={16} color="var(--success)" />
                  </div>
                  <h4 style={{ fontSize: '0.9rem', margin: '4px 0 8px 0', color: '#666' }}>{product.name.toUpperCase()}</h4>
                  <div style={{ fontWeight: 800, fontSize: '1rem', color: '#888' }}>
                    Rp {product.price.toLocaleString('id-ID')}
                  </div>
                  <div style={{ fontSize: '0.65rem', fontStyle: 'italic', marginTop: '12px', color: '#999' }}>
                    * Harga tetap dari sistem pusat
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Modal Tambah Produk */}
      {isModalOpen && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, padding: '20px'
        }}>
          <div className="card animate-scale-in" style={{ maxWidth: '600px', width: '100%', position: 'relative', border: '3px solid #000' }}>
            <button 
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', color: '#000' }}
              onClick={() => setIsModalOpen(false)}
            >
              <X size={28} />
            </button>
            
            <h2 style={{ fontSize: '1.5rem', borderBottom: '3px solid #000', paddingBottom: '10px', marginBottom: '24px' }}>TAMBAH PRODUK BENGKEL</h2>
            
            <form onSubmit={handleAddProduct} className="flex flex-col gap-6">
              <div className="input-group">
                <label>NAMA PRODUK / JASA</label>
                <input 
                  type="text" className="input-field" placeholder="Contoh: Ban Dalam FDR 80/90" 
                  value={name} onChange={(e) => setName(e.target.value)} required
                  style={{ fontWeight: 700 }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div className="input-group">
                  <label>TIPE</label>
                  <select className="input-field" value={type} onChange={(e) => setType(e.target.value)} style={{ fontWeight: 700 }}>
                    <option value="PART">SPAREPART / PRODUK</option>
                    <option value="SERVICE">JASA SERVIS KHUSUS</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>HARGA (Rp)</label>
                  <input 
                    type="number" className="input-field" placeholder="50000" 
                    value={price} onChange={(e) => setPrice(e.target.value)} required
                    style={{ fontWeight: 700 }}
                  />
                </div>
              </div>

              <div className="input-group">
                <label>DESKRIPSI SINGKAT</label>
                <textarea 
                  className="input-field" placeholder="Rincian keunggulan produk..." 
                  style={{ minHeight: '80px', fontWeight: 600 }}
                  value={description} onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label>FOTO PRODUK</label>
                <input 
                  type="file" className="input-field" accept="image/*"
                  onChange={(e) => setImage(e.target.files?.[0] || null)}
                />
              </div>

              <div className="flex gap-4 mt-4">
                <button type="submit" className="btn btn-primary flex-1" disabled={isSubmitting} style={{ padding: '16px' }}>
                  {isSubmitting ? 'MENYIMPAN...' : 'SIMPAN PRODUK'}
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

export default MitraProducts;
