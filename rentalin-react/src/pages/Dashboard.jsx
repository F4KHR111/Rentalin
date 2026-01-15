import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
    const [vehicles, setVehicles] = useState([]);
    const [providers, setProviders] = useState([]); 
    const [stats, setStats] = useState({ chart_data: [] });
    const navigate = useNavigate();
    
    const user = JSON.parse(localStorage.getItem('user'));
    const role = user?.role;

    // Helper: Apakah dia Admin atau Penyedia? (Bukan Penyewa)
    const isBusinessUser = role === 'admin' || role === 'penyedia';

    useEffect(() => {
        if (!localStorage.getItem('token')) navigate('/login');
        
        // Hanya ambil stats jika dia Admin/Penyedia
        if (isBusinessUser) {
            fetchStats();
        }

        if (role === 'admin') {
            fetchProviders();
        } else {
            fetchMyVehicles();
        }
    }, [navigate, role]);

    const fetchStats = async () => {
        try {
            const response = await api.get('/bookings/stats');
            setStats(response.data);
        } catch (error) { console.error(error); }
    };

    const fetchMyVehicles = async () => {
        try {
            const response = await api.get('/vehicles');
            // Logic Filter:
            // Jika Penyedia -> Lihat mobil sendiri
            // Jika Penyewa -> Lihat SEMUA mobil (agar bisa disewa)
            if (role === 'penyedia') {
                const myCars = response.data.filter(v => v.id_penyedia === user.id);
                setVehicles(myCars);
            } else {
                setVehicles(response.data); 
            }
        } catch (error) { console.error(error); }
    };

    const fetchProviders = async () => {
        try {
            const response = await api.get('/bookings/providers');
            setProviders(response.data);
        } catch (error) { console.error(error); }
    };

    return (
        <div className="min-h-screen pb-20">
            <Navbar />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
                
                {/* === STATISTIK HEADER (HANYA UNTUK ADMIN & PENYEDIA) === */}
                {isBusinessUser && (
                    <div className="mb-12">
                        <h2 className="text-2xl font-bold text-white mb-6">
                            {role === 'admin' ? 'Monitoring Platform' : 'Ringkasan Bisnis Saya'}
                        </h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                            {/* Card 1 */}
                            <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-md border border-green-500/30 p-6 rounded-2xl">
                                <p className="text-green-300 text-sm font-medium mb-1">
                                    {role === 'admin' ? 'Total Omzet Platform' : 'Pendapatan Saya'}
                                </p>
                                <h3 className="text-2xl font-bold text-white">
                                    Rp {parseInt(stats.revenue || 0).toLocaleString('id-ID')}
                                </h3>
                            </div>
                            
                            {/* Card 2 */}
                            <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-md border border-blue-500/30 p-6 rounded-2xl">
                                <p className="text-blue-300 text-sm font-medium mb-1">Total Pesanan</p>
                                <h3 className="text-2xl font-bold text-white">{stats.total_bookings || 0}</h3>
                            </div>

                            {/* Card 3 */}
                            <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-md border border-purple-500/30 p-6 rounded-2xl">
                                <p className="text-purple-300 text-sm font-medium mb-1">
                                    {role === 'admin' ? 'Total Mitra Penyedia' : 'Pesanan Pending'}
                                </p>
                                <h3 className="text-2xl font-bold text-white">
                                    {role === 'admin' ? stats.total_providers : stats.pending_orders}
                                </h3>
                            </div>
                        </div>

                        {/* Grafik */}
                        <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl">
                            <h3 className="text-lg font-bold text-white mb-4">Tren Performa</h3>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart 
                                        data={stats.chart_data} 
                                        margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
                                        <XAxis dataKey="name" stroke="#94a3b8" />
                                        <YAxis stroke="#94a3b8" />
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', color: '#fff' }}
                                            formatter={(value) => `Rp ${parseInt(value).toLocaleString('id-ID')}`}
                                        />
                                        <Line 
                                            type="monotone" 
                                            dataKey="total" 
                                            stroke="#3b82f6" 
                                            strokeWidth={3}
                                            dot={{ fill: '#3b82f6', strokeWidth: 2 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                )}

                {/* === TAMPILAN KHUSUS ADMIN: DAFTAR PENYEDIA === */}
                {role === 'admin' && (
                    <div>
                        <h2 className="text-2xl font-bold text-white mb-6">Daftar Mitra Penyedia</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {providers.map((prov) => (
                                <div 
                                    key={prov.id}
                                    onClick={() => navigate(`/admin/provider/${prov.id}`)}
                                    className="bg-white/10 border border-white/20 p-6 rounded-2xl hover:bg-white/20 cursor-pointer transition group"
                                >
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center font-bold text-xl text-white">
                                            {prov.nama_lengkap.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-white text-lg group-hover:text-blue-300 transition">
                                                {prov.nama_lengkap}
                                            </h3>
                                            <p className="text-xs text-gray-400">{prov.email}</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 text-center border-t border-white/10 pt-4">
                                        <div>
                                            <p className="text-xs text-gray-400">Armada</p>
                                            <p className="font-bold text-white">{prov.total_mobil} Unit</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400">Transaksi</p>
                                            <p className="font-bold text-green-400">{prov.total_transaksi}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* === TAMPILAN PENYEDIA / USER: DAFTAR MOBIL === */}
                {role !== 'admin' && (
                    <>
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h2 className="text-3xl font-bold text-white drop-shadow-md">
                                    {role === 'penyedia' ? 'Armada Saya' : 'Armada Tersedia'}
                                </h2>
                                <p className="text-gray-400 mt-1">
                                    {role === 'penyedia' ? 'Kelola ketersediaan kendaraan Anda' : 'Pilih kendaraan terbaik untuk perjalananmu'}
                                </p>
                            </div>
                            
                            {role === 'penyedia' && (
                                <button 
                                    onClick={() => navigate('/add-vehicle')}
                                    className="bg-green-600 hover:bg-green-500 text-white px-5 py-3 rounded-xl font-bold shadow-lg flex items-center gap-2"
                                >
                                    + Tambah Armada
                                </button>
                            )}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {vehicles.map((vehicle) => (
                                <div key={vehicle.id} className="bg-white/10 border border-white/20 rounded-2xl overflow-hidden backdrop-blur-sm hover:shadow-lg transition group">
                                    <div className="h-48 w-full relative">
                                        <img src={`http://localhost:3000/uploads/${vehicle.gambar_url}`} alt={vehicle.nama_kendaraan} className="w-full h-full object-cover"/>
                                        
                                        {/* Badge Kategori */}
                                        <span className="absolute top-3 right-3 bg-black/60 backdrop-blur text-white text-[10px] font-bold px-2 py-1 rounded-full border border-white/20 uppercase">
                                            {vehicle.kategori}
                                        </span>

                                        {/* Badge Rating Bintang ⭐ */}
                                        <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur px-2 py-1 rounded-lg flex items-center gap-1 border border-white/20">
                                            <span className="text-yellow-400 text-sm">★</span>
                                            <span className="text-white text-xs font-bold">{vehicle.average_rating || '0.0'}</span>
                                            <span className="text-gray-400 text-[10px]">({vehicle.review_count || 0})</span>
                                        </div>
                                    </div>

                                    <div className="p-5">
                                        {/* Nama Toko / Provider (Clickable) */}
                                        <div 
                                            onClick={() => navigate(`/provider/${vehicle.id_penyedia}`)}
                                            className="flex items-center gap-2 mb-2 cursor-pointer hover:bg-white/5 p-1 -ml-1 rounded-lg transition w-fit"
                                        >
                                            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-blue-400 to-purple-500 flex items-center justify-center text-[10px] font-bold text-white">
                                                {vehicle.provider_name ? vehicle.provider_name.charAt(0) : 'A'}
                                            </div>
                                            <p className="text-xs text-blue-300 hover:text-blue-200 font-medium truncate max-w-[150px]">
                                                {vehicle.provider_name || 'Admin Rental'} 
                                                <span className="text-gray-500 ml-1">›</span>
                                            </p>
                                        </div>

                                        <h3 className="text-xl font-bold text-white mb-1">{vehicle.nama_kendaraan}</h3>
                                        <p className="text-gray-400 text-sm mb-4">{vehicle.brand} • {vehicle.transmisi}</p>
                                        
                                        <div className="flex justify-between items-center border-t border-white/10 pt-4">
                                            <div>
                                                <p className="text-xs text-gray-400">Harga per hari</p>
                                                <p className="text-white font-bold text-lg">Rp {parseInt(vehicle.harga_per_hari).toLocaleString()}</p>
                                            </div>
                                            
                                            {role === 'penyewa' && (
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); navigate(`/vehicle/${vehicle.id}`); }}
                                                    className="bg-white text-black hover:bg-blue-500 hover:text-white px-6 py-2 rounded-xl font-bold text-sm transition shadow-lg"
                                                >
                                                    Sewa
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}