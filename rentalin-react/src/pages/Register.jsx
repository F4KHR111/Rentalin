import { useState } from 'react';
import api from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
    const navigate = useNavigate();
    
    // State Form
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [role, setRole] = useState('penyewa'); // Default role

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            await api.post('/auth/register', {
                nama_lengkap: name,
                email: email,
                password: password,
                no_telp: phone,
                role: role
            });
            
            alert('Registrasi Berhasil! Silakan Login.');
            navigate('/login');
        } catch (error) {
            alert('Gagal Daftar: ' + (error.response?.data?.message || 'Error'));
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen relative overflow-hidden py-10">
            {/* Dekorasi Background */}
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-purple-500/30 rounded-full blur-[100px]"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-500/30 rounded-full blur-[100px]"></div>

            {/* KARTU REGISTER KACA */}
            <div className="relative w-full max-w-lg p-8 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl">
                <div className="text-center mb-6">
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-300 to-white">
                        Buat Akun Baru
                    </h1>
                    <p className="text-gray-400 text-sm mt-2">Bergabunglah dengan Rentalin sekarang</p>
                </div>
                
                <form onSubmit={handleRegister} className="space-y-4">
                    
                    {/* Input Nama */}
                    <div>
                        <label className="block mb-1 text-xs font-medium text-gray-300">Nama Lengkap</label>
                        <input 
                            type="text" 
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                            placeholder="Jhon Doe"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        {/* Input Email */}
                        <div>
                            <label className="block mb-1 text-xs font-medium text-gray-300">Email</label>
                            <input 
                                type="email" 
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                placeholder="email@contoh.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        {/* Input No Telp */}
                        <div>
                            <label className="block mb-1 text-xs font-medium text-gray-300">No. WhatsApp</label>
                            <input 
                                type="text" 
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                placeholder="0812..."
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* Input Password */}
                    <div>
                        <label className="block mb-1 text-xs font-medium text-gray-300">Password</label>
                        <input 
                            type="password" 
                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                            placeholder="••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {/* Pilihan Role */}
                    <div>
                        <label className="block mb-1 text-xs font-medium text-gray-300">Daftar Sebagai</label>
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                type="button"
                                onClick={() => setRole('penyewa')}
                                className={`py-3 rounded-xl text-sm font-bold border transition ${role === 'penyewa' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}
                            >
                                👤 Penyewa
                            </button>
                            <button
                                type="button"
                                onClick={() => setRole('penyedia')}
                                className={`py-3 rounded-xl text-sm font-bold border transition ${role === 'penyedia' ? 'bg-green-600 border-green-500 text-white' : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'}`}
                            >
                                🏢 Penyedia Sewa
                            </button>
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        className="w-full py-3 font-bold text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl hover:shadow-lg hover:shadow-purple-500/30 transition transform hover:-translate-y-1 mt-4"
                    >
                        Daftar Sekarang
                    </button>
                </form>

                <p className="mt-6 text-sm text-center text-gray-400">
                    Sudah punya akun? <Link to="/login" className="text-blue-300 hover:text-white transition">Masuk di sini</Link>
                </p>
            </div>
        </div>
    );
}