import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';

// IMPORT DATEPICKER
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// Style Manual untuk Datepicker agar Dark Mode (Glassmorphism)
const customDatepickerStyle = `
  .react-datepicker {
    background-color: #1e293b;
    border: 1px solid rgba(255,255,255,0.2);
    font-family: 'Inter', sans-serif;
    color: white;
  }
  .react-datepicker__header {
    background-color: #0f172a;
    border-bottom: 1px solid rgba(255,255,255,0.1);
  }
  .react-datepicker__current-month, .react-datepicker__day-name {
    color: white;
  }
  .react-datepicker__day {
    color: #e2e8f0;
  }
  .react-datepicker__day:hover {
    background-color: #3b82f6;
    color: white;
  }
  .react-datepicker__day--disabled {
    color: #475569;
    opacity: 0.5;
    text-decoration: line-through;
  }
  .react-datepicker__day--selected, .react-datepicker__day--keyboard-selected {
    background-color: #2563eb;
    color: white;
  }
`;

export default function VehicleDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [vehicle, setVehicle] = useState(null);
    
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [bookedIntervals, setBookedIntervals] = useState([]); 

    const [paymentMethod, setPaymentMethod] = useState('Transfer Bank');
    const [totalPrice, setTotalPrice] = useState(0);

    useEffect(() => {
        if (!localStorage.getItem('token')) navigate('/');
        fetchVehicleDetail();
        fetchAvailability(); 
    }, [id]);

    useEffect(() => {
        if (vehicle && startDate && endDate) {
            const diffTime = Math.abs(endDate - startDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1; 
            setTotalPrice(diffDays * vehicle.harga_per_hari);
        } else {
            setTotalPrice(0);
        }
    }, [startDate, endDate, vehicle]);

    const fetchVehicleDetail = async () => {
        try {
            const response = await api.get(`/vehicles/${id}`);
            setVehicle(response.data);
        } catch (error) {
            alert('Gagal mengambil data');
        }
    };

    const fetchAvailability = async () => {
        try {
            const response = await api.get(`/bookings/availability/${id}`);
            const intervals = response.data.map(booking => ({
                start: new Date(booking.tanggal_mulai),
                end: new Date(booking.tanggal_selesai)
            }));
            setBookedIntervals(intervals);
        } catch (error) {
            console.error("Gagal ambil availability", error);
        }
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        
        const formatBiarGakGeser = (date) => {
            const offset = date.getTimezoneOffset();
            date = new Date(date.getTime() - (offset*60*1000));
            return date.toISOString().split('T')[0];
        }

        try {
            await api.post('/bookings', {
                id_kendaraan: id,
                tanggal_mulai: formatBiarGakGeser(startDate),
                tanggal_selesai: formatBiarGakGeser(endDate),
                metode_pembayaran: paymentMethod
            });
            alert(`Booking Berhasil!`);
            navigate('/my-bookings');
        } catch (error) {
            alert('Booking Gagal: ' + (error.response?.data?.message || 'Error'));
        }
    };

    if (!vehicle) return <div className="text-center mt-20 text-white">Loading...</div>;

    return (
        <div className="min-h-screen pb-20">
            <style>{customDatepickerStyle}</style> 
            <Navbar />
            
            <div className="max-w-5xl mx-auto px-4 pt-10">
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
                    
                    {/* BAGIAN GAMBAR (DIPERBAIKI) */}
                    <div className="md:w-1/2 relative h-64 md:h-auto bg-gray-900">
                        {/* 1. Tambahkan prefix http://localhost:3000/uploads/ */}
                        <img 
                            src={`http://localhost:3000/uploads/${vehicle.gambar_url}`} 
                            alt={vehicle.nama_kendaraan} 
                            className="w-full h-full object-cover"
                            onError={(e) => { e.target.src = 'https://placehold.co/600x400?text=No+Image'; }} // Fallback jika gambar rusak
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent md:bg-gradient-to-r" />

                        {/* 2. Tambahkan Badge Rating (Biar Konsisten dengan Dashboard) */}
                        <div className="absolute top-4 left-4 bg-black/60 backdrop-blur px-3 py-1 rounded-full flex items-center gap-1 border border-white/20">
                            <span className="text-yellow-400">★</span>
                            <span className="text-white font-bold text-sm">{vehicle.average_rating || '0.0'}</span>
                        </div>
                    </div>

                    {/* BAGIAN FORM */}
                    <div className="md:w-1/2 p-8 text-white">
                        <div className="mb-2">
                            {/* 3. Tambahkan Nama Toko Kecil di Atas */}
                            <p className="text-xs text-blue-300 font-bold tracking-wider uppercase mb-1 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-blue-500 inline-block"></span>
                                {vehicle.provider_name || 'Admin Rental'}
                            </p>
                            <h2 className="text-3xl font-bold">{vehicle.nama_kendaraan}</h2>
                        </div>
                        
                        <p className="text-gray-400 mb-6">{vehicle.brand} • {vehicle.transmisi}</p>
                        
                        <div className="bg-white/5 p-4 rounded-xl mb-6 border border-white/10">
                            <p className="text-gray-300 text-sm leading-relaxed">{vehicle.deskripsi}</p>
                        </div>
                        
                        <form onSubmit={handleBooking} className="space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-gray-400 mb-1 block">Mulai Sewa</label>
                                    <DatePicker 
                                        selected={startDate}
                                        onChange={(date) => setStartDate(date)}
                                        selectsStart
                                        startDate={startDate}
                                        endDate={endDate}
                                        minDate={new Date()} 
                                        excludeDateIntervals={bookedIntervals}
                                        placeholderText="Pilih Tanggal"
                                        className="w-full bg-white/5 border border-white/20 rounded-lg p-2.5 text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                                        dateFormat="dd/MM/yyyy"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400 mb-1 block">Selesai Sewa</label>
                                    <DatePicker 
                                        selected={endDate}
                                        onChange={(date) => setEndDate(date)}
                                        selectsEnd
                                        startDate={startDate}
                                        endDate={endDate}
                                        minDate={startDate || new Date()} 
                                        excludeDateIntervals={bookedIntervals}
                                        placeholderText="Pilih Tanggal"
                                        className="w-full bg-white/5 border border-white/20 rounded-lg p-2.5 text-white focus:outline-none focus:border-blue-500 cursor-pointer"
                                        dateFormat="dd/MM/yyyy"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs text-gray-400 mb-1 block">Pembayaran</label>
                                <select 
                                    className="w-full bg-white/5 border border-white/20 rounded-lg p-2.5 text-white focus:outline-none focus:border-blue-500 [&>option]:bg-gray-800"
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                >
                                    <option value="Transfer Bank">Transfer Bank</option>
                                    <option value="E-Wallet">E-Wallet (Dana/Ovo)</option>
                                    <option value="Kartu Kredit">Kartu Kredit</option>
                                </select>
                            </div>

                            <div className="flex justify-between items-center py-4 border-t border-white/10">
                                <span className="text-gray-300">Total Harga</span>
                                <span className="text-2xl font-bold text-blue-400">
                                    Rp {totalPrice.toLocaleString('id-ID')}
                                </span>
                            </div>

                            <div className="flex gap-3">
                                <button 
                                    type="button"
                                    onClick={() => navigate('/dashboard')}
                                    className="flex-1 py-3 bg-white/5 hover:bg-white/10 text-gray-300 rounded-xl font-medium transition"
                                >
                                    Batal
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={!startDate || !endDate}
                                    className="flex-[2] py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 text-white rounded-xl font-bold shadow-lg transition"
                                >
                                    Konfirmasi Booking
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}