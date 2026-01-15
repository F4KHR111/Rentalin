import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function LandingPage() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen pb-20 overflow-x-hidden">
            <Navbar />

            {/* HERO SECTION */}
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20">
                {/* Efek Cahaya Belakang */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[120px] -z-10"></div>
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-[120px] -z-10"></div>

                <div className="flex flex-col md:flex-row items-center justify-between gap-12">
                    {/* Teks Kiri */}
                    <div className="md:w-1/2 space-y-6">
                        <div className="inline-block bg-blue-500/10 border border-blue-500/30 text-blue-300 px-4 py-1.5 rounded-full text-sm font-bold tracking-wide">
                            🚀 Platform Sewa Kendaraan #1
                        </div>
                        <h1 className="text-5xl md:text-6xl font-extrabold text-white leading-tight">
                            Booking Cepat, <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                                Liburan Lancar.
                            </span>
                        </h1>
                        <p className="text-gray-400 text-lg leading-relaxed max-w-lg">
                            Jelajahi keindahan Indonesia tanpa ribet. Sewa mobil & motor lepas kunci dengan sistem booking online real-time, aman, dan terpercaya.
                        </p>
                        
                        <div className="flex gap-4 pt-4">
                            <button 
                                onClick={() => navigate('/dashboard')}
                                className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-bold text-lg shadow-xl shadow-blue-900/40 transition hover:-translate-y-1"
                            >
                                Cari Kendaraan Sekarang
                            </button>
                        </div>
                    </div>

                    {/* Ilustrasi Kanan (Glass Card Showcase) */}
                    <div className="md:w-1/2 relative">
                        <div className="relative z-10 bg-white/5 backdrop-blur-xl border border-white/20 p-6 rounded-3xl shadow-2xl transform rotate-3 hover:rotate-0 transition duration-500">
                            <div className="h-64 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl overflow-hidden relative">
                                <img 
                                    src="https://images.unsplash.com/photo-1494976388531-d1058494cdd8?q=80&w=2070&auto=format&fit=crop" 
                                    alt="Car" 
                                    className="w-full h-full object-cover opacity-80"
                                />
                                <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
                                    <p className="text-white font-bold">Ford Mustang</p>
                                    <p className="text-blue-300 text-sm">Rp 1.200.000 / hari</p>
                                </div>
                            </div>
                            <div className="mt-6 flex justify-between items-center">
                                <div className="flex gap-3">
                                    <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white">⚡</span>
                                    <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white">🛡️</span>
                                </div>
                                <button 
                                    onClick={() => navigate('/dashboard')}
                                    className="bg-white text-black px-6 py-2 rounded-xl font-bold text-sm">
                                    Book Now
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* FEATURES SECTION (Dari Proposal) */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold text-white mb-4">Kenapa Memilih Rentalin?</h2>
                    <p className="text-gray-400">Solusi terbaik untuk perjalanan wisata Anda</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Feature 1 */}
                    <div className="bg-white/5 border border-white/10 p-8 rounded-3xl hover:bg-white/10 transition">
                        <div className="w-14 h-14 bg-blue-500/20 rounded-2xl flex items-center justify-center text-2xl mb-6">🚀</div>
                        <h3 className="text-xl font-bold text-white mb-3">Instant Booking</h3>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            Tidak perlu chat WhatsApp manual. Cek ketersediaan secara real-time dan dapatkan konfirmasi instan.
                        </p>
                    </div>

                    {/* Feature 2 */}
                    <div className="bg-white/5 border border-white/10 p-8 rounded-3xl hover:bg-white/10 transition">
                        <div className="w-14 h-14 bg-green-500/20 rounded-2xl flex items-center justify-center text-2xl mb-6">🛰️</div>
                        <h3 className="text-xl font-bold text-white mb-3">GPS Tracking</h3>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            Setiap kendaraan dilengkapi GPS untuk keamanan maksimal dan kemudahan navigasi Anda.
                        </p>
                    </div>

                    {/* Feature 3 */}
                    <div className="bg-white/5 border border-white/10 p-8 rounded-3xl hover:bg-white/10 transition">
                        <div className="w-14 h-14 bg-purple-500/20 rounded-2xl flex items-center justify-center text-2xl mb-6">🛡️</div>
                        <h3 className="text-xl font-bold text-white mb-3">Asuransi Perjalanan</h3>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            Opsi perlindungan asuransi komprehensif untuk ketenangan pikiran selama liburan.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}