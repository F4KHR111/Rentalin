import { Link, useNavigate, useLocation } from 'react-router-dom';

export default function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    
    // 1. Ambil data User dari LocalStorage
    const user = JSON.parse(localStorage.getItem('user'));
    const role = user?.role; // Bisa 'penyewa', 'penyedia', atau 'admin'

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
    };

    // Helper untuk mengecek menu aktif
    const isActive = (path) => location.pathname === path ? 'text-blue-400 font-bold' : 'text-gray-300 hover:text-white';
    console.log("🔥 DATA USER DI NAVBAR:", user);

    return (
        <nav className="bg-black/20 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">
                    
                    {/* LOGO */}
                    <Link to="/dashboard" className="flex items-center gap-3 group">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg group-hover:scale-105 transition">
                            R
                        </div>
                        <span className="text-2xl font-bold text-white tracking-wide">Rentalin</span>
                    </Link>

                    {/* MENU DESKTOP */}
                    <div className="hidden md:flex items-center space-x-8">
                        
                        {/* 1. MENU UTAMA (LOGIKA GANTI NAMA) */}
                        <Link to="/dashboard" className={`text-sm transition ${isActive('/dashboard')}`}>
                            {role === 'penyedia' ? 'Dashboard' : 'Cari Mobil'} 
                        </Link>

                        {/* 2. RIWAYAT SAYA (Hanya untuk Penyewa) */}
                        {role === 'penyewa' && (
                            <Link to="/my-bookings" className={`text-sm transition ${isActive('/my-bookings')}`}>
                                Riwayat Saya
                            </Link>
                        )}

                        {/* 3. KELOLA PESANAN (Hanya untuk Penyedia) */}
                        {role === 'penyedia' && (
                            <Link to="/manage-orders" className={`text-sm transition ${isActive('/manage-orders')}`}>
                                Kelola Pesanan
                            </Link>
                        )}
                        
                        {/* 4. ADMIN PROVIDERS (Hanya Admin) */}
                        {role === 'admin' && (
                            <Link to="/admin/providers" className={`text-sm transition ${isActive('/admin/providers')}`}>
                                Data Penyedia
                            </Link>
                        )}

                        <div className="h-6 w-px bg-gray-700"></div>

                        {/* PROFIL & LOGOUT */}
                        <div className="flex items-center gap-4">
                            <div className="text-right hidden lg:block">
                                <p className="text-white text-sm font-bold">{user?.nama || 'User'}</p>
                                <p className="text-gray-400 text-xs capitalize">{role || 'Guest'}</p>
                            </div>
                            <button 
                                onClick={handleLogout}
                                className="bg-red-600 hover:bg-red-500 text-white px-5 py-2 rounded-full text-sm font-bold shadow-lg shadow-red-900/20 transition transform hover:scale-105"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </nav>
    );
}