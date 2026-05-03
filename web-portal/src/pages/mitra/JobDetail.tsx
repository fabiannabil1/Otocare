import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, User, Phone, MapPin, Wrench, CheckCircle, Plus } from 'lucide-react';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [diagnosis, setDiagnosis] = useState('');
  const [inspectionNotes, setInspectionNotes] = useState('');
  const [isDiagnosing, setIsDiagnosing] = useState(false);

  const fetchJobDetail = async () => {
    try {
      const [jobRes, catalogRes] = await Promise.all([
        axios.get(`/mitra/jobs/${id}`),
        axios.get(`/user/services?mitraId=${job?.mitraId || ''}`) // Ambil katalog gabungan
      ]);
      setJob(jobRes.data.data);
      setDiagnosis(jobRes.data.data.diagnosis || '');
      setInspectionNotes(jobRes.data.data.inspectionNotes || '');
      setCatalog(catalogRes.data.data);
    } catch (err) {
      console.error(err);
      setError('Gagal memuat detail pesanan.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobDetail();
  }, [id]);

  const handleInputDiagnosis = async () => {
    try {
      await axios.patch(`/mitra/jobs/${id}/diagnose`, { diagnosis, inspectionNotes });
      setIsDiagnosing(false);
      fetchJobDetail();
      alert('Diagnosis berhasil disimpan.');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal simpan diagnosis');
    }
  };

  const handleUpdateStatus = async (status: string) => {
    try {
      await axios.patch(`/mitra/jobs/${id}/status`, { status });
      fetchJobDetail(); // Refresh data
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal update status');
    }
  };

  const handleAddExtraItems = async () => {
    if (selectedItems.length === 0) return;
    try {
      await axios.post(`/mitra/jobs/${id}/add-items`, { itemIds: selectedItems });
      setIsAddingItem(false);
      setSelectedItems([]);
      fetchJobDetail(); // Refresh
      alert('Berhasil mengajukan tambahan item. Menunggu persetujuan customer.');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menambah item');
    }
  };

  if (isLoading) return <div className="p-4">Memuat detail...</div>;
  if (!job) return <div className="p-4">Pesanan tidak ditemukan.</div>;

  return (
    <div className="animate-fade-in">
      <button 
        onClick={() => navigate('/mitra')}
        className="btn mb-4" 
        style={{ background: 'transparent', padding: '0', color: 'var(--text-secondary)' }}
      >
        <ArrowLeft size={20} className="mr-2" /> Kembali ke Antrean
      </button>

      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
             <span className="badge badge-outline">ORDER {job.ticketId}</span>
             <span className={`badge badge-${job.status === 'WAITING_APPROVAL' ? 'danger' : 'progress'}`}>
                {job.status.replace('_', ' ')}
             </span>
          </div>
          <h2>Detail Jobcard</h2>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px' }}>
        {/* Kolom Kiri: Detail Customer & Keluhan */}
        <div>
          <div className="glass-panel mb-4">
            <div className="flex justify-between items-center mb-4">
              <h3>Hasil Pengecekan & Hipotesa</h3>
              {(job.status === 'IN_PROGRESS' || job.status === 'AT_MITRA' || job.status === 'DRIVER_ASSIGNED') && (
                <button className="btn btn-secondary" onClick={() => setIsDiagnosing(!isDiagnosing)}>
                  {job.diagnosis ? 'Update Diagnosis' : 'Mulai Diagnosa'}
                </button>
              )}
            </div>

            {isDiagnosing ? (
              <div className="p-4 rounded mb-4" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--brand-primary)' }}>
                <div className="input-group">
                  <label>Hipotesa / Diagnosa Kerusakan</label>
                  <textarea 
                    className="input-field" 
                    placeholder="Contoh: Kampas rem aus, Oli mesin kotor..."
                    rows={2}
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <label>Catatan Tambahan (Opsi)</label>
                  <textarea 
                    className="input-field" 
                    placeholder="Catatan inspeksi fisik motor..."
                    rows={2}
                    value={inspectionNotes}
                    onChange={(e) => setInspectionNotes(e.target.value)}
                  />
                </div>
                <div className="flex gap-2">
                  <button className="btn btn-primary" onClick={handleInputDiagnosis}>Simpan Diagnosa</button>
                  <button className="btn btn-secondary" onClick={() => setIsDiagnosing(false)}>Batal</button>
                </div>
              </div>
            ) : job.diagnosis ? (
              <div className="p-4 rounded" style={{ background: 'var(--brand-glow)', border: '1px solid var(--brand-primary)' }}>
                <div style={{ fontWeight: 600, color: 'var(--brand-primary)' }}>Diagnosis Mekanik:</div>
                <div style={{ fontSize: '1.1rem', marginBottom: '8px' }}>{job.diagnosis}</div>
                {job.inspectionNotes && (
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    <strong>Notes:</strong> {job.inspectionNotes}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-6 text-center border-dashed rounded" style={{ border: '2px dashed var(--glass-border)', color: 'var(--text-muted)' }}>
                Belum ada diagnosa yang diinput.
              </div>
            )}
          </div>

          <div className="glass-panel mb-4">
            <h3 className="mb-3">Informasi Kendaraan & Keluhan</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Pemilik:</div>
                <div style={{ fontWeight: 600 }}>{job.customer?.name}</div>
                <a href={`https://wa.me/${job.customer?.phone}`} target="_blank" rel="noreferrer" style={{ color: 'var(--brand-primary)', fontSize: '0.875rem' }}>
                  {job.customer?.phone}
                </a>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Kendaraan:</div>
                <div style={{ fontWeight: 600 }}>{job.vehicle?.plateNumber} ({job.vehicle?.brand})</div>
              </div>
            </div>
            
            <div className="mt-4 pt-3" style={{ borderTop: '1px solid var(--glass-border)' }}>
              <div style={{ fontWeight: 600, marginBottom: '4px', color: 'var(--danger)' }}>Keluhan Customer:</div>
              <p style={{ fontStyle: 'italic' }}>"{job.complaint}"</p>
            </div>
          </div>

          <div className="glass-panel">
            <div className="flex justify-between items-center mb-3">
              <h3>Daftar Pengerjaan & Suku Cadang</h3>
              {job.status === 'IN_PROGRESS' && !isAddingItem && (
                <button className="btn btn-secondary" onClick={() => setIsAddingItem(true)} style={{ padding: '4px 12px', fontSize: '0.875rem' }}>
                  <Plus size={16} /> Tambah Item
                </button>
              )}
            </div>

            {/* Form Tambah Item */}
            {isAddingItem && (
              <div className="mb-4 p-3 rounded" style={{ background: 'var(--bg-tertiary)', border: '1px dashed var(--brand-primary)' }}>
                <h4 className="mb-2">Pilih Item (Global & Bengkel)</h4>
                <div style={{ maxHeight: '300px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                  {catalog.map(cat => (
                    <label key={cat.id} className="flex items-center gap-2 p-2 rounded hover-bg" style={{ cursor: 'pointer', border: '1px solid var(--glass-border)' }}>
                      <input 
                        type="checkbox" 
                        checked={selectedItems.includes(cat.id)}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedItems([...selectedItems, cat.id]);
                          else setSelectedItems(selectedItems.filter(id => id !== cat.id));
                        }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{cat.name}</div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                           {cat.type} • {cat.mitraId ? 'PRODUK BENGKEL' : 'GLOBAL (HET)'}
                        </div>
                      </div>
                      <span style={{ fontWeight: 600, color: 'var(--brand-primary)' }}>Rp {cat.price.toLocaleString('id-ID')}</span>
                    </label>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button className="btn btn-primary" onClick={handleAddExtraItems} disabled={selectedItems.length === 0}>Ajukan ke Customer</button>
                  <button className="btn btn-secondary" onClick={() => setIsAddingItem(false)}>Batal</button>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2">
              {job.items?.map((orderItem: any) => (
                <div key={orderItem.id} className="flex justify-between items-center p-3 rounded" style={{ background: 'var(--bg-secondary)', borderLeft: `4px solid ${orderItem.isApproved ? 'var(--success)' : 'var(--warning)'}` }}>
                  <div>
                    <div className="flex items-center gap-2">
                       <span style={{ fontWeight: 600 }}>{orderItem.item.name}</span>
                       <span style={{ fontSize: '0.7rem', padding: '1px 6px', borderRadius: '4px', background: 'var(--bg-tertiary)' }}>{orderItem.item.type}</span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: orderItem.isApproved ? 'var(--success)' : 'var(--warning)' }}>
                      {orderItem.isApproved ? 'Sudah Disetujui Customer' : 'Menunggu Approval (Pending)'}
                    </div>
                  </div>
                  <div style={{ fontWeight: 700 }}>Rp {orderItem.priceSnapshot.toLocaleString('id-ID')}</div>
                </div>
              ))}
            </div>
            
            <div className="mt-6 pt-4 flex justify-between items-center" style={{ borderTop: '2px solid var(--glass-border)' }}>
              <div style={{ color: 'var(--text-secondary)' }}>Estimasi Total Biaya:</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--brand-primary)' }}>
                Rp {(job.items?.reduce((sum: number, i: any) => sum + (i.priceSnapshot * i.quantity), 0) + job.deliveryFee).toLocaleString('id-ID')}
              </div>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textAlign: 'right' }}>Sudah termasuk biaya antar-jemput Rp {job.deliveryFee.toLocaleString('id-ID')}</p>
          </div>
        </div>

        {/* Kolom Kanan: Aksi Status */}
        <div>
          <div className="glass-panel" style={{ position: 'sticky', top: '24px' }}>
            <h3 className="mb-3">Aksi Pengerjaan</h3>
            
            <div className="flex flex-col gap-3">
              {(job.status === 'PENDING' || job.status === 'DRIVER_ASSIGNED' || job.status === 'AT_MITRA') && (
                <button 
                  className="btn btn-primary btn-full"
                  onClick={() => handleUpdateStatus('IN_PROGRESS')}
                >
                  <Wrench size={18} className="mr-2" /> Mulai Kerjakan
                </button>
              )}
              
              {job.status === 'IN_PROGRESS' && (
                <button 
                  className="btn btn-full"
                  style={{ background: 'var(--success)', color: 'white' }}
                  onClick={() => handleUpdateStatus('COMPLETED')}
                >
                  <CheckCircle size={18} className="mr-2" /> Pengerjaan Selesai
                </button>
              )}
              
              {job.status === 'WAITING_APPROVAL' && (
                <div className="p-4 text-center rounded bg-danger-light" style={{ color: 'var(--danger)', fontSize: '0.875rem' }}>
                  <div style={{ fontWeight: 700, marginBottom: '4px' }}>Status: Pending Approval</div>
                  Pengerjaan dihentikan sementara hingga customer menyetujui diagnosa & biaya tambahan.
                </div>
              )}

              {job.status === 'COMPLETED' && (
                <div className="p-4 text-center rounded" style={{ background: 'var(--bg-tertiary)', color: 'var(--success)', fontWeight: 600 }}>
                  <CheckCircle size={20} className="mb-2 mx-auto" />
                  Pengerjaan Berhasil Selesai. Menunggu Driver.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetail;
