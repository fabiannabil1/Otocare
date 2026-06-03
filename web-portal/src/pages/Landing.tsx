import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Car,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Gauge,
  MapPin,
  ShieldCheck,
  Store,
  UserCog,
  Wrench,
} from 'lucide-react';
import './Landing.css';

const audienceCards = [
  {
    icon: <Car size={24} />,
    title: 'Pelanggan',
    copy: 'Temukan bengkel terverifikasi, pilih layanan, dan simpan riwayat servis kendaraan.',
    action: 'Daftar Pelanggan',
    to: '/register',
  },
  {
    icon: <Store size={24} />,
    title: 'Bengkel Mitra',
    copy: 'Kelola antrean pekerjaan, katalog jasa, produk sparepart, dan tim mekanik.',
    action: 'Daftar Mitra',
    to: '/register-mitra',
  },
  {
    icon: <Gauge size={24} />,
    title: 'Driver',
    copy: 'Akses pekerjaan operasional dan pantau status servis dari satu portal.',
    action: 'Masuk Driver',
    to: '/login',
  },
];

const flowItems = [
  {
    icon: <MapPin size={22} />,
    title: 'Pilih bengkel',
    copy: 'Daftar mitra tersusun rapi dengan alamat, rating, dan katalog layanan.',
  },
  {
    icon: <ClipboardCheck size={22} />,
    title: 'Booking servis',
    copy: 'Pesan layanan sesuai kebutuhan kendaraan tanpa proses manual berulang.',
  },
  {
    icon: <Clock3 size={22} />,
    title: 'Pantau progres',
    copy: 'Riwayat, antrean, dan pekerjaan bengkel tetap tercatat di sistem.',
  },
];

const partnerHighlights = [
  'Antrean servis harian',
  'Katalog produk dan jasa',
  'Data mekanik bengkel',
  'Riwayat pekerjaan selesai',
];

const Landing = () => {
  useEffect(() => {
    if (!window.location.hash) return;

    requestAnimationFrame(() => {
      const targetId = decodeURIComponent(window.location.hash.slice(1));
      document.getElementById(targetId)?.scrollIntoView();
    });
  }, []);

  return (
    <main className="landing-page">
      <header className="landing-nav" aria-label="Navigasi Ottocare">
        <Link to="/" className="landing-brand" aria-label="Ottocare landing">
          <span className="landing-brand-mark">
            <Wrench size={20} />
          </span>
          <span>OTTOCARE</span>
        </Link>

        <nav className="landing-nav-links" aria-label="Navigasi halaman">
          <a href="#portal">Portal</a>
          <a href="#alur">Alur Servis</a>
          <a href="#mitra">Mitra</a>
        </nav>

        <div className="landing-nav-actions">
          <Link to="/login" className="landing-link-button">
            Masuk
          </Link>
          <Link to="/register" className="landing-solid-button">
            Mulai
          </Link>
        </div>
      </header>

      <section className="landing-hero" aria-label="Ottocare portal servis motor">
        <div className="landing-hero-overlay" />
        <div className="landing-hero-inner">
          <div className="landing-kicker">
            <ShieldCheck size={18} />
            Portal servis motor terverifikasi
          </div>
          <h1>OTTOCARE</h1>
          <p>
            Sistem servis motor untuk pelanggan, bengkel mitra, dan driver operasional.
            Booking layanan, kelola antrean, dan pantau pekerjaan dalam satu portal.
          </p>

          <div className="landing-hero-actions">
            <Link to="/register" className="landing-primary-cta">
              Booking Servis <ArrowRight size={18} />
            </Link>
            <Link to="/register-mitra" className="landing-secondary-cta">
              Gabung Mitra
            </Link>
          </div>

          <div className="landing-hero-metrics" aria-label="Ringkasan portal">
            <div>
              <strong>3</strong>
              <span>akses portal</span>
            </div>
            <div>
              <strong>24/7</strong>
              <span>tracking data</span>
            </div>
            <div>
              <strong>1</strong>
              <span>sistem servis</span>
            </div>
          </div>
        </div>
      </section>

      <section id="portal" className="landing-section landing-audience">
        <div className="landing-section-head">
          <span>Portal Akses</span>
          <h2>Pilih jalur yang sesuai</h2>
        </div>

        <div className="landing-card-grid">
          {audienceCards.map((item) => (
            <article className="landing-audience-card" key={item.title}>
              <div className="landing-card-icon">{item.icon}</div>
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
              <Link to={item.to}>
                {item.action} <ArrowRight size={16} />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section id="alur" className="landing-section landing-flow">
        <div className="landing-flow-copy">
          <span>Alur Servis</span>
          <h2>Dari cari bengkel sampai pekerjaan selesai</h2>
          <p>
            Ottocare menjaga proses servis tetap tertata untuk pengguna dan mitra.
            Data booking, kendaraan, mekanik, produk, dan riwayat servis berada di portal yang sama.
          </p>
        </div>

        <div className="landing-flow-list">
          {flowItems.map((item, index) => (
            <article className="landing-flow-item" key={item.title}>
              <div className="landing-flow-number">{String(index + 1).padStart(2, '0')}</div>
              <div className="landing-flow-icon">{item.icon}</div>
              <div>
                <h3>{item.title}</h3>
                <p>{item.copy}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="mitra" className="landing-partner-band">
        <div className="landing-partner-content">
          <div className="landing-section-head landing-section-head-dark">
            <span>Mitra Bengkel</span>
            <h2>Dashboard operasional untuk bengkel</h2>
          </div>
          <p>
            Bengkel mitra mendapat ruang kerja untuk mengelola pekerjaan masuk,
            produk, jasa, mekanik, dan profil bengkel secara terpusat.
          </p>
          <div className="landing-check-grid">
            {partnerHighlights.map((item) => (
              <div className="landing-check-item" key={item}>
                <CheckCircle2 size={18} />
                <span>{item}</span>
              </div>
            ))}
          </div>
          <Link to="/register-mitra" className="landing-partner-button">
            Daftar Bengkel Mitra <ArrowRight size={18} />
          </Link>
        </div>

        <div className="landing-partner-panel" aria-label="Ringkasan dashboard mitra">
          <div className="landing-panel-top">
            <span>WORKSHOP CONTROL</span>
            <strong>LIVE QUEUE</strong>
          </div>
          <div className="landing-panel-row">
            <UserCog size={20} />
            <div>
              <strong>4 Mekanik</strong>
              <span>Aktif hari ini</span>
            </div>
          </div>
          <div className="landing-panel-row">
            <ClipboardCheck size={20} />
            <div>
              <strong>12 Booking</strong>
              <span>Dalam antrean servis</span>
            </div>
          </div>
          <div className="landing-panel-row landing-panel-row-accent">
            <Wrench size={20} />
            <div>
              <strong>8 Pekerjaan</strong>
              <span>Sedang diproses</span>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-final">
        <div>
          <span>Mulai Sekarang</span>
          <h2>Masuk ke ekosistem servis Ottocare</h2>
        </div>
        <div className="landing-final-actions">
          <Link to="/login" className="landing-secondary-cta landing-final-login">
            Masuk Portal
          </Link>
          <Link to="/register" className="landing-primary-cta">
            Buat Akun <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Landing;
