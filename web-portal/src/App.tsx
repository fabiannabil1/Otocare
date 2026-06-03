import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import RegisterMitra from './pages/RegisterMitra';

// Customer Pages
import CustomerLayout from './components/CustomerLayout';
import ExploreMitra from './pages/customer/ExploreMitra';
import CustomerDashboard from './pages/customer/Dashboard';
import Garasi from './pages/customer/Garasi';
import Booking from './pages/customer/Booking';
import CustomerHistory from './pages/customer/History';
import OrderDetail from './pages/customer/OrderDetail';
import Notifications from './pages/customer/Notifications';
import MapExplore from './pages/customer/MapExplore';
import ShopDetail from './pages/customer/ShopDetail';
import CustomerProfile from './pages/customer/Profile';

// Mitra Pages
import MitraLayout from './components/MitraLayout';
import MitraDashboard from './pages/mitra/Dashboard';
import MitraProfile from './pages/mitra/Profile';
import MitraMechanics from './pages/mitra/Mechanics';
import JobDetail from './pages/mitra/JobDetail';
import MitraProducts from './pages/mitra/Products';
import OrderManagement from './pages/mitra/OrderManagement';

// Driver Pages
import DriverLayout from './components/DriverLayout';
import DriverDashboard from './pages/driver/Dashboard';

// Mechanic Pages
import MechanicLayout from './components/MechanicLayout';
import MechanicDashboard from './pages/mechanic/Dashboard';
import JobHistory from './pages/mechanic/JobHistory';

// Halaman sementara untuk dashboard
const DashboardPlaceholder = ({ role }: { role: string }) => (
  <div className="container flex flex-col items-center justify-center" style={{ minHeight: '100vh' }}>
    <div className="glass-panel text-center">
      <h2>Dashboard {role}</h2>
      <p className="mt-2 text-brand">Segera hadir!</p>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/register-mitra" element={<RegisterMitra />} />
          
          <Route path="/customer" element={<CustomerLayout />}>
            <Route index element={<CustomerDashboard />} />
            <Route path="bengkel" element={<ExploreMitra />} />
            <Route path="map" element={<MapExplore />} />
            <Route path="garasi" element={<Garasi />} />
            <Route path="booking/:mitraId" element={<Booking />} />
            <Route path="shop/:mitraId" element={<ShopDetail />} />
            <Route path="riwayat" element={<CustomerHistory />} />
            <Route path="order/:id" element={<OrderDetail />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<CustomerProfile />} />
          </Route>

          <Route path="/mitra" element={<MitraLayout />}>
            <Route index element={<MitraDashboard />} />
            <Route path="orders" element={<OrderManagement />} />
            <Route path="profile" element={<MitraProfile />} />
            <Route path="mechanics" element={<MitraMechanics />} />
            <Route path="products" element={<MitraProducts />} />
            <Route path="job/:id" element={<JobDetail />} />
            <Route path="history" element={<DashboardPlaceholder role="Riwayat Mitra" />} />
          </Route>

          <Route path="/driver" element={<DriverLayout />}>
            <Route index element={<DriverDashboard />} />
            <Route path="dashboard" element={<DriverDashboard />} />
            <Route path="history" element={<DriverDashboard />} />
          </Route>

          <Route path="/mechanic" element={<MechanicLayout />}>
            <Route index element={<MechanicDashboard />} />
            <Route path="dashboard" element={<MechanicDashboard />} />
            <Route path="history" element={<JobHistory />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
