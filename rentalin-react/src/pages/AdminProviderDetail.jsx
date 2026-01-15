import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function AdminProviderDetail() {
    const { id } = useParams(); // ID Penyedia
    const navigate = useNavigate();
    
    const [providerData, setProviderData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Cek apakah Admin?
        const user = JSON.parse(localStorage.getItem('user'));
        if (user?.role !== 'admin') navigate('/dashboard');

        fetchDetail();
    }, [id]);

    const fetchDetail = async () => {
        try {
            const response = await api.get(`/bookings/providers/${id}`);
            setProviderData(response.data);
            setLoading(false);
        } catch (error) {
            alert('Gagal ambil data provider');
            navigate('/dashboard');
        }
    };

    if (loading) return <div className="text-white text-center mt-20">Loading Data Mitra...</div>;

    const { stats, vehicles } = providerData;

    return (
        <div className="min-h-screen pb-20">
            <Navbar />
            
            <div className="max-w-6xl mx-auto px-4">
                <button onClick={() => navigate('/dashboard')} className="text-gray-400 hover:text-white mb-6 flex items-center gap-2">
                    ← Kembali ke Dashboard Admin
                </button>

                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-3xl font-bold text-white">Detail Mitra Penyedia</h2>
                </div>

                {/* Statistik Spesifik Penyedia Ini */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                    <div className="bg-white/10 border border-white/20 p-6 rounded-2xl">
                        <p className="text-gray-400 text-xs uppercase">Total Pendapatan</p>
                        <p className="text-2xl font-bold text-green-400">
                            Rp {parseInt(stats.revenue).toLocaleString()}
                        </p>
                    </div>
                    <div className="bg-white/10 border border-white/20 p-6 rounded-2xl">
                        <p className="text-gray-400 text-xs uppercase">Total Booking</p>
                        <p className="text-2xl font-bold text-white">{stats.total_bookings}</p>
                    </div>
                    <div className="bg-white/10 border border-white/20 p-6 rounded-2xl">
                        <p className="text-gray-400 text-xs uppercase">Sukses (Completed)</p>
                        <p className="text-2xl font-bold text-blue-400">{stats.success || 0}</p>
                    </div>
                    <div className="bg-white/10 border border-white/20 p-6 rounded-2xl">
                        <p className="text-gray-400 text-xs uppercase">Pending</p>
                        <p className="text-2xl font-bold text-yellow-400">{stats.pending || 0}</p>
                    </div>
                </div>

                {/* Daftar Mobil Mereka */}
                <h3 className="text-xl font-bold text-white mb-6">Katalog Kendaraan Mitra</h3>
                {vehicles.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {vehicles.map((v) => (
                            <div key={v.id} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden opacity-80 hover:opacity-100 transition">
                                <img src={`http://localhost:3000/uploads/${v.gambar_url}`} className="h-40 w-full object-cover"/>
                                <div className="p-4">
                                    <h4 className="text-white font-bold">{v.nama_kendaraan}</h4>
                                    <p className="text-gray-400 text-sm">{v.brand} • {v.transmisi}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-gray-500 italic">Mitra ini belum upload kendaraan.</p>
                )}

            </div>
        </div>
    );
}