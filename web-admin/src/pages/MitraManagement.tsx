import { useState, useEffect, useCallback } from 'react';
import type { FormEvent } from 'react';
import axios from 'axios';
import {
  Store, User, MapPin, Check, X, Search, Truck, Wrench,
  Plus, Trash2, Edit2, ChevronDown, ChevronUp, Phone,
} from 'lucide-react';

// ─────────── Types ───────────

interface MitraData {
  id: string;
  name: string;
  address?: string;
  status: 'ACTIVE' | 'INACTIVE';
  imageUrl?: string;
  user?: { id: string; name: string; phone: string };
}

interface DriverData {
  id: string;
  name: string;
  phone: string;
  address?: string;
  role: string;
  createdAt: string;
}

interface MechanicData {
  id: string;
  name: string;
  phone: string;
  address?: string;
  role: string;
  createdAt: string;
}

// ─────────── Sub-components ───────────

const DriverTab = ({ mitraId, onRefresh }: { mitraId: string; onRefresh: () => void }) => {
  const [drivers, setDrivers] = useState<DriverData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  // Add form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchDrivers = useCallback(async () => {
    try {
      const res = await axios.get(`/admin/mitra/${mitraId}/drivers`);
      setDrivers(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [mitraId]);

  useEffect(() => {
    fetchDrivers();
  }, [fetchDrivers]);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !password) {
      alert('Nama, nomor HP, dan password wajib diisi.');
      return;
    }
    setIsSubmitting(true);
    try {
      await axios.post(`/admin/mitra/${mitraId}/drivers`, { name, phone, password, address });
      alert('Driver berhasil ditambahkan!');
      setName(''); setPhone(''); setPassword(''); setAddress('');
      setShowAdd(false);
      fetchDrivers();
      onRefresh();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menambahkan driver.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRemove = async (driverId: string, driverName: string) => {
    if (!window.confirm(`Hapus driver "${driverName}" dari mitra ini?`)) return;
    try {
      await axios.delete(`/admin/mitra/${mitraId}/drivers/${driverId}`);
      alert('Driver berhasil dihapus dari mitra.');
      fetchDrivers();
      onRefresh();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menghapus driver.');
    }
  };

  if (isLoading) {
    return <div style={{ fontWeight: 700, padding: '14px 0' }}>Memuat data driver...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4 gap-3">
        <div>
          <div style={{ fontWeight: 800 }}>{drivers.length} Driver</div>
          <div className="soft-label">Driver yang terdaftar di mitra ini</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(!showAdd)}>
          <Plus size={16} />
          {showAdd ? 'Batal' : 'Tambah Driver'}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="soft-info-box mb-4">
          <h4 className="mb-3" style={{ fontSize: '0.95rem' }}>Daftarkan Driver Baru</h4>
          <div className="flex gap-3" style={{ flexWrap: 'wrap' }}>
            <div className="input-group flex-1" style={{ minWidth: 180 }}>
              <label>Nama Lengkap</label>
              <input className="input-field" value={name} onChange={e => setName(e.target.value)} placeholder="Nama driver" required />
            </div>
            <div className="input-group flex-1" style={{ minWidth: 160 }}>
              <label>Nomor HP</label>
              <input className="input-field" value={phone} onChange={e => setPhone(e.target.value)} placeholder="08xxx" required />
            </div>
            <div className="input-group flex-1" style={{ minWidth: 140 }}>
              <label>Password</label>
              <input className="input-field" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 6 karakter" required />
            </div>
            <div className="input-group flex-1" style={{ minWidth: 180 }}>
              <label>Alamat (opsional)</label>
              <input className="input-field" value={address} onChange={e => setAddress(e.target.value)} placeholder="Alamat" />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Menyimpan...' : 'Simpan Driver'}
          </button>
        </form>
      )}

      {drivers.length === 0 ? (
        <div className="text-center py-6 soft-label">
          <Truck size={28} className="mx-auto mb-2" style={{ color: 'var(--text-muted)' }} />
          <p style={{ margin: 0 }}>Belum ada driver terdaftar di mitra ini.</p>
        </div>
      ) : (
        <div className="soft-list">
          {drivers.map(driver => (
            <div key={driver.id} className="soft-info-box flex justify-between items-center gap-3">
              <div className="flex items-center gap-3">
                <span className="soft-icon soft-icon-muted" style={{ width: 38, height: 38, flexBasis: 38 }}>
                  <Truck size={16} />
                </span>
                <div>
                  <div style={{ fontWeight: 800 }}>{driver.name}</div>
                  <div className="soft-label flex items-center gap-2">
                    <Phone size={12} /> {driver.phone}
                  </div>
                  {driver.address && <div className="soft-label">{driver.address}</div>}
                </div>
              </div>
              <button
                className="btn btn-secondary"
                style={{ color: 'var(--danger)', minWidth: 40 }}
                onClick={() => handleRemove(driver.id, driver.name)}
                title="Hapus driver dari mitra"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const MechanicTab = ({ mitraId, onRefresh }: { mitraId: string; onRefresh: () => void }) => {
  const [mechanics, setMechanics] = useState<MechanicData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchMechanics = useCallback(async () => {
    try {
      const res = await axios.get(`/admin/mitra/${mitraId}/mechanics`);
      setMechanics(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [mitraId]);

  useEffect(() => {
    fetchMechanics();
  }, [fetchMechanics]);

  const resetForm = () => {
    setName(''); setPhone(''); setPassword(''); setAddress('');
    setEditingId(null);
  };

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !password) {
      alert('Nama, nomor HP, dan password wajib diisi.');
      return;
    }
    setIsSubmitting(true);
    try {
      await axios.post(`/admin/mitra/${mitraId}/mechanics`, { name, phone, password, address });
      alert('Mekanik berhasil ditambahkan!');
      resetForm();
      setShowAdd(false);
      fetchMechanics();
      onRefresh();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menambahkan mekanik.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    setIsSubmitting(true);
    try {
      await axios.put(`/admin/mitra/${mitraId}/mechanics/${editingId}`, { name, phone, address });
      alert('Data mekanik berhasil diupdate!');
      resetForm();
      setShowAdd(false);
      fetchMechanics();
      onRefresh();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal mengupdate mekanik.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEdit = (mechanic: MechanicData) => {
    setEditingId(mechanic.id);
    setName(mechanic.name);
    setPhone(mechanic.phone);
    setPassword('');
    setAddress(mechanic.address || '');
    setShowAdd(true);
  };

  if (isLoading) {
    return <div style={{ fontWeight: 700, padding: '14px 0' }}>Memuat data mekanik...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4 gap-3">
        <div>
          <div style={{ fontWeight: 800 }}>{mechanics.length} Mekanik</div>
          <div className="soft-label">Mekanik yang terdaftar di mitra ini</div>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            if (showAdd && editingId) {
              resetForm();
              setShowAdd(false);
            } else {
              resetForm();
              setShowAdd(!showAdd);
            }
          }}
        >
          <Plus size={16} />
          {showAdd ? 'Batal' : 'Tambah Mekanik'}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={editingId ? handleEdit : handleAdd} className="soft-info-box mb-4">
          <h4 className="mb-3" style={{ fontSize: '0.95rem' }}>
            {editingId ? 'Edit Data Mekanik' : 'Daftarkan Mekanik Baru'}
          </h4>
          <div className="flex gap-3" style={{ flexWrap: 'wrap' }}>
            <div className="input-group flex-1" style={{ minWidth: 180 }}>
              <label>Nama Lengkap</label>
              <input className="input-field" value={name} onChange={e => setName(e.target.value)} placeholder="Nama mekanik" required />
            </div>
            <div className="input-group flex-1" style={{ minWidth: 160 }}>
              <label>Nomor HP</label>
              <input className="input-field" value={phone} onChange={e => setPhone(e.target.value)} placeholder="08xxx" required />
            </div>
            {!editingId && (
              <div className="input-group flex-1" style={{ minWidth: 140 }}>
                <label>Password</label>
                <input className="input-field" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min. 6 karakter" required />
              </div>
            )}
            <div className="input-group flex-1" style={{ minWidth: 180 }}>
              <label>Alamat (opsional)</label>
              <input className="input-field" value={address} onChange={e => setAddress(e.target.value)} placeholder="Alamat" />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Menyimpan...' : editingId ? 'Update Mekanik' : 'Simpan Mekanik'}
          </button>
        </form>
      )}

      {mechanics.length === 0 ? (
        <div className="text-center py-6 soft-label">
          <Wrench size={28} className="mx-auto mb-2" style={{ color: 'var(--text-muted)' }} />
          <p style={{ margin: 0 }}>Belum ada mekanik terdaftar di mitra ini.</p>
        </div>
      ) : (
        <div className="soft-list">
          {mechanics.map(mechanic => (
            <div key={mechanic.id} className="soft-info-box flex justify-between items-center gap-3">
              <div className="flex items-center gap-3">
                <span className="soft-icon soft-icon-muted" style={{ width: 38, height: 38, flexBasis: 38 }}>
                  <Wrench size={16} />
                </span>
                <div>
                  <div style={{ fontWeight: 800 }}>{mechanic.name}</div>
                  <div className="soft-label flex items-center gap-2">
                    <Phone size={12} /> {mechanic.phone}
                  </div>
                  {mechanic.address && <div className="soft-label">{mechanic.address}</div>}
                </div>
              </div>
              <button
                className="btn btn-secondary"
                style={{ minWidth: 40 }}
                onClick={() => startEdit(mechanic)}
                title="Edit data mekanik"
              >
                <Edit2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─────────── Main Component ───────────

const MitraManagement = () => {
  const [mitras, setMitras] = useState<MitraData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | 'drivers' | 'mechanics'>('info');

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

  const toggleExpand = (mitraId: string) => {
    if (expandedId === mitraId) {
      setExpandedId(null);
      setActiveTab('info');
    } else {
      setExpandedId(mitraId);
      setActiveTab('info');
    }
  };

  const filteredMitra = mitras.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.user?.name.toLowerCase().includes(search.toLowerCase()) ||
    m.address?.toLowerCase().includes(search.toLowerCase())
  );

  const activeCount = mitras.filter(m => m.status === 'ACTIVE').length;
  const inactiveCount = mitras.filter(m => m.status === 'INACTIVE').length;

  return (
    <div className="dashboard-page">
      {/* Hero */}
      <section className="dashboard-hero">
        <div>
          <div className="dashboard-eyebrow">Manajemen Mitra</div>
          <h1 className="dashboard-title">Kelola Mitra Bengkel</h1>
          <p className="dashboard-subtitle">
            Verifikasi pendaftar baru, kelola status, driver, dan mekanik setiap bengkel mitra.
          </p>
        </div>
        <div className="relative" style={{ width: 'min(100%, 340px)' }}>
          <Search size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="input-field"
            placeholder="Cari bengkel atau pemilik..."
            style={{ paddingLeft: 40 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </section>

      {/* Summary */}
      <section className="dashboard-grid">
        <div className="soft-stat-card">
          <div className="soft-icon" style={{ background: '#16a34a' }}>
            <Store size={20} />
          </div>
          <div>
            <div className="soft-label">Mitra Aktif</div>
            <div className="soft-value" style={{ color: '#16a34a' }}>{activeCount}</div>
          </div>
        </div>
        <div className="soft-stat-card">
          <div className="soft-icon" style={{ background: '#dc2626' }}>
            <X size={20} />
          </div>
          <div>
            <div className="soft-label">Mitra Non-Aktif</div>
            <div className="soft-value" style={{ color: '#dc2626' }}>{inactiveCount}</div>
          </div>
        </div>
        <div className="soft-stat-card">
          <div className="soft-icon" style={{ background: '#f97316' }}>
            <Truck size={20} />
          </div>
          <div>
            <div className="soft-label">Total Driver (seluruh mitra)</div>
            <div className="soft-value" style={{ color: '#f97316' }}>-</div>
          </div>
        </div>
        <div className="soft-stat-card">
          <div className="soft-icon" style={{ background: '#8b5cf6' }}>
            <Wrench size={20} />
          </div>
          <div>
            <div className="soft-label">Total Mekanik (seluruh mitra)</div>
            <div className="soft-value" style={{ color: '#8b5cf6' }}>-</div>
          </div>
        </div>
      </section>

      {/* Mitra List */}
      {isLoading ? (
        <section className="soft-card soft-card-pad text-center" style={{ fontWeight: 800 }}>
          Memuat data mitra...
        </section>
      ) : filteredMitra.length === 0 ? (
        <section className="soft-card soft-card-pad text-center">
          <Store size={38} color="var(--text-muted)" className="mx-auto mb-3" />
          <p style={{ margin: 0, fontWeight: 700 }}>Tidak ada mitra yang sesuai.</p>
        </section>
      ) : (
        <section className="soft-list">
          {filteredMitra.map(mitra => {
            const isExpanded = expandedId === mitra.id;
            return (
              <div key={mitra.id} className="soft-card soft-card-pad">
                {/* Mitra Header */}
                <div className="flex justify-between items-start gap-4">
                  <div className="flex items-start gap-3 flex-1" style={{ minWidth: 0, cursor: 'pointer' }} onClick={() => toggleExpand(mitra.id)}>
                    <span className="soft-icon" style={{ background: mitra.status === 'ACTIVE' ? '#16a34a' : '#dc2626' }}>
                      <Store size={20} />
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div className="flex items-center gap-2 mb-1" style={{ flexWrap: 'wrap' }}>
                        <h2 className="soft-section-title" style={{ margin: 0 }}>{mitra.name}</h2>
                        <span className={`badge ${mitra.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                          {mitra.status === 'ACTIVE' ? 'Aktif' : 'Non-Aktif'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 soft-label" style={{ flexWrap: 'wrap' }}>
                        <span className="flex items-center gap-1"><User size={13} /> {mitra.user?.name || '-'}</span>
                        <span className="flex items-center gap-1"><Phone size={13} /> {mitra.user?.phone || '-'}</span>
                        <span className="flex items-center gap-1"><MapPin size={13} /> {mitra.address || '-'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2" style={{ flexShrink: 0 }}>
                    {mitra.status === 'INACTIVE' ? (
                      <button
                        className="btn btn-primary"
                        style={{ background: '#16a34a', borderColor: '#16a34a' }}
                        onClick={() => handleUpdateStatus(mitra.id, 'ACTIVE')}
                      >
                        <Check size={18} /> Approve
                      </button>
                    ) : (
                      <button
                        className="btn btn-secondary"
                        onClick={() => handleUpdateStatus(mitra.id, 'INACTIVE')}
                      >
                        Deactivate
                      </button>
                    )}
                    <button
                      className="btn btn-secondary"
                      onClick={() => toggleExpand(mitra.id)}
                      title={isExpanded ? 'Tutup detail' : 'Buka detail'}
                    >
                      {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                  </div>
                </div>

                {mitra.imageUrl && (
                  <div className="mt-3 rounded overflow-hidden" style={{ height: 120 }}>
                    <img
                      src={axios.defaults.baseURL?.replace('/api/v1', '') + mitra.imageUrl}
                      alt={mitra.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                )}

                {/* Expanded Detail with Tabs */}
                {isExpanded && (
                  <div style={{ marginTop: 20, borderTop: '1px solid var(--border-color)', paddingTop: 18 }}>
                    {/* Tabs */}
                    <div className="flex gap-1 mb-4" style={{ flexWrap: 'wrap' }}>
                      {(['info', 'drivers', 'mechanics'] as const).map(tab => (
                        <button
                          key={tab}
                          className={`btn ${activeTab === tab ? 'btn-primary' : 'btn-secondary'}`}
                          onClick={() => setActiveTab(tab)}
                        >
                          {tab === 'info' && <Store size={15} />}
                          {tab === 'drivers' && <Truck size={15} />}
                          {tab === 'mechanics' && <Wrench size={15} />}
                          {tab === 'info' ? 'Info Mitra' : tab === 'drivers' ? 'Driver' : 'Mekanik'}
                        </button>
                      ))}
                    </div>

                    {/* Tab Content */}
                    {activeTab === 'info' && (
                      <div className="soft-list">
                        <div className="soft-info-box">
                          <div className="soft-label mb-1">Nama Bengkel</div>
                          <div style={{ fontWeight: 800 }}>{mitra.name}</div>
                        </div>
                        <div className="soft-info-box">
                          <div className="soft-label mb-1">Pemilik</div>
                          <div style={{ fontWeight: 800 }}>{mitra.user?.name || '-'}</div>
                        </div>
                        <div className="soft-info-box">
                          <div className="soft-label mb-1">Kontak</div>
                          <div style={{ fontWeight: 800 }}>{mitra.user?.phone || '-'}</div>
                        </div>
                        <div className="soft-info-box">
                          <div className="soft-label mb-1">Alamat</div>
                          <div>{mitra.address || '-'}</div>
                        </div>
                        <div className="soft-info-box">
                          <div className="soft-label mb-1">Status</div>
                          <div>
                            <span className={`badge ${mitra.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                              {mitra.status === 'ACTIVE' ? 'Aktif' : 'Non-Aktif'}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTab === 'drivers' && (
                      <DriverTab mitraId={mitra.id} onRefresh={fetchMitra} />
                    )}

                    {activeTab === 'mechanics' && (
                      <MechanicTab mitraId={mitra.id} onRefresh={fetchMitra} />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};

export default MitraManagement;
