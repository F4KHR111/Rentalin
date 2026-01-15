import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminProviderDetail from './pages/AdminProviderDetail';
import Dashboard from './pages/Dashboard';
import VehicleDetail from './pages/VehicleDetail';
import MyBookings from './pages/MyBookings';
import AddVehicle from './pages/AddVehicle';
import ManageOrders from './pages/ManageOrders';
import Ticket from './pages/Ticket';
import ProviderCatalog from './pages/ProviderCatalog';
import Tracking from './pages/Tracking';
import AdminProviders from './pages/AdminProviders';

function App() {
  return (
    <Router>
      <Routes>
        {/* HALAMAN UTAMA jadi Landing Page */}
        <Route path="/" element={<LandingPage />} />
        
        {/* Halaman Login kita pindah ke /login */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route path="/admin/provider/:id" element={<AdminProviderDetail />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/vehicle/:id" element={<VehicleDetail />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/add-vehicle" element={<AddVehicle />} />
        <Route path="/manage-orders" element={<ManageOrders />} />
        <Route path="/ticket/:id" element={<Ticket />} />
        <Route path="/provider/:id" element={<ProviderCatalog />} />
        <Route path="/tracking/:id" element={<Tracking />} />
        <Route path="/admin/providers" element={<AdminProviders />} />
        
        <Route path="/register" element={<h1 className="text-center mt-10 text-white">Halaman Register (Segera)</h1>} />
      </Routes>
    </Router>
  );
}

export default App;