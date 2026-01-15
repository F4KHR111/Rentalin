import { useState } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function AddVehicle() {
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [brand, setBrand] = useState('');
    const [category, setCategory] = useState('mobil'); // Default
    const [transmission, setTransmission] = useState('manual');
    const [price, setPrice] = useState('');
    const [location, setLocation] = useState('');
    const [description, setDescription] = useState('');
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setImage(file);
        setPreview(URL.createObjectURL(file)); // Biar bisa lihat preview foto sebelum upload
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Wajib pakai FormData untuk upload file
        const formData = new FormData();
        formData.append('nama_kendaraan', name);
        formData.append('brand', brand);
        formData.append('kategori', category);
        formData.append('transmisi', transmission);
        formData.append('harga_per_hari', price);
        formData.append('lokasi', location);
        formData.append('deskripsi', description);
        formData.append('gambar', image);

        try {
            await api.post('/vehicles', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert('Kendaraan Berhasil Ditambahkan!');
            navigate('/dashboard');
        } catch (error) {
            alert('Gagal upload: ' + (error.response?.data?.message || 'Error'));
        }
    };

    return (
        <div className="min-h-screen pb-20">
            <Navbar />
            
            <div className="max-w-4xl mx-auto px-4 pt-10">
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl">
                    <h2 className="text-3xl font-bold text-white mb-6">Tambah Armada Baru</h2>
                    
                    <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-8">
                        
                        {/* Kiri: Upload Foto */}
                        <div className="md:w-1/3">
                            <label className="block text-gray-300 text-sm mb-2">Foto Kendaraan</label>
                            <div className="relative w-full h-64 bg-white/5 border-2 border-dashed border-white/20 rounded-2xl overflow-hidden flex items-center justify-center hover:border-blue-500 transition cursor-pointer group">
                                <input 
                                    type="file" 
                                    onChange={handleImageChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                    required 
                                />
                                {preview ? (
                                    <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="text-center p-4">
                                        <p className="text-gray-400 group-hover:text-white transition">Klik untuk upload foto</p>
                                        <span className="text-xs text-gray-500 block mt-2">(JPG/PNG Max 2MB)</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Kanan: Form Input */}
                        <div className="md:w-2/3 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-gray-400">Nama Mobil/Motor</label>
                                    <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-white/5 border border-white/20 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500" placeholder="Contoh: Avanza Veloz" required />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400">Brand</label>
                                    <input type="text" value={brand} onChange={e => setBrand(e.target.value)} className="w-full bg-white/5 border border-white/20 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500" placeholder="Toyota" required />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-gray-400">Kategori</label>
                                    <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-white/5 border border-white/20 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 [&>option]:bg-gray-800">
                                        <option value="mobil">Mobil</option>
                                        <option value="motor">Motor</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400">Transmisi</label>
                                    <select value={transmission} onChange={e => setTransmission(e.target.value)} className="w-full bg-white/5 border border-white/20 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 [&>option]:bg-gray-800">
                                        <option value="manual">Manual</option>
                                        <option value="matic">Matic</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-gray-400">Harga per Hari (Rp)</label>
                                    <input type="number" value={price} onChange={e => setPrice(e.target.value)} className="w-full bg-white/5 border border-white/20 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500" placeholder="350000" required />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400">Lokasi</label>
                                    <input type="text" value={location} onChange={e => setLocation(e.target.value)} className="w-full bg-white/5 border border-white/20 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500" placeholder="Bali" required />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs text-gray-400">Deskripsi</label>
                                <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-white/5 border border-white/20 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 h-24" placeholder="Jelaskan kondisi kendaraan..." required></textarea>
                            </div>

                            <div className="flex justify-end gap-4 pt-4">
                                <button type="button" onClick={() => navigate('/dashboard')} className="px-6 py-2 text-gray-300 hover:text-white transition">Batal</button>
                                <button type="submit" className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-lg shadow-blue-900/50 transition">Simpan Kendaraan</button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}