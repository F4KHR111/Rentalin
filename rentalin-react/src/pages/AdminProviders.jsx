import { useEffect, useState } from 'react';
import api from '../api/axios';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';

export default function AdminProviders() {
    const [providers, setProviders] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchProviders();
    }, []);

    const fetchProviders = async () => {
        try {
            // Kita pakai endpoint yang sama dengan dashboard
            const response = await api.get('/bookings/providers');
            setProviders(response.data);
            setLoading(false);
        } catch (error) {
            console.error("Gagal ambil data provider", error);
            setLoading(false);
        }
    };

    // Fungsi Hapus Penyedia (Opsional, hati-hati pakainya!)
    const handleDelete = async (id) => {
        if (confirm("Yakin ingin menghapus mitra ini? Semua mobil dan data mereka akan hilang!")) {
            try {
                // Pastikan kamu punya endpoint delete di backend, kalau belum ada, tombol ini hanya alert
                // await api.delete(`/users/${id}`); 
                alert("Fitur hapus belum diaktifkan demi keamanan database.");
            } catch (error) {
                alert("Gagal menghapus.");
            }
        }
    };

    // Fungsi Export ke CSV (Excel)
    const handleExport = () => {
        if (providers.length === 0) return alert("Tidak ada data untuk diexport!");

        // 1. Buat Header CSV
        const headers = ["ID,Nama Mitra,Email,Total Armada,Total Transaksi"];
        
        // 2. Masukkan Data Baris per Baris
        const rows = providers.map(prov => 
            `${prov.id},"${prov.nama_lengkap}",${prov.email},${prov.total_mobil},${prov.total_transaksi}`
        );

        // 3. Gabungkan Header dan Data
        const csvContent = [headers, ...rows].join("\n");

        // 4. Buat File Blob & Link Download Otomatis
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `Data_Mitra_Rentalin_${new Date().toLocaleDateString()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="min-h-screen bg-[#0f172a] pb-20">
            <Navbar />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-white">Kelola Mitra Penyedia</h2>
                        <p className="text-gray-400 mt-1">Total {providers.length} mitra bergabung</p>
                    </div>
                    {/* Tombol Download Laporan (Hiasan) */}
                    <button 
                        onClick={handleExport} 
                        className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-bold transition shadow-lg flex items-center gap-2"
                    >
                        📄 Export Data
                    </button>
                </div>

                {loading ? (
                    <p className="text-white text-center">Memuat data...</p>
                ) : (
                    <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden shadow-xl">
                        <table className="w-full text-left">
                            <thead className="bg-black/20 text-gray-400 uppercase text-xs font-bold">
                                <tr>
                                    <th className="px-6 py-4">Nama Mitra</th>
                                    <th className="px-6 py-4">Kontak</th>
                                    <th className="px-6 py-4 text-center">Jumlah Armada</th>
                                    <th className="px-6 py-4 text-center">Total Transaksi</th>
                                    <th className="px-6 py-4 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5 text-white text-sm">
                                {providers.map((prov) => (
                                    <tr key={prov.id} className="hover:bg-white/5 transition">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-lg">
                                                    {prov.nama_lengkap.charAt(0)}
                                                </div>
                                                <span className="font-bold">{prov.nama_lengkap}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-300">
                                            {prov.email}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-xs font-bold">
                                                {prov.total_mobil} Unit
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center font-bold text-green-400">
                                            {prov.total_transaksi}x
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button 
                                                onClick={() => handleDelete(prov.id)}
                                                className="text-red-400 hover:text-red-300 font-medium text-xs border border-red-500/30 px-3 py-1 rounded hover:bg-red-500/10 transition"
                                            >
                                                Hapus
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        
                        {providers.length === 0 && (
                            <div className="text-center py-10 text-gray-500">
                                Belum ada penyedia terdaftar.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}