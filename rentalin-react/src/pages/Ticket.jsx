import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function Ticket() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [booking, setBooking] = useState(null);

    useEffect(() => {
        if (!localStorage.getItem('token')) navigate('/login');
        fetchTicket();
    }, []);

    const fetchTicket = async () => {
        try {
            // Kita pakai endpoint detail booking (pastikan backend mendukung, atau pakai filter manual)
            // Untuk simpelnya, kita ambil my-bookings lalu cari yg ID-nya sama
            const response = await api.get('/bookings/my-bookings');
            const data = response.data.find(b => b.id == id);
            
            if (data && (data.status === 'confirmed' || data.status === 'ongoing' || data.status === 'completed')) {
                setBooking(data);
            } else {
                alert("Tiket tidak tersedia (Belum dikonfirmasi atau Data tidak ada)");
                navigate('/my-bookings');
            }
        } catch (error) {
            console.error(error);
        }
    };

    if (!booking) return <div className="text-white text-center mt-20">Memuat Tiket...</div>;

    // Generate Kode Booking Acak (Simulasi)
    const bookingCode = `RNT-${booking.id}X${new Date(booking.created_at).getTime().toString().slice(-4)}`;

    return (
        <div className="min-h-screen pb-20 bg-[#0f172a]">
            {/* Navbar disembunyikan saat print */}
            <div className="print:hidden">
                <Navbar />
            </div>

            <div className="max-w-2xl mx-auto px-4 mt-10">
                
                {/* TIKET AREA */}
                <div id="ticket-area" className="bg-white text-gray-900 rounded-3xl overflow-hidden shadow-2xl relative">
                    
                    {/* Header Tiket */}
                    <div className="bg-blue-600 p-6 flex justify-between items-center text-white">
                        <div>
                            <h1 className="text-2xl font-bold tracking-widest">E-TICKET</h1>
                            <p className="text-sm opacity-80">Rentalin Vehicle Service</p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs opacity-70">Kode Booking</p>
                            <p className="font-mono font-bold text-xl">{bookingCode}</p>
                        </div>
                    </div>

                    {/* Body Tiket */}
                    <div className="p-8">
                        {/* Status Stamp */}
                        <div className="absolute top-24 right-8 rotate-12 border-4 border-green-500 text-green-500 font-bold text-2xl px-4 py-1 rounded-lg opacity-30 select-none">
                            LUNAS
                        </div>

                        {/* Detail Kendaraan */}
                        <div className="flex gap-6 mb-8">
                            <img 
                                src={`http://localhost:3000/uploads/${booking.gambar_url}`} 
                                className="w-32 h-24 object-cover rounded-xl bg-gray-200"
                                alt="Mobil"
                            />
                            <div>
                                <h2 className="text-2xl font-bold text-gray-800">{booking.nama_kendaraan}</h2>
                                <p className="text-gray-500">{booking.brand} • {booking.transmisi}</p>
                                <div className="mt-2 inline-block bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded">
                                    Sewa Lepas Kunci
                                </div>
                            </div>
                        </div>

                        {/* Garis Putus-putus */}
                        <div className="border-t-2 border-dashed border-gray-300 my-6 relative">
                            <div className="absolute -left-10 -top-3 w-6 h-6 bg-[#0f172a] rounded-full"></div>
                            <div className="absolute -right-10 -top-3 w-6 h-6 bg-[#0f172a] rounded-full"></div>
                        </div>

                        {/* Detail Jadwal */}
                        <div className="grid grid-cols-2 gap-8 mb-6">
                            <div>
                                <p className="text-xs text-gray-400 uppercase">Check-In (Ambil)</p>
                                <p className="font-bold text-lg text-gray-800">
                                    {new Date(booking.tanggal_mulai).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 uppercase">Check-Out (Kembali)</p>
                                <p className="font-bold text-lg text-gray-800">
                                    {new Date(booking.tanggal_selesai).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-8">
                            <div>
                                <p className="text-xs text-gray-400 uppercase">Penyewa</p>
                                <p className="font-bold text-gray-800">{JSON.parse(localStorage.getItem('user')).nama}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400 uppercase">Total Bayar</p>
                                <p className="font-bold text-2xl text-blue-600">
                                    Rp {parseInt(booking.total_harga).toLocaleString('id-ID')}
                                </p>
                            </div>
                        </div>

                        {/* Footer Barcode Simulation */}
                        <div className="mt-10 pt-6 border-t border-gray-100 text-center">
                            <p className="text-xs text-gray-400 mb-2">Tunjukkan tiket ini kepada petugas saat pengambilan kendaraan.</p>
                            {/* Simulasi Barcode dengan Font/Div */}
                            <div className="h-12 bg-gray-800 w-2/3 mx-auto rounded flex items-center justify-center text-white tracking-[0.5em] font-mono text-xs">
                                ||| || ||| || |||| || |||
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tombol Aksi (Hidden saat Print) */}
                <div className="mt-8 flex justify-center gap-4 print:hidden">
                    <button 
                        onClick={() => navigate('/my-bookings')}
                        className="px-6 py-3 bg-white/10 text-white rounded-xl hover:bg-white/20 transition"
                    >
                        ← Kembali
                    </button>
                    <button 
                        onClick={() => window.print()}
                        className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg flex items-center gap-2 transition transform hover:-translate-y-1"
                    >
                        🖨️ Cetak / Simpan PDF
                    </button>
                </div>

            </div>
        </div>
    );
}