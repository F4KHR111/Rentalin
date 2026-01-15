import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function ProviderCatalog() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await api.get(`/vehicles/provider/${id}`);
                setData(response.data);
            } catch (error) {
                console.error("Error", error);
            }
        };
        fetchData();
    }, [id]);

    if (!data) return <div className="text-white text-center mt-20">Loading Toko...</div>;

    return (
        <div className="min-h-screen pb-20">
            <Navbar />
            
            <div className="max-w-7xl mx-auto px-4">
                
                {/* Header Toko */}
                <div className="bg-gradient-to-r from-blue-900/40 to-purple-900/40 border border-white/10 rounded-3xl p-8 mb-10 flex items-center gap-6 backdrop-blur-md">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-blue-500 to-pink-500 flex items-center justify-center text-4xl font-bold text-white shadow-xl">
                        {data.provider.nama_lengkap.charAt(0)}
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-white">{data.provider.nama_lengkap}</h1>
                        <p className="text-blue-300 mt-1">✓ Verified Partner Rentalin</p>
                        <div className="flex gap-4 mt-4">
                            <div className="bg-black/30 px-4 py-2 rounded-lg border border-white/10">
                                <p className="text-xs text-gray-400">Total Armada</p>
                                <p className="text-white font-bold">{data.vehicles.length} Unit</p>
                            </div>
                        </div>
                    </div>
                </div>

                <h2 className="text-2xl font-bold text-white mb-6">Katalog Kendaraan</h2>
                
                {/* Grid Mobil (Copy logic card dari Dashboard, tapi simplified) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {data.vehicles.map((vehicle) => (
                        <div key={vehicle.id} className="bg-white/10 border border-white/20 rounded-2xl overflow-hidden hover:bg-white/15 transition">
                            <img src={`http://localhost:3000/uploads/${vehicle.gambar_url}`} className="w-full h-48 object-cover"/>
                            <div className="p-5">
                                <div className="flex justify-between">
                                    <h3 className="text-xl font-bold text-white">{vehicle.nama_kendaraan}</h3>
                                    <div className="flex items-center gap-1 text-yellow-400">
                                        <span>★</span>
                                        <span className="text-white text-sm">{parseFloat(vehicle.average_rating).toFixed(1)}</span>
                                    </div>
                                </div>
                                <p className="text-gray-400 text-sm mb-4">{vehicle.brand}</p>
                                <button 
                                    onClick={() => navigate(`/vehicle/${vehicle.id}`)}
                                    className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-xl font-bold"
                                >
                                    Lihat Detail
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}