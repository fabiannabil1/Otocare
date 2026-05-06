import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, User, Phone, MapPin, Wrench, CheckCircle, Plus, Truck, Navigation, AlertCircle, X } from 'lucide-react';

const JobDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState<any>(null);
  const [catalog, setCatalog] = useState<any[]>([]);
  const [mechanics, setMechanics] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  // States for Modals/Actions
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [isAssigningMechanic, setIsAssigningMechanic] = useState(false);
  
  const [diagnosis, setDiagnosis] = useState('');
  const [inspectionNotes, setInspectionNotes] = useState('');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectedMechanicId, setSelectedMechanicId] = useState('');

  const fetchData = async () => {
    try {
      const [jobRes, mechanicRes] = await Promise.all([
        axios.get(`/mitra/jobs/${id}`),
        axios.get('/mitra/mechanics')
      ]);
      
      const jobData = jobRes.data.data;
      setJob(jobData);
      setDiagnosis(jobData.diagnosis || '');
      setInspectionNotes(jobData.inspectionNotes || '');
      setMechanics(mechanicRes.data.data);

      // Fetch catalog for adding items
      const catalogRes = await axios.get('/user/services', { params: { mitraId: jobData.mitraId } });
      setCatalog(catalogRes.data.data);
      
    } catch (err) {
      console.error(err);
      setError('Gagal memuat detail pesanan.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleInputDiagnosis = async () => {
    try {
      await axios.patch(`/mitra/jobs/${id}/diagnose`, { diagnosis, inspectionNotes });
      setIsDiagnosing(false);
      fetchData();
      alert('Diagnosis berhasil disimpan.');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal simpan diagnosis');
    }
  };

  const handleUpdateStatus = async (status: string) => {
    try {
      await axios.patch(`/mitra/jobs/${id}/status`, { status });
      fetchData();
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
      fetchData();
      alert('Berhasil mengajukan tambahan item. Menunggu persetujuan customer.');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menambah item');
    }
  };

  const handleAssignMechanic = async () => {
    if (!selectedMechanicId) return;
    try {
      await axios.post(`/mitra/jobs/${id}/assign`, { mechanicId: selectedMechanicId });
      setIsAssigningMechanic(false);
      fetchData();
      alert('Mekanik berhasil ditugaskan!');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal menugaskan mekanik');
    }
  };

  if (isLoading) return <div className="p-10 text-center font-bold">MEMUAT DETAIL JOBCARD...</div>;
  if (!job) return <div className="p-10 text-center font-bold text-danger">PESANAN TIDAK DITEMUKAN</div>;

  return (
    <div className="animate-fade-in">
      <button 
        onClick={() => navigate('/mitra')}
        className="btn mb-6" 
        style={{ background: 'transparent', padding: '0', color: '#888', fontWeight: 800, fontSize: '0.75rem' }}
      >
        <ArrowLeft size={16} className="mr-2" /> KEMBALI KE ANTREAN
      </button>

      <div className="flex justify-between items-start mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
             <span className="badge" style={{ background: '#000', color: '#fff', padding: '4px 12px' }}>ORDER {job.ticketId}</span>
             <span className={`badge badge-${job.status === 'WAITING_APPROVAL' ? 'danger' : 'progress'}`} style={{ textTransform: 'uppercase' }}>
                {job.status.replace('_', ' ')}
             </span>
          </div>
          <h1 style={{ border: 'none', margin: 0, padding: 0 }}>DETAIL JOBCARD</h1>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '32px' }}>
        
        {/* LEFT COLUMN */}
        <div className="flex flex-col gap-6">
          
          {/* Section: Assignment & Staff */}
          <div className="card" style={{ border: '2px solid #000' }}>
            <h3 style={{ fontSize: '0.9rem', marginBottom: '20px', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>PETUGAS LAPANGAN</h3>
            {job.driver ? (
              <div className="flex items-center gap-4">
                <div style={{ background: 'var(--brand-primary)', color: '#000', padding: '12px' }}>
                  <User size={24} />
                </div>
                <div>
                  <div style={{ fontWeight: 900, fontSize: '1rem' }}>{job.driver.name.toUpperCase()}</div>
                  <div style={{ fontSize: '0.8rem', color: '#666', fontWeight: 700 }}>{job.driver.phone}</div>
                </div>
                {(job.status === 'DRIVER_ASSIGNED' || job.status === 'PENDING') && (
                  <button 
                    className="btn btn-secondary ml-auto" 
                    style={{ fontSize: '0.65rem', padding: '6px 12px' }}
                    onClick={() => setIsAssigningMechanic(true)}
                  >
                    GANTI MEKANIK
                  </button>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', background: '#f9f9f9', border: '1px dashed #ccc' }}>
                <AlertCircle size={32} color="#ccc" className="mx-auto mb-2" />
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#999', marginBottom: '16px' }}>BELUM ADA MEKANIK DITUGASKAN</p>
                <button className="btn btn-primary" onClick={() => setIsAssigningMechanic(true)}>
                   TUGASKAN MEKANIK SEKARANG
                </button>
              </div>
            )}
          </div>

          {/* Section: Diagnosis */}
          <div className="card" style={{ border: '2px solid #000' }}>
            <div className="flex justify-between items-center mb-4">
              <h3 style={{ fontSize: '0.9rem' }}>HASIL PENGECEKAN & DIAGNOSA</h3>
              <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.7rem' }} onClick={() => setIsDiagnosing(!isDiagnosing)}>
                {job.diagnosis ? 'UPDATE DIAGNOSA' : 'INPUT DIAGNOSA'}
              </button>
            </div>

            {isDiagnosing ? (
              <div className="p-6 rounded mb-4" style={{ background: '#f4f4f4', border: '2px solid #000' }}>
                <div className="input-group">
                  <label>HASIL DIAGNOSA / KERUSAKAN</label>
                  <textarea 
                    className="input-field" 
                    placeholder="Contoh: Kampas rem aus, Oli mesin kotor..."
                    rows={2}
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    style={{ fontWeight: 600 }}
                  />
                </div>
                <div className="input-group">
                  <label>CATATAN INSPEKSI FISIK (OPSIONAL)</label>
                  <textarea 
                    className="input-field" 
                    placeholder="Bodi lecet sebelah kanan, lampu depan mati..."
                    rows={2}
                    value={inspectionNotes}
                    onChange={(e) => setInspectionNotes(e.target.value)}
                    style={{ fontWeight: 600 }}
                  />
                </div>
                <div className="flex gap-2">
                  <button className="btn btn-primary" onClick={handleInputDiagnosis}>SIMPAN DIAGNOSA</button>
                  <button className="btn btn-secondary" onClick={() => setIsDiagnosing(false)}>BATAL</button>
                </div>
              </div>
            ) : job.diagnosis ? (
              <div className="p-6" style={{ background: 'var(--brand-glow)', border: '2px solid var(--brand-primary)' }}>
                <div style={{ fontWeight: 900, color: 'var(--brand-primary)', fontSize: '0.7rem', textTransform: 'uppercase', marginBottom: '8px' }}>Diagnosa Mekanik:</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '12px', lineHeight: '1.2' }}>{job.diagnosis.toUpperCase()}</div>
                {job.inspectionNotes && (
                  <div style={{ fontSize: '0.8rem', color: '#444', fontWeight: 600, borderTop: '1px solid rgba(0,0,0,0.1)', paddingTop: '8px' }}>
                    NOTE: {job.inspectionNotes}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-10 text-center" style={{ background: '#f9f9f9', border: '1px dashed #ccc' }}>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#aaa' }}>BELUM ADA INPUT DIAGNOSA DARI MEKANIK</p>
              </div>
            )}
          </div>

          {/* Section: Items */}
          <div className="card" style={{ border: '2px solid #000' }}>
            <div className="flex justify-between items-center mb-6">
              <h3 style={{ fontSize: '0.9rem' }}>DAFTAR PENGERJAAN & SUKU CADANG</h3>
              {job.status === 'IN_PROGRESS' && (
                <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.7rem' }} onClick={() => setIsAddingItem(true)}>
                  <Plus size={14} /> TAMBAH ITEM
                </button>
              )}
            </div>

            <div className="flex flex-col gap-3">
              {job.items?.map((orderItem: any) => (
                <div key={orderItem.id} className="flex justify-between items-center p-4" style={{ background: '#f9f9f9', borderLeft: `6px solid ${orderItem.isApproved ? 'var(--success)' : 'var(--danger)'}` }}>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                       <span style={{ fontWeight: 900, fontSize: '0.9rem' }}>{orderItem.item.name.toUpperCase()}</span>
                       <span style={{ fontSize: '0.6rem', fontWeight: 800, padding: '2px 6px', background: '#eee' }}>{orderItem.item.type}</span>
                    </div>
                    <div style={{ fontSize: '0.65rem', fontWeight: 800, color: orderItem.isApproved ? 'var(--success)' : 'var(--danger)' }}>
                      {orderItem.isApproved ? 'DISETUJUI CUSTOMER' : 'MENUNGGU APPROVAL (PENDING)'}
                    </div>
                  </div>
                  <div style={{ fontWeight: 900, fontSize: '1rem' }}>Rp {orderItem.priceSnapshot.toLocaleString('id-ID')}</div>
                </div>
              ))}
            </div>
            
            <div className="mt-8 pt-6 flex justify-between items-center" style={{ borderTop: '3px solid #000' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 900, color: '#888' }}>ESTIMASI TOTAL BIAYA:</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#000' }}>
                Rp {job.totalPrice.toLocaleString('id-ID')}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ACTIONS & STATUS */}
        <div className="flex flex-col gap-6">
          <div className="card" style={{ border: '3px solid #000', position: 'sticky', top: '24px' }}>
            <h3 style={{ fontSize: '0.9rem', marginBottom: '20px' }}>AKSI OPERASIONAL</h3>
            
            <div className="flex flex-col gap-4">
              {/* Type Info */}
              <div style={{ background: '#000', color: '#fff', padding: '16px' }}>
                <div style={{ fontSize: '0.6rem', fontWeight: 800, opacity: 0.7 }}>METODE LAYANAN</div>
                <div className="flex items-center gap-2 mt-1">
                  {job.serviceType === 'PICKUP_DELIVERY' ? <Truck size={20} /> : <Navigation size={20} />}
                  <div style={{ fontWeight: 900, fontSize: '0.9rem' }}>{job.serviceType === 'PICKUP_DELIVERY' ? 'ANTAR JEMPUT' : 'SERVIS PANGGILAN'}</div>
                </div>
              </div>

              {/* Status Buttons */}
              {(job.status === 'DRIVER_ASSIGNED' || job.status === 'AT_MITRA') && (
                <button 
                  className="btn btn-primary btn-full"
                  onClick={() => handleUpdateStatus('IN_PROGRESS')}
                  style={{ padding: '16px' }}
                >
                  <Wrench size={18} className="mr-2" /> MULAI PENGERJAAN
                </button>
              )}
              
              {job.status === 'IN_PROGRESS' && (
                <button 
                  className="btn btn-full"
                  style={{ background: 'var(--success)', color: 'white', padding: '16px' }}
                  onClick={() => handleUpdateStatus('COMPLETED')}
                >
                  <CheckCircle size={18} className="mr-2" /> SELESAIKAN SERVIS
                </button>
              )}
              
              {job.status === 'WAITING_APPROVAL' && (
                <div className="p-4 text-center rounded" style={{ background: '#fff5f5', border: '1px solid var(--danger)', color: 'var(--danger)', fontSize: '0.8rem', fontWeight: 800 }}>
                  PENDING APPROVAL CUSTOMER
                </div>
              )}

              {job.status === 'COMPLETED' && (
                <div className="p-4 text-center rounded" style={{ background: 'var(--brand-glow)', color: 'var(--success)', fontWeight: 900, border: '2px solid var(--success)' }}>
                  SERVIS SELESAI
                </div>
              )}

              {/* Customer Contact */}
              <div style={{ borderTop: '2px solid #eee', paddingTop: '20px' }}>
                 <div style={{ fontSize: '0.65rem', fontWeight: 800, color: '#888', marginBottom: '8px' }}>CUSTOMER CONTACT</div>
                 <div style={{ fontWeight: 900 }}>{job.customer?.name.toUpperCase()}</div>
                 <a 
                   href={`https://wa.me/${job.customer?.phone}`} 
                   target="_blank" rel="noreferrer" 
                   className="btn btn-secondary btn-full mt-3"
                   style={{ padding: '10px', fontSize: '0.7rem' }}
                 >
                   HUBUNGI VIA WHATSAPP
                 </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL: Assign Mechanic */}
      {isAssigningMechanic && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1100, padding: '20px'
        }}>
          <div className="card animate-scale-in" style={{ maxWidth: '500px', width: '100%', position: 'relative', border: '3px solid #000' }}>
            <button 
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => setIsAssigningMechanic(false)}
            >
              <X size={28} />
            </button>
            <h2 style={{ fontSize: '1.25rem', borderBottom: '3px solid #000', paddingBottom: '10px', marginBottom: '24px' }}>TUGASKAN MEKANIK</h2>
            
            <div className="flex flex-col gap-4">
               {mechanics.length === 0 ? (
                 <div className="text-center py-6">
                    <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#888' }}>BELUM ADA DATA MEKANIK.</p>
                    <button className="btn btn-secondary mt-2" onClick={() => navigate('/mitra/mechanics')}>KELOLA TIM MEKANIK</button>
                 </div>
               ) : (
                 <>
                   <div className="input-group">
                      <label>PILIH MEKANIK / DRIVER</label>
                      <select 
                        className="input-field" 
                        value={selectedMechanicId} 
                        onChange={(e) => setSelectedMechanicId(e.target.value)}
                        style={{ fontWeight: 700, height: '48px' }}
                      >
                        <option value="">-- PILIH MEKANIK --</option>
                        {mechanics.map(m => (
                          <option key={m.id} value={m.id}>{m.name.toUpperCase()} ({m.phone})</option>
                        ))}
                      </select>
                   </div>
                   <button className="btn btn-primary btn-full" onClick={handleAssignMechanic} disabled={!selectedMechanicId} style={{ padding: '16px' }}>
                      KONFIRMASI PENUGASAN
                   </button>
                 </>
               )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Add Extra Items */}
      {isAddingItem && (
        <div style={{ 
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, 
          background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1100, padding: '20px'
        }}>
          <div className="card animate-scale-in" style={{ maxWidth: '600px', width: '100%', position: 'relative', border: '3px solid #000' }}>
            <button 
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer' }}
              onClick={() => setIsAddingItem(false)}
            >
              <X size={28} />
            </button>
            <h2 style={{ fontSize: '1.25rem', borderBottom: '3px solid #000', paddingBottom: '10px', marginBottom: '24px' }}>TAMBAH JASA / SPAREPART</h2>
            
            <div style={{ maxHeight: '400px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
              {catalog.map(cat => (
                <label key={cat.id} className="flex items-center gap-3 p-4 border hover-bg cursor-pointer" style={{ border: '2px solid #eee' }}>
                  <input 
                    type="checkbox" 
                    checked={selectedItems.includes(cat.id)}
                    onChange={(e) => {
                      if (e.target.checked) setSelectedItems([...selectedItems, cat.id]);
                      else setSelectedItems(selectedItems.filter(id => id !== cat.id));
                    }}
                  />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 900, fontSize: '0.9rem' }}>{cat.name.toUpperCase()}</div>
                    <div style={{ fontSize: '0.65rem', color: '#888', fontWeight: 800 }}>{cat.type} • {cat.mitraId ? 'BENGKEL' : 'GLOBAL'}</div>
                  </div>
                  <div style={{ fontWeight: 900 }}>Rp {cat.price.toLocaleString('id-ID')}</div>
                </label>
              ))}
            </div>

            <button className="btn btn-primary btn-full" onClick={handleAddExtraItems} disabled={selectedItems.length === 0} style={{ padding: '16px' }}>
              AJUKAN TAMBAHAN KE CUSTOMER
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetail;
