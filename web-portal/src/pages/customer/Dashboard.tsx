import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { Vehicle3DViewer } from '../../components/Vehicle3DViewer';
import {
  Bell, Car, CheckCircle, Clock, Plus,
  Wrench, Bike, ChevronRight, Activity, Edit3, Check, X,
  ChevronLeft, FileText, Truck, AlertCircle
} from 'lucide-react';

interface Vehicle {
  id: string;
  plateNumber: string;
  brand: string;
  model: string | null;
  nickname: string | null;
}

interface Order {
  id: string;
  ticketId: string;
  vehicleId: string;
  status: string;
  complaint: string;
  createdAt: string;
  mitra?: { name: string } | null;
  vehicle?: { plateNumber: string; brand: string } | null;
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Menunggu Konfirmasi',
  DRIVER_ASSIGNED: 'Driver Ditugaskan',
  ARRIVED_AT_PICKUP: 'Driver Tiba',
  AT_MITRA: 'Di Perjalanan ke Bengkel',
  RECEIVED_BY_MITRA: 'Diterima Bengkel',
  WAITING_APPROVAL: 'Menunggu Persetujuan',
  IN_PROGRESS: 'Sedang Dikerjakan',
  COMPLETED: 'Servis Selesai',
  DELIVERING: 'Sedang Diantar Kembali',
  FINISHED: 'Selesai',
  CANCELLED: 'Dibatalkan',
};

const STATUS_STEP_ORDER = [
  'PENDING', 'DRIVER_ASSIGNED', 'ARRIVED_AT_PICKUP', 'AT_MITRA',
  'RECEIVED_BY_MITRA', 'IN_PROGRESS', 'COMPLETED', 'DELIVERING', 'FINISHED'
];

const isMotorcycle = (brand: string, model: string | null): boolean => {
  const text = `${brand} ${model || ''}`.toLowerCase();
  const bikeKeywords = [
    'vario', 'beat', 'nmax', 'pcx', 'yamaha', 'honda', 'suzuki', 'vespa', 'kawasaki',
    'mio', 'scoopy', 'aerox', 'r15', 'cbr', 'ninja', 'motor', 'bike', 'sepeda', 'vixion',
    'lexi', 'address', 'freego', 'klx', 'crf', 'gsx', 'satria', 'jupiter', 'supra', 'revo'
  ];
  return bikeKeywords.some(kw => text.includes(kw));
};

const CustomerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Selamat Pagi';
    if (hour < 15) return 'Selamat Siang';
    if (hour < 18) return 'Selamat Sore';
    return 'Selamat Malam';
  };
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Carousel & 3D Interactive State
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [vehicleRotationY, setVehicleRotationY] = useState(0);
  const [isVehicleRotating, setIsVehicleRotating] = useState(false);
  const vehicleRotationDragRef = useRef({
    isDragging: false,
    pointerId: -1,
    startX: 0,
    startRotationY: 0,
  });

  // Add Vehicle Form
  const [showAddForm, setShowAddForm] = useState(false);
  const [plateNumber, setPlateNumber] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('honda_vario_150_0');
  const [nickname, setNickname] = useState('');
  const [addError, setAddError] = useState('');

  // Rename Inline State
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState('');

  const fetchData = async () => {
    try {
      const [vehRes, ordRes] = await Promise.all([
        axios.get('/user/vehicles'),
        axios.get('/user/orders'),
      ]);
      setVehicles(vehRes.data.data);
      setOrders(ordRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError('');
    try {
      await axios.post('/user/vehicles', {
        plateNumber,
        brand,
        model,
        nickname: nickname.trim() || null
      });
      setShowAddForm(false);
      setPlateNumber('');
      setBrand('');
      setModel('honda_vario_150_0');
      setNickname('');
      
      const res = await axios.get('/user/vehicles');
      const updatedVehicles = res.data.data;
      setVehicles(updatedVehicles);
      setActiveIndex(updatedVehicles.length - 1); // Select the newly added vehicle
    } catch (err: any) {
      setAddError(err.response?.data?.error || 'Gagal menambahkan kendaraan');
    }
  };

  const handleRename = async (vehicleId: string) => {
    if (!newName.trim()) return;
    try {
      const res = await axios.patch(`/user/vehicles/${vehicleId}/nickname`, {
        nickname: newName.trim()
      });
      setVehicles(prev => prev.map(v => v.id === vehicleId ? { ...v, nickname: res.data.data.nickname } : v));
      setIsEditingName(false);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Gagal mengubah nama kendaraan');
    }
  };

  const getActiveOrder = (vehicleId: string): Order | undefined =>
    orders.find(o => o.vehicleId === vehicleId && !['FINISHED', 'CANCELLED'].includes(o.status));

  const getCompletedCount = (vehicleId: string): number =>
    orders.filter(o => o.vehicleId === vehicleId && o.status === 'FINISHED').length;

  const getProgressPercent = (status: string): number => {
    const idx = STATUS_STEP_ORDER.indexOf(status);
    if (idx === -1) return 0;
    return Math.round(((idx + 1) / STATUS_STEP_ORDER.length) * 100);
  };

  const handleVehiclePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    vehicleRotationDragRef.current = {
      isDragging: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startRotationY: vehicleRotationY,
    };
    setIsVehicleRotating(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleVehiclePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = vehicleRotationDragRef.current;
    if (!drag.isDragging || drag.pointerId !== e.pointerId) return;

    const deltaX = e.clientX - drag.startX;
    setVehicleRotationY(drag.startRotationY + deltaX * 0.45);
  };

  const handleVehiclePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = vehicleRotationDragRef.current;
    if (drag.pointerId !== e.pointerId) return;

    vehicleRotationDragRef.current.isDragging = false;
    vehicleRotationDragRef.current.pointerId = -1;
    setIsVehicleRotating(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleVehicleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    setVehicleRotationY(prev => prev + delta * 0.16);
  };

  const handlePrev = () => {
    if (vehicles.length <= 1) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveIndex(prev => (prev === 0 ? vehicles.length - 1 : prev - 1));
      setIsTransitioning(false);
    }, 200);
  };

  const handleNext = () => {
    if (vehicles.length <= 1) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveIndex(prev => (prev === vehicles.length - 1 ? 0 : prev + 1));
      setIsTransitioning(false);
    }, 200);
  };

  // Notification: driver arrived
  const arrivedJobs = orders.filter(o => o.status === 'ARRIVED_AT_PICKUP');
  
  const currentVehicle = vehicles[activeIndex];
  const activeOrder = currentVehicle ? getActiveOrder(currentVehicle.id) : undefined;
  const isActive = !!activeOrder;
  const progress = activeOrder ? getProgressPercent(activeOrder.status) : 0;
  const isBike = currentVehicle ? isMotorcycle(currentVehicle.brand, currentVehicle.model) : false;

  // Initialize edit name field
  useEffect(() => {
    if (currentVehicle) {
      setNewName(currentVehicle.nickname || '');
    }
  }, [activeIndex, currentVehicle]);

  useEffect(() => {
    setVehicleRotationY(0);
    setIsVehicleRotating(false);
    vehicleRotationDragRef.current.isDragging = false;
    vehicleRotationDragRef.current.pointerId = -1;
  }, [activeIndex]);

  if (isLoading) {
    return (
      <div className="dashboard-page">
        <div className="soft-card soft-card-pad text-center py-10" style={{ background: '#0e1524', border: '1px solid #1f2d47', borderRadius: '12px' }}>
          <Activity size={32} className="mx-auto mb-3" style={{ color: 'var(--brand-primary)', animation: 'pulse 1.5s infinite' }} />
          <p style={{ fontWeight: 700, color: '#fff' }}>Memuat kendaraan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* Styles Injection for Lobby Specific Cyberpunk/Sci-Fi UI */}
      <style>{`
        .lobby-container {
          position: relative;
          background: transparent;
          border: none;
          box-shadow: none;
          overflow: hidden;
          margin-bottom: 24px;
          padding: 16px 0;
        }

        .lobby-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          padding-bottom: 16px;
          margin-bottom: 24px;
          position: relative;
          z-index: 10;
        }

        .lobby-hud-title {
          font-family: monospace;
          font-weight: 800;
          color: #ff6b2c;
          text-shadow: 0 0 10px rgba(255, 107, 44, 0.4);
          letter-spacing: 2px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .lobby-grid-floor {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 180px;
          background: 
            linear-gradient(to top, #0a0e1a 100%, transparent),
            repeating-linear-gradient(0deg, rgba(255, 107, 44, 0.05) 0px, rgba(255, 107, 44, 0.05) 1px, transparent 1px, transparent 20px),
            repeating-linear-gradient(90deg, rgba(255, 107, 44, 0.05) 0px, rgba(255, 107, 44, 0.05) 1px, transparent 1px, transparent 20px);
          transform: perspective(300px) rotateX(65deg);
          transform-origin: bottom;
          opacity: 0.7;
          pointer-events: none;
          z-index: 1;
        }

        .lobby-stage {
          height: 380px;
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 2;
        }

        .lobby-pedestal-wrapper {
          position: absolute;
          bottom: 40px;
          width: 320px;
          height: 60px;
          perspective: 600px;
        }

        .lobby-pedestal {
          width: 100%;
          height: 100%;
          background: radial-gradient(ellipse at center, rgba(255, 107, 44, 0.4) 0%, rgba(255, 107, 44, 0.05) 60%, transparent 100%);
          border-radius: 50%;
          border: 2px solid rgba(255, 107, 44, 0.5);
          box-shadow: 
            0 0 30px rgba(255, 107, 44, 0.6),
            inset 0 0 20px rgba(255, 107, 44, 0.3);
          transform: rotateX(75deg);
          animation: pedestalPulse 3s infinite ease-in-out;
        }

        .lobby-pedestal-glow {
          position: absolute;
          top: 0;
          left: 10%;
          width: 80%;
          height: 100%;
          background: linear-gradient(to top, rgba(255, 107, 44, 0.15) 0%, transparent 100%);
          clip-path: polygon(15% 0%, 85% 0%, 100% 100%, 0% 100%);
          pointer-events: none;
          transform: translateY(-80px) rotateX(0deg);
          animation: glowFloat 3s infinite ease-in-out;
        }

        .lobby-vehicle-card-3d {
          position: absolute;
          width: 280px;
          height: 180px;
          bottom: 90px;
          transform-style: preserve-3d;
          transition: transform 0.1s ease-out, opacity 0.2s ease;
          display: flex;
          justify-content: center;
          align-items: center;
          cursor: pointer;
        }

        .lobby-vehicle-glow-back {
          position: absolute;
          width: 180px;
          height: 180px;
          background: radial-gradient(circle, rgba(255, 107, 44, 0.25) 0%, transparent 70%);
          filter: blur(20px);
          pointer-events: none;
          z-index: 1;
        }

        .lobby-vehicle-svg {
          width: 240px;
          height: 160px;
          z-index: 2;
          filter: drop-shadow(0 0 15px rgba(255, 107, 44, 0.7));
          transition: transform 0.2s ease;
        }

        .lobby-vehicle-svg path {
          stroke: #ff6b2c;
          stroke-width: 1.5;
          fill: none;
          stroke-dasharray: 600;
          stroke-dashoffset: 0;
          animation: blueprintDraw 2.5s ease-out;
        }

        .lobby-hud-panel {
          position: absolute;
          background: rgba(10, 15, 30, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.15);
          border-radius: 8px;
          padding: 14px;
          font-family: monospace;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(8px);
          z-index: 5;
          max-width: 240px;
        }

        .lobby-hud-left {
          left: 20px;
          top: 100px;
          border-left: 3px solid var(--brand-primary);
        }

        .lobby-hud-right {
          right: 20px;
          top: 100px;
          border-right: 3px solid #ff6b2c;
        }

        .lobby-hud-label {
          font-size: 0.68rem;
          color: #7b8494;
          text-transform: uppercase;
          margin-bottom: 2px;
        }

        .lobby-hud-value {
          font-size: 0.9rem;
          font-weight: bold;
          color: #fff;
          margin-bottom: 8px;
        }

        .lobby-arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 44px;
          height: 44px;
          background: rgba(255, 107, 44, 0.15);
          border: 1px solid rgba(255, 107, 44, 0.4);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ff6b2c;
          cursor: pointer;
          transition: all 0.2s ease;
          z-index: 10;
        }

        .lobby-arrow:hover {
          background: #ff6b2c;
          color: #fff;
          box-shadow: 0 0 15px rgba(255, 107, 44, 0.6);
        }

        .lobby-arrow-left { left: 24px; }
        .lobby-arrow-right { right: 24px; }

        .lobby-indicators {
          position: absolute;
          bottom: 12px;
          display: flex;
          gap: 6px;
          z-index: 10;
        }

        .lobby-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.2);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .lobby-indicator.active {
          background: #ff6b2c;
          box-shadow: 0 0 8px #ff6b2c;
          width: 20px;
          border-radius: 99px;
        }

        .hologram-text {
          animation: hologramFlicker 2s infinite alternate;
        }

        .vehicle-dashboard-top {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          margin-bottom: 12px;
        }

        .vehicle-add-button {
          width: 44px;
          height: 44px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          background: var(--brand-primary);
          border: 0;
          border-radius: 8px;
          box-shadow: 0 12px 26px rgba(255, 107, 44, 0.24);
          cursor: pointer;
          transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
        }

        .vehicle-add-button:hover {
          transform: translateY(-1px);
          background: var(--brand-dark);
          box-shadow: 0 16px 30px rgba(255, 107, 44, 0.3);
        }

        .vehicle-overview-card {
          display: grid;
          gap: 18px;
          padding: 20px;
          margin-bottom: 18px;
          background: rgba(255, 255, 255, 0.88);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          box-shadow: var(--shadow-sm);
        }

        .vehicle-overview-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 18px;
        }

        .vehicle-identity {
          min-width: 0;
        }

        .vehicle-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }

        .vehicle-name {
          margin: 0;
          color: var(--text-primary);
          font-size: clamp(1.15rem, 3vw, 1.65rem);
          font-weight: 900;
          line-height: 1.15;
          overflow-wrap: anywhere;
        }

        .vehicle-icon-button {
          width: 32px;
          height: 32px;
          flex: 0 0 32px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--brand-primary);
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          cursor: pointer;
        }

        .vehicle-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 8px;
          color: var(--text-muted);
          font-size: 0.78rem;
          font-weight: 800;
        }

        .vehicle-meta span {
          padding: 4px 8px;
          background: var(--bg-secondary);
          border-radius: 8px;
        }

        .vehicle-service-panel {
          display: grid;
          gap: 12px;
          padding: 14px;
          background: #fff7ed;
          border: 1px solid #fed7aa;
          border-radius: 8px;
        }

        .vehicle-service-panel.idle {
          background: #f0fdf4;
          border-color: #bbf7d0;
        }

        .vehicle-service-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          font-size: 0.86rem;
          font-weight: 800;
        }

        .vehicle-progress-track {
          height: 8px;
          overflow: hidden;
          background: #fed7aa;
          border-radius: 999px;
        }

        .vehicle-progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #ff6b2c, #e65100);
          border-radius: 999px;
          transition: width 0.5s ease;
        }

        .vehicle-note {
          margin: 0;
          color: var(--text-secondary);
          font-size: 0.86rem;
          font-weight: 700;
        }

        .vehicle-card-actions {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          flex-wrap: wrap;
        }

        @media (max-width: 640px) {
          .vehicle-overview-card {
            padding: 16px;
          }

          .vehicle-overview-header,
          .vehicle-service-head {
            flex-direction: column;
            align-items: flex-start;
          }

          .vehicle-card-actions,
          .vehicle-card-actions .btn {
            width: 100%;
          }
        }

        @keyframes pedestalPulse {
          0%, 100% {
            box-shadow: 0 0 20px rgba(255, 107, 44, 0.4), inset 0 0 15px rgba(255, 107, 44, 0.2);
            border-color: rgba(255, 107, 44, 0.4);
          }
          50% {
            box-shadow: 0 0 35px rgba(255, 107, 44, 0.7), inset 0 0 25px rgba(255, 107, 44, 0.4);
            border-color: rgba(255, 107, 44, 0.7);
          }
        }

        @keyframes glowFloat {
          0%, 100% { opacity: 0.3; transform: translateY(-70px) scaleX(1); }
          50% { opacity: 0.5; transform: translateY(-85px) scaleX(1.08); }
        }

        @keyframes blueprintDraw {
          from { stroke-dashoffset: 600; }
          to { stroke-dashoffset: 0; }
        }

        @keyframes hologramFlicker {
          0%, 19.999%, 22%, 62.999%, 64%, 64.999%, 70%, 100% {
            opacity: 0.99;
            filter: drop-shadow(0 0 1px rgba(255,107,44,0.3));
          }
          20%, 21.999%, 63%, 63.999%, 65%, 69.999% {
            opacity: 0.4;
            filter: drop-shadow(0 0 8px rgba(255,107,44,0.8));
          }
        }
      `}</style>

      {/* Driver Arrived Alert */}
      {arrivedJobs.length > 0 && (
        <section className="soft-list mb-4">
          {arrivedJobs.map(job => (
            <div key={job.id} className="soft-alert" style={{ background: '#FFFbeb', border: '1px solid #FEF3C7', color: '#B45309' }}>
              <span className="soft-icon" style={{ width: 42, height: 42, flexBasis: 42, background: '#FEF3C7' }}>
                <Bell size={20} color="#D97706" />
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800 }}>Mekanik sudah tiba di lokasi Anda!</div>
                <div style={{ fontSize: '0.86rem', marginTop: 3 }}>
                  Ticket ID: {job.ticketId}
                </div>
              </div>
              <Link to={`/customer/order/${job.id}`} className="btn btn-primary" style={{ background: '#ff6b2c', borderColor: '#ff6b2c' }}>
                Detail
              </Link>
            </div>
          ))}
        </section>
      )}

      {/* Pending Approvals Alert */}
      {orders.some(o => ['WAITING_APPROVAL', 'AWAITING_APPROVAL'].includes(o.status)) && (
        <section className="soft-list mb-4">
          {orders.filter(o => ['WAITING_APPROVAL', 'AWAITING_APPROVAL'].includes(o.status)).map(order => (
            <div key={order.id} className="soft-alert" style={{ background: '#FFF5F5', border: '1px solid #FECACA', color: '#991B1B' }}>
              <span className="soft-icon" style={{ width: 42, height: 42, flexBasis: 42, background: '#FEE2E2' }}>
                <AlertCircle size={20} color="#DC2626" />
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800 }}>Butuh Persetujuan Anda!</div>
                <div style={{ fontSize: '0.86rem', marginTop: 3 }}>
                  Bengkel mengajukan tambahan biaya untuk {order.ticketId}
                </div>
              </div>
              <Link to={`/customer/order/${order.id}`} className="btn btn-primary" style={{ background: '#DC2626', borderColor: '#DC2626' }}>
                Review
              </Link>
            </div>
          ))}
        </section>
      )}

      {/* DYNAMIC GREETING HEADER */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            background: '#cbd5e1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.2rem',
            fontWeight: 800,
            color: '#475569',
            flexShrink: 0
          }}>
            {user?.name ? user.name.charAt(0).toUpperCase() : 'F'}
          </div>
          <div>
            <div style={{ fontSize: '0.86rem', color: '#64748b', fontWeight: 600 }}>
              {getGreeting()}
            </div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0, lineHeight: 1.1 }}>
              {user?.name || 'Fabian Nabil !'}
            </h2>
          </div>
        </div>
        
        <button
          onClick={() => setShowAddForm(true)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            background: '#ff5500',
            color: '#fff',
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(255, 85, 0, 0.25)',
            padding: 0,
            transition: 'all 0.2s',
            flexShrink: 0
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.05)'; e.currentTarget.style.background = '#e04b00'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.background = '#ff5500'; }}
          title="Panggil Kendaraan"
        >
          <Plus size={20} strokeWidth={3} />
        </button>
      </div>

      {/* Add Vehicle Dialog/Form Modal */}
      {showAddForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(10, 15, 30, 0.8)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px'
        }}>
          <div className="soft-card animate-fade-in" style={{
            width: '100%',
            maxWidth: '500px',
            background: '#0e1524',
            border: '1px solid #1f2d4d',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.4)',
            borderRadius: '16px',
            padding: '28px',
            position: 'relative'
          }}>
            {/* Close Button */}
            <button 
              onClick={() => setShowAddForm(false)}
              style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                background: 'transparent',
                border: 'none',
                color: '#aaa',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4px',
                borderRadius: '50%',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = '#aaa'; e.currentTarget.style.background = 'transparent'; }}
            >
              <X size={20} />
            </button>

            <h3 style={{ margin: '0 0 20px', color: '#fff', fontSize: '1.25rem', fontWeight: 800 }}>Daftarkan Kendaraan Baru</h3>
            
            {addError && (
              <div className="mb-4 p-3" style={{ background: 'rgba(220, 38, 38, 0.2)', border: '1px solid var(--danger)', color: '#f87171', fontSize: '0.85rem', fontWeight: 700, borderRadius: 'var(--radius-sm)' }}>
                {addError}
              </div>
            )}
            
            <form onSubmit={handleAddVehicle} className="flex flex-col gap-4">
              <div className="input-group" style={{ marginBottom: '12px' }}>
                <label style={{ color: '#aaa', fontSize: '0.85rem', marginBottom: '6px', display: 'block' }}>Nama Panggilan (Nickname)</label>
                <input type="text" className="input-field" placeholder="Contoh: Vario Merah" value={nickname}
                  onChange={(e) => setNickname(e.target.value)} style={{ background: '#172033', color: '#fff', borderColor: '#2e3c5a', width: '100%', marginBottom: 0 }} />
              </div>
              
              <div className="input-group" style={{ marginBottom: '12px' }}>
                <label style={{ color: '#aaa', fontSize: '0.85rem', marginBottom: '6px', display: 'block' }}>Plat Nomor *</label>
                <input type="text" className="input-field" placeholder="P 1234 ABC" value={plateNumber}
                  onChange={(e) => setPlateNumber(e.target.value.toUpperCase())} required style={{ background: '#172033', color: '#fff', borderColor: '#2e3c5a', width: '100%', marginBottom: 0 }} />
              </div>
              
              <div className="input-group" style={{ marginBottom: '12px' }}>
                <label style={{ color: '#aaa', fontSize: '0.85rem', marginBottom: '6px', display: 'block' }}>Merk *</label>
                <input type="text" className="input-field" placeholder="Honda, Yamaha, Toyota..." value={brand}
                  onChange={(e) => setBrand(e.target.value)} required style={{ background: '#172033', color: '#fff', borderColor: '#2e3c5a', width: '100%', marginBottom: 0 }} />
              </div>
              
              <div className="input-group" style={{ marginBottom: '20px' }}>
                <label style={{ color: '#aaa', fontSize: '0.85rem', marginBottom: '6px', display: 'block' }}>Visualisasi 3D *</label>
                <select 
                  className="input-field" 
                  value={model}
                  onChange={(e) => setModel(e.target.value)} 
                  required
                  style={{ background: '#172033', color: '#fff', borderColor: '#2e3c5a', height: '42px', width: '100%', marginBottom: 0 }}
                >
                  <option value="honda_vario_150_0">Honda Vario 150 (Motor 3D)</option>
                  <option value="ola_electric_scooter_white_color">Ola S1 Pro White (Motor Listrik 3D)</option>
                  <option value="wireframe_bike">Motor Standar (Wireframe 3D)</option>
                  <option value="wireframe_car">Mobil Sport (Wireframe 3D)</option>
                </select>
              </div>
              
              <div className="flex gap-2 justify-end" style={{ marginTop: '8px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Batal</button>
                <button type="submit" className="btn btn-primary" style={{ background: 'var(--brand-primary)', borderColor: 'var(--brand-primary)' }}>Simpan Kendaraan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3D LOBBY GAME INTERFACE */}
      {vehicles.length === 0 ? (
        /* Empty Garage State */
        <div className="flex flex-col justify-center items-center text-center py-20" style={{ position: 'relative', zIndex: 10 }}>
          <div style={{ color: 'var(--brand-primary)', transform: 'translateY(-20px)' }}>
            <Bike size={64} style={{ animation: 'bounce 2s infinite' }} />
          </div>
          <h3 style={{ color: 'var(--text-primary)', marginTop: '20px' }}>BELUM ADA KENDARAAN TERDAFTAR</h3>
          <p style={{ maxWidth: '380px', color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
            Tambahkan kendaraan pertama untuk memantau status servis dan riwayat perawatan.
          </p>
        </div>
      ) : (
        /* Carousel Active State */
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', marginBottom: '24px' }}>
          
          {/* Active Vehicle Header / Rename Input */}
          {isEditingName ? (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '16px' }}>
              <input
                type="text"
                className="input-field"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                style={{
                  maxWidth: '220px',
                  height: '38px',
                  fontWeight: 800,
                  borderColor: '#ff6b2c',
                  marginBottom: 0
                }}
                onKeyDown={(e) => e.key === 'Enter' && handleRename(currentVehicle.id)}
                autoFocus
              />
              <button onClick={() => handleRename(currentVehicle.id)} className="btn btn-primary" style={{ padding: '0 12px', minHeight: '38px', background: '#ff6b2c', borderColor: '#ff6b2c' }}>
                <Check size={16} />
              </button>
              <button onClick={() => setIsEditingName(false)} className="btn btn-secondary" style={{ padding: '0 12px', minHeight: '38px' }}>
                <X size={16} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <h1 style={{ textAlign: 'center', fontSize: '1.65rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                {currentVehicle.nickname || currentVehicle.brand}
              </h1>
              <button
                onClick={() => { setIsEditingName(true); setNewName(currentVehicle.nickname || ''); }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '4px',
                  borderRadius: '50%'
                }}
                title="Ubah nama kendaraan"
              >
                <Edit3 size={16} />
              </button>
            </div>
          )}

          {/* Central 3D Stage Wrapper */}
          <div style={{ 
            position: 'relative', 
            width: '100%', 
            maxWidth: '480px', 
            height: '240px', 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            background: 'transparent',
            borderRadius: '0',
            overflow: 'visible',
            border: 'none',
            boxShadow: 'none',
            marginBottom: '8px'
          }}>
            {/* Stripes background band in the center */}
            <div style={{
              position: 'absolute',
              left: '-20px',
              right: '-20px',
              top: '40px',
              bottom: '40px',
              background: 'repeating-linear-gradient(-60deg, transparent, transparent 15px, #f1f5f9 15px, #f1f5f9 30px)',
              opacity: 0.9,
              zIndex: 1
            }} />
            
            {/* Arrow buttons overlay */}
            {vehicles.length > 1 && (
              <>
                <button 
                  onClick={handlePrev} 
                  style={{ 
                    position: 'absolute', 
                    left: '4px', 
                    zIndex: 10, 
                    background: 'rgba(255, 255, 255, 0.9)', 
                    border: '1px solid #e2e8f0', 
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)', 
                    width: '32px', 
                    height: '32px', 
                    borderRadius: '50%', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    color: '#4b5565', 
                    cursor: 'pointer' 
                  }}
                >
                  <ChevronLeft size={18} />
                </button>
                <button 
                  onClick={handleNext} 
                  style={{ 
                    position: 'absolute', 
                    right: '4px', 
                    zIndex: 10, 
                    background: 'rgba(255, 255, 255, 0.9)', 
                    border: '1px solid #e2e8f0', 
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)', 
                    width: '32px', 
                    height: '32px', 
                    borderRadius: '50%', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    color: '#4b5565', 
                    cursor: 'pointer' 
                  }}
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}

            {/* 3D stage object */}
            <div 
              onPointerDown={handleVehiclePointerDown}
              onPointerMove={handleVehiclePointerMove}
              onPointerUp={handleVehiclePointerEnd}
              onPointerCancel={handleVehiclePointerEnd}
              onWheel={handleVehicleWheel}
              role="application"
              aria-label="Putar kendaraan secara horizontal"
              style={{ 
                position: 'relative', 
                zIndex: 2, 
                width: '100%', 
                height: '100%',
                cursor: isVehicleRotating ? 'grabbing' : 'grab',
                touchAction: 'none',
                userSelect: 'none',
                opacity: isTransitioning ? 0 : 1,
                transition: isTransitioning ? 'opacity 0.15s ease' : 'none',
              }}
            >
              <Vehicle3DViewer
                brand={currentVehicle.brand}
                model={currentVehicle.model || ''}
                isBike={isBike}
                rotationY={vehicleRotationY}
                isRotating={isVehicleRotating}
              />
            </div>
          </div>

          {/* Indicators below stage */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginBottom: '14px' }}>
            {vehicles.map((_, idx) => (
              <div
                key={idx}
                onClick={() => setActiveIndex(idx)}
                style={{
                  width: idx === activeIndex ? '20px' : '6px',
                  height: '6px',
                  borderRadius: '999px',
                  background: idx === activeIndex ? '#ff6b2c' : '#cbd5e1',
                  transition: 'all 0.25s ease',
                  cursor: 'pointer'
                }}
              />
            ))}
          </div>

          {/* TIPE/MODEL KENDARAAN (BAWAH) */}
          <div style={{ textAlign: 'center', marginBottom: '14px' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#ff6b2c', letterSpacing: '1px', fontFamily: 'monospace' }}>
              {currentVehicle.brand.toUpperCase()} - {currentVehicle.model ? currentVehicle.model.toUpperCase() : 'STANDARD'}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#7b8494', marginTop: '2px', fontFamily: 'monospace' }}>
              PLATE NO: {currentVehicle.plateNumber.toUpperCase()}
            </div>
          </div>
        </div>
      )}

      {/* MENU SECTION */}
      {currentVehicle && (
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>
            Mau apa nih hari ini?
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '10px'
          }}>
            {/* Card 1: Servis Drop Off */}
            <button
              onClick={() => navigate('/customer/bengkel', { state: { preselectedVehicleId: currentVehicle?.id, serviceType: 'Drop Off' } })}
              style={{
                background: 'linear-gradient(135deg, #ff7e42, #ff6b2c)',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 6px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(255, 107, 44, 0.12)',
                transition: 'all 0.2s',
                textAlign: 'center'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'rgba(255, 255, 255, 0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <Wrench size={20} color="#fff" />
              </div>
              <span style={{ fontSize: '0.74rem', fontWeight: 700, lineHeight: 1.1 }}>
                Servis Drop Off
              </span>
            </button>

            {/* Card 2: Jadwalkan Servis */}
            <button
              onClick={() => navigate('/customer/bengkel', { state: { preselectedVehicleId: currentVehicle?.id, serviceType: 'Regular' } })}
              style={{
                background: 'linear-gradient(135deg, #ff7e42, #ff6b2c)',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 6px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(255, 107, 44, 0.12)',
                transition: 'all 0.2s',
                textAlign: 'center'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'rgba(255, 255, 255, 0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <FileText size={20} color="#fff" />
              </div>
              <span style={{ fontSize: '0.74rem', fontWeight: 700, lineHeight: 1.1 }}>
                Jadwalkan Servis
              </span>
            </button>

            {/* Card 3: Servis Antar Jemput */}
            <button
              onClick={() => navigate('/customer/bengkel', { state: { preselectedVehicleId: currentVehicle?.id, serviceType: 'Pick Up' } })}
              style={{
                background: 'linear-gradient(135deg, #ff7e42, #ff6b2c)',
                color: '#fff',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 6px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(255, 107, 44, 0.12)',
                transition: 'all 0.2s',
                textAlign: 'center'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'rgba(255, 255, 255, 0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <Truck size={20} color="#fff" />
              </div>
              <span style={{ fontSize: '0.74rem', fontWeight: 700, lineHeight: 1.1 }}>
                Antar Jemput
              </span>
            </button>
          </div>
        </div>
      )}

      {/* SERVICE HISTORY SECTION */}
      {currentVehicle && (
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>
            Riwayat Servis
          </h3>
          
          {/* If there is an active service order */}
          {isActive && activeOrder ? (
            <div style={{
              background: '#fff',
              border: '1px solid #ffd8a8',
              borderRadius: '12px',
              padding: '14px',
              boxShadow: 'var(--shadow-sm)',
              marginBottom: '12px',
              position: 'relative',
              overflow: 'hidden'
            }}>
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '4px',
                bottom: 0,
                background: '#ff6b2c'
              }} />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <span className="badge badge-warning" style={{ fontSize: '0.72rem', padding: '4px 8px', background: '#ffe8cc', color: '#d9480f', fontWeight: 700, borderRadius: '6px' }}>
                    {STATUS_LABELS[activeOrder.status] || activeOrder.status}
                  </span>
                  <div style={{ fontSize: '0.88rem', fontWeight: 800, marginTop: '8px', color: '#1e293b' }}>
                    {activeOrder.ticketId}
                  </div>
                  {activeOrder.mitra && (
                    <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
                      {activeOrder.mitra.name}
                    </div>
                  )}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 700 }}>
                  {new Date(activeOrder.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>
              </div>

              {/* Progress bar */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.72rem' }}>
                  <span style={{ fontWeight: 600, color: '#64748b' }}>Progress Servis</span>
                  <span style={{ fontWeight: 800, color: '#ff6b2c' }}>{progress}%</span>
                </div>
                <div style={{ height: '8px', background: '#f1f5f9', borderRadius: '99px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', width: `${progress}%`,
                    background: 'linear-gradient(90deg, #ff8e53, #ff6b2c)',
                    borderRadius: '99px',
                    transition: 'width 0.5s ease',
                  }} />
                </div>
              </div>

              <div style={{ fontSize: '0.82rem', color: '#475569', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', border: '1px solid #f1f5f9', marginBottom: '16px' }}>
                <strong>Keluhan:</strong> {activeOrder.complaint}
              </div>

              <Link to={`/customer/order/${activeOrder.id}`} className="btn btn-primary" style={{ width: '100%', fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', background: '#ff6b2c', borderColor: '#ff6b2c', minHeight: '40px' }}>
                Detail Servis <ChevronRight size={16} />
              </Link>
            </div>
          ) : (
            /* Past Servis list for current vehicle */
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {orders.filter(o => o.vehicleId === currentVehicle.id).length === 0 ? (
                <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '16px', textAlign: 'center', color: '#64748b', fontSize: '0.82rem' }}>
                  Belum ada riwayat servis untuk kendaraan ini.
                </div>
              ) : (
                orders.filter(o => o.vehicleId === currentVehicle.id).slice(0, 3).map(order => (
                  <div key={order.id} style={{
                    background: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    padding: '10px 14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'all 0.2s'
                  }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                        <span style={{
                          fontSize: '0.68rem',
                          padding: '1px 5px',
                          borderRadius: '4px',
                          fontWeight: 700,
                          background: order.status === 'FINISHED' ? '#dcfce7' : '#f1f5f9',
                          color: order.status === 'FINISHED' ? '#15803d' : '#475569'
                        }}>
                          {STATUS_LABELS[order.status] || order.status}
                        </span>
                        <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#1e293b' }}>
                          {order.ticketId}
                        </span>
                      </div>
                      {order.mitra && (
                        <div style={{ fontSize: '0.72rem', color: '#64748b', fontWeight: 600 }}>
                          {order.mitra.name}
                        </div>
                      )}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.68rem', color: '#94a3b8', fontWeight: 600, marginBottom: '2px' }}>
                        {new Date(order.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                      </div>
                      <Link to={`/customer/order/${order.id}`} style={{ fontSize: '0.72rem', fontWeight: 700, color: '#ff6b2c', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                        Detail <ChevronRight size={12} />
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
