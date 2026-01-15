import { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';

export default function ManageOrders() {
    const [orders, setOrders] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || user.role !== 'penyedia') {
            navigate('/dashboard');
            return;
        }
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const response = await api.get('/bookings/incoming');
            setOrders(response.data);
        } catch (error) {
            console.error("Gagal ambil data", error);
        }
    };

    const handleUpdateStatus = async (bookingId, newStatus) => {
        if (newStatus === 'confirmed' && !confirm("Pastikan dana sudah masuk. Terima pesanan ini?")) return;
        if (newStatus === 'cancelled' && !confirm("Tolak pesanan ini?")) return;

        try {
            await api.put(`/bookings/${bookingId}/status`, { status: newStatus });
            fetchOrders(); 
        } catch (error) {
            alert('Gagal update status');
        }
    };

    // LOGIKA WARNA BADGE
    const getStatusBadge = (status) => {
        // Pastikan status lowercase biar aman
        const s = status ? status.toLowerCase() : '';
        
        switch (s) {
            case 'pending': return 'bg-gray-600 text-gray-200 border-gray-500'; // Abu-abu Jelas
            case 'paid': return 'bg-orange-500/20 text-orange-400 border-orange-500 animate-pulse font-bold'; // Oren Kedip
            case 'confirmed': return 'bg-green-500/20 text-green-400 border-green-500'; // Hijau
            case 'completed': return 'bg-blue-500/20 text-blue-400 border-blue-500'; // Biru
            case 'cancelled': return 'bg-red-500/20 text-red-400 border-red-500'; // Merah
            default: return 'bg-gray-500/20 text-gray-400';
        }
    };

    // LOGIKA TEKS LABEL
    const getStatusLabel = (status) => {
        const s = status ? status.toLowerCase() : '';

        if (s === 'pending') return 'BELUM BAYAR';
        if (s === 'paid') return '⚡ BUTUH VERIFIKASI';
        if (s === 'confirmed') return 'DISEWA';
        return status;
    };

    return (
        <div className="min-h-screen pb-20">
            <Navbar />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
                <h2 className="text-3xl font-bold text-white mb-6">Kelola Pesanan Masuk</h2>

                <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl overflow-hidden shadow-2xl">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-gray-300">
                            <thead className="bg-black/20 text-white uppercase text-xs font-bold">
                                <tr>
                                    <th className="px-6 py-4">ID</th>
                                    <th className="px-6 py-4">Penyewa</th>
                                    <th className="px-6 py-4">Kendaraan</th>
                                    <th className="px-6 py-4">Status Pembayaran</th>
                                    <th className="px-6 py-4 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/10">
                                {orders.map((order) => (
                                    <tr key={order.id} className={`hover:bg-white/5 transition ${order.status === 'paid' ? 'bg-orange-500/5' : ''}`}>
                                        <td className="px-6 py-4 font-mono text-sm">#{order.id}</td>
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-white">{order.nama_penyewa}</div>
                                            <div className="text-xs opacity-70">{order.email_penyewa}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-white font-medium">{order.nama_kendaraan}</div>
                                            <div className="text-xs text-blue-300 mt-1">
                                                Total: Rp {parseInt(order.total_harga).toLocaleString('id-ID')}
                                            </div>
                                        </td>
                                        
                                        {/* STATUS BADGE */}
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold border ${getStatusBadge(order.status)} uppercase tracking-wider`}>
                                                {getStatusLabel(order.status)}
                                            </span>
                                        </td>

                                        {/* TOMBOL AKSI */}
                                        <td className="px-6 py-4">
                                            <div className="flex justify-center gap-2">
                                                
                                                {/* 1. Jika PENDING -> Tampilkan Teks Saja */}
                                                {order.status === 'pending' && (
                                                    <span className="text-xs text-gray-500 italic border border-gray-700 px-2 py-1 rounded">
                                                        Menunggu User Bayar...
                                                    </span>
                                                )}

                                                {/* 2. Jika PAID (Sudah Transfer) -> Muncul Tombol */}
                                                {order.status === 'paid' && (
                                                    <>
                                                        <button 
                                                            onClick={() => handleUpdateStatus(order.id, 'confirmed')}
                                                            className="bg-green-600 hover:bg-green-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-lg transition transform hover:scale-105 flex items-center gap-1"
                                                        >
                                                            <span>✓</span> Terima
                                                        </button>
                                                        <button 
                                                            onClick={() => handleUpdateStatus(order.id, 'cancelled')}
                                                            className="bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-lg transition"
                                                        >
                                                            ✕
                                                        </button>
                                                    </>
                                                )}

                                                {/* 3. Jika CONFIRMED -> Tombol Selesai */}
                                                {order.status === 'confirmed' && (
                                                    <button 
                                                        onClick={() => handleUpdateStatus(order.id, 'completed')}
                                                        className="bg-blue-600/50 hover:bg-blue-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold border border-blue-400/30 transition"
                                                    >
                                                        Selesaikan Sewa
                                                    </button>
                                                )}

                                                 {/* 4. Jika Cancelled/Completed -> Label */}
                                                 {(order.status === 'cancelled' || order.status === 'completed') && (
                                                    <span className="text-gray-600 text-xs">-</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        
                        {orders.length === 0 && (
                            <div className="p-10 text-center text-gray-400">Belum ada pesanan masuk.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}