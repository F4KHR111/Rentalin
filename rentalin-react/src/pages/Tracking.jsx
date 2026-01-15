import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import Navbar from '../components/Navbar';
import { useParams, useNavigate } from 'react-router-dom';
import L from 'leaflet';

// Icon Mobil Custom (Pakai Emoji biar praktis & ringan)
const carIcon = new L.DivIcon({
    html: '<div style="font-size: 30px; transform: translate(-15px, -15px);">🚗</div>',
    className: 'custom-car-icon'
});

// Icon Tujuan
const destIcon = new L.DivIcon({
    html: '<div style="font-size: 30px; transform: translate(-15px, -25px);">📍</div>',
    className: 'custom-dest-icon'
});

// Komponen untuk update center peta otomatis mengikuti mobil
function RecenterMap({ lat, lng }) {
    const map = useMap();
    useEffect(() => {
        map.setView([lat, lng], map.getZoom());
    }, [lat, lng, map]);
    return null;
}

export default function Tracking() {
    const { id } = useParams();
    const navigate = useNavigate();

    // Koordinat Awal (Misal: Monas, Jakarta)
    const startPos = { lat: -6.175392, lng: 106.827153 };
    // Koordinat Tujuan (Misal: GBK, Jakarta)
    const endPos = { lat: -6.225014, lng: 106.809179 };

    const [currentPos, setCurrentPos] = useState(startPos);
    const [progress, setProgress] = useState(0); // 0% sampai 100%
    const [eta, setEta] = useState(15); // Estimasi menit

    useEffect(() => {
        // Simulasi Pergerakan Mobil (Interpolasi Linear)
        const interval = setInterval(() => {
            setProgress((oldProgress) => {
                if (oldProgress >= 100) {
                    clearInterval(interval);
                    return 100;
                }
                const newProgress = oldProgress + 0.5; // Kecepatan gerak
                
                // Hitung koordinat baru berdasarkan progress
                const lat = startPos.lat + (endPos.lat - startPos.lat) * (newProgress / 100);
                const lng = startPos.lng + (endPos.lng - startPos.lng) * (newProgress / 100);
                
                setCurrentPos({ lat, lng });

                // Update ETA (Waktu berkurang seiring perjalanan)
                setEta(Math.ceil(15 * (1 - newProgress / 100)));

                return newProgress;
            });
        }, 100); // Update setiap 100ms

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="h-screen flex flex-col bg-[#0f172a]">
            <Navbar />

            <div className="flex-1 relative">
                {/* PETA FULL SCREEN */}
                <MapContainer center={[startPos.lat, startPos.lng]} zoom={14} scrollWheelZoom={true} className="h-full w-full z-0">
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    
                    {/* Mobil Bergerak */}
                    <Marker position={[currentPos.lat, currentPos.lng]} icon={carIcon}>
                        <Popup>Mobil Anda disini! <br/> Kecepatan: 45 km/h</Popup>
                    </Marker>

                    {/* Lokasi Tujuan */}
                    <Marker position={[endPos.lat, endPos.lng]} icon={destIcon}>
                        <Popup>Lokasi Jemput</Popup>
                    </Marker>

                    {/* Auto Follow Camera */}
                    <RecenterMap lat={currentPos.lat} lng={currentPos.lng} />
                </MapContainer>

                {/* OVERLAY KARTU INFO (Glassmorphism) */}
                <div className="absolute bottom-10 left-4 right-4 md:left-10 md:w-96 bg-black/80 backdrop-blur-md border border-white/20 p-6 rounded-3xl text-white shadow-2xl z-[1000] animate-slideUp">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h2 className="text-xl font-bold text-white">Sedang Menuju Lokasi</h2>
                            <p className="text-sm text-gray-400">Order ID: #{id}</p>
                        </div>
                        <div className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                            LIVE GPS
                        </div>
                    </div>

                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center text-2xl">
                            👨‍✈️
                        </div>
                        <div>
                            <p className="font-bold">Supir: Pak Budi</p>
                            <div className="flex text-yellow-400 text-xs">
                                ★★★★★ <span className="text-gray-500 ml-1">(4.9)</span>
                            </div>
                        </div>
                        <button className="ml-auto bg-green-600 p-2 rounded-full hover:bg-green-500 transition">
                            📞
                        </button>
                    </div>

                    <div className="space-y-4">
                        {/* Progress Bar */}
                        <div>
                            <div className="flex justify-between text-xs text-gray-400 mb-1">
                                <span>Garasi</span>
                                <span>Tujuan</span>
                            </div>
                            <div className="h-2 w-full bg-gray-700 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-100 ease-linear"
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>
                        </div>

                        {/* Estimasi Waktu */}
                        <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
                            <div className="text-center">
                                <p className="text-xs text-gray-400">Estimasi Tiba</p>
                                <p className="text-xl font-bold text-white">{eta} Menit</p>
                            </div>
                            <div className="h-8 w-[1px] bg-white/10"></div>
                            <div className="text-center">
                                <p className="text-xs text-gray-400">Jarak</p>
                                <p className="text-xl font-bold text-white">{(5.2 - (progress/100 * 5.2)).toFixed(1)} km</p>
                            </div>
                        </div>
                        
                        <button 
                            onClick={() => navigate('/my-bookings')}
                            className="w-full bg-gray-700 hover:bg-gray-600 py-3 rounded-xl font-bold transition"
                        >
                            Kembali ke Menu
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}