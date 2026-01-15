import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar'; 

export default function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const navigate = useNavigate();

    // === STATE BARU UNTUK MODAL RATING ===
    const [showModal, setShowModal] = useState(false);
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0); // Efek hover bintang
    const [reviewText, setReviewText] = useState('');
    // Kita butuh menyimpan ID Booking & ID Kendaraan saat modal dibuka
    const [selectedBooking, setSelectedBooking] = useState(null); 

    useEffect(() => {
        if (!localStorage.getItem('token')) navigate('/');
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const response = await api.get('/bookings/my-bookings');
            setBookings(response.data);
        } catch (error) {
            console.error("Gagal mengambil data", error);
        }
    };

    const handlePay = async (id) => {
        if (!confirm("Sudah melakukan transfer? Konfirmasi pembayaran sekarang?")) return;

        try {
            await api.put(`/bookings/${id}/status`, { status: 'paid' });
            alert("Pembayaran Terkirim! ⏳\nMohon tunggu konfirmasi dari Penyedia Rental.");
            
            setTimeout(() => {
                fetchBookings();
            }, 500);

        } catch (error) {
            console.error(error); 
            alert("Gagal memproses pembayaran. Cek koneksi atau coba lagi.");
        }
    };

    // LOGIKA WARNA BADGE
    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
            case 'paid': return 'bg-orange-500/20 text-orange-400 border border-orange-500/50 animate-pulse';
            case 'confirmed': return 'bg-green-500/20 text-green-400 border border-green-500/50 shadow-[0_0_10px_rgba(74,222,128,0.2)]';
            case 'completed': return 'bg-blue-500/20 text-blue-400 border border-blue-500/50';
            default: return 'bg-gray-500/20 text-gray-300';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 'pending': return 'Belum Bayar';
            case 'paid': return 'Menunggu Konfirmasi';
            case 'confirmed': return 'Sedang Disewa';
            case 'completed': return 'Selesai';
            case 'cancelled': return 'Dibatalkan';
            default: return status;
        }
    };
    
    // === 1. FUNGSI BUKA MODAL (PENGGANTI PROMPT) ===
    const openRatingModal = (booking) => {
        setSelectedBooking(booking); // Simpan data booking yang mau dinilai
        setRating(0);
        setReviewText('');
        setShowModal(true);
    };

    // === 2. FUNGSI KIRIM RATING (MODERN) ===
    const submitRating = async () => {
        if (rating === 0) return alert("Minimal kasih 1 bintang dong! ⭐");

        try {
            // Menggunakan endpoint asli kamu: /vehicles/review
            await api.post('/vehicles/review', {
                id_booking: selectedBooking.id,
                id_kendaraan: selectedBooking.id_kendaraan, // Data diambil dari state
                rating: rating,
                komentar: reviewText
            });

            alert("Terima kasih atas ulasan Anda!");
            setShowModal(false); // Tutup modal
            fetchBookings(); // Refresh data

        } catch (error) {
            console.error("Gagal kirim review:", error);
            alert("Gagal mengirim ulasan.");
        }
    };

    return (
        <div className="min-h-screen pb-20"> {/* Tambah bg-dark biar konsisten */}
            <Navbar />

            {/* Ganti pt-10 jadi pt-32 biar gak ketabrak Navbar baru */}
            <div className="max-w-4xl mx-auto px-4 pt-5"> 
                <h2 className="text-2xl font-bold text-white mb-6 drop-shadow-md">Riwayat Pesanan Saya</h2>

                <div className="space-y-4">
                    {bookings.length > 0 ? bookings.map((booking) => (
                        <div key={booking.id} className="bg-white/5 backdrop-blur-md border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-center hover:bg-white/10 transition group">
                            
                            {/* Info Kendaraan */}
                            <div className="flex items-center gap-5 w-full md:w-auto">
                                <div className="w-24 h-24 rounded-xl overflow-hidden bg-gray-800 relative border border-white/10">
                                    <img 
                                        src={`http://localhost:3000/uploads/${booking.gambar_url}`} 
                                        alt={booking.nama_kendaraan} 
                                        className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                                        onError={(e) => { e.target.src = 'https://placehold.co/100x100?text=No+Image'; }}
                                    />
                                </div>
                                <div>
                                    <h3 className="font-bold text-xl text-white">{booking.nama_kendaraan}</h3>
                                    <p className="text-sm text-gray-400 mt-1">
                                        {new Date(booking.tanggal_mulai).toLocaleDateString()} — {new Date(booking.tanggal_selesai).toLocaleDateString()}
                                    </p>
                                    
                                    {/* Badge Status */}
                                    <div className="mt-3">
                                        <span className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide ${getStatusColor(booking.status)}`}>
                                            {getStatusLabel(booking.status)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Harga & Tombol */}
                            <div className="w-full md:w-auto mt-4 md:mt-0 text-right space-y-3">
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Total Tagihan</p>
                                    <p className="text-2xl font-bold text-white">
                                        Rp {parseInt(booking.total_harga).toLocaleString('id-ID')}
                                    </p>
                                </div>
                                
                                {booking.status === 'pending' && (
                                    <button 
                                        onClick={() => handlePay(booking.id)}
                                        className="w-full md:w-auto bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-blue-900/40 transition active:scale-95"
                                    >
                                        Bayar Sekarang
                                    </button>
                                )}

                                {booking.status === 'paid' && (
                                    <div className="text-orange-300 text-xs font-medium bg-orange-500/10 px-3 py-2 rounded-lg border border-orange-500/20 flex items-center gap-2">
                                        <span className="animate-spin">⏳</span> Menunggu Verifikasi Admin
                                    </div>
                                )}

                                {(booking.status === 'confirmed' || booking.status === 'ongoing') && (
                                    <button 
                                        onClick={() => navigate(`/tracking/${booking.id}`)}
                                        className="w-full md:w-auto bg-purple-600 hover:bg-purple-500 text-white text-sm font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-purple-900/40 transition flex items-center justify-center gap-2"
                                    >
                                        <span>📍</span> Lacak GPS
                                    </button>
                                )}

                                {booking.status === 'completed' && (
                                    // UBAH DISINI: Panggil openRatingModal, bukan handleRating
                                    <button 
                                        onClick={() => openRatingModal(booking)}
                                        className="w-full md:w-auto bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300 text-sm font-bold px-6 py-2.5 rounded-xl border border-yellow-500/50 transition flex items-center justify-center gap-2 mt-2"
                                    >
                                        <span>⭐</span> Beri Ulasan
                                    </button>
                                )}

                                {(booking.status === 'confirmed' || booking.status === 'ongoing' || booking.status === 'completed') && (
                                    <button 
                                        onClick={() => navigate(`/ticket/${booking.id}`)}
                                        className="w-full md:w-auto bg-gray-700 hover:bg-gray-600 text-white text-sm font-bold px-6 py-2.5 rounded-xl shadow-lg border border-white/10 transition flex items-center justify-center gap-2 mt-2 md:mt-0 md:ml-2"
                                    >
                                        <span>🎫</span> Lihat Tiket
                                    </button>
                                )}
                            </div>
                        </div>
                    )) : (
                        <div className="text-center py-20 bg-white/5 rounded-3xl border border-white/10 border-dashed">
                            <p className="text-gray-400 mb-4">Belum ada riwayat pemesanan.</p>
                            <Link to="/dashboard" className="bg-white text-black px-6 py-2 rounded-full font-bold hover:bg-gray-200 transition">
                                Cari Kendaraan
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* === MODAL RATING POP-UP (YANG DIINGINKAN) === */}
            {showModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[60] p-4 animate-fadeIn">
                    <div className="bg-[#1e293b] border border-white/10 p-8 rounded-3xl shadow-2xl w-full max-w-md relative transform transition-all scale-100">
                        
                        <h3 className="text-2xl font-bold text-white text-center mb-2">Bagaimana Pengalamanmu?</h3>
                        <p className="text-gray-400 text-center text-sm mb-6">Berikan rating untuk {selectedBooking?.nama_kendaraan}</p>

                        {/* Bintang Interaktif */}
                        <div className="flex justify-center gap-2 mb-6">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    className="transition-transform hover:scale-125 focus:outline-none"
                                >
                                    <span className={`text-4xl transition-colors duration-200 ${
                                        star <= (hoverRating || rating) 
                                        ? 'text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.5)]' 
                                        : 'text-gray-600'
                                    }`}>
                                        ★
                                    </span>
                                </button>
                            ))}
                        </div>

                        {/* Input Komentar */}
                        <textarea 
                            value={reviewText}
                            onChange={(e) => setReviewText(e.target.value)}
                            placeholder="Tulis ulasan singkat (opsional)..."
                            className="w-full bg-black/30 border border-white/10 rounded-xl p-4 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 mb-6 resize-none h-24"
                        ></textarea>

                        {/* Tombol Aksi */}
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setShowModal(false)}
                                className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-3 rounded-xl font-bold transition"
                            >
                                Batal
                            </button>
                            <button 
                                onClick={submitRating}
                                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white py-3 rounded-xl font-bold shadow-lg transition"
                            >
                                Kirim Ulasan 🚀
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
}