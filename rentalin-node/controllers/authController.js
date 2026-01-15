const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Fitur Registrasi
exports.register = async (req, res) => {
    // 1. Ambil data dari inputan user (frontend/postman)
    const { nama_lengkap, email, password, role, no_telp } = req.body;

    try {
        // 2. Cek apakah email sudah terdaftar?
        const [rows] = await db.execute('SELECT email FROM users WHERE email = ?', [email]);
        if (rows.length > 0) {
            return res.status(400).json({ message: 'Email sudah terdaftar!' });
        }

        // 3. Enkripsi Password (Biar aman kalau database bocor)
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 4. Masukkan ke Database
        await db.execute(
            'INSERT INTO users (nama_lengkap, email, password_hash, role, no_telp) VALUES (?, ?, ?, ?, ?)',
            [nama_lengkap, email, hashedPassword, role, no_telp]
        );

        res.status(201).json({ message: 'Registrasi berhasil! Silakan login.' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Terjadi kesalahan server', error });
    }
};

// === Fitur Login ===
exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        // 1. Cari user berdasarkan email
        const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Email tidak ditemukan!' });
        }

        const user = rows[0];

        // 2. Cek password (Bandingkan input user vs hash di database)
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: 'Password salah!' });
        }

        // 3. Buat Token JWT (Ini "Tiket" untuk user)
        const token = jwt.sign(
            { id: user.id, role: user.role }, 
            process.env.JWT_SECRET, 
            { expiresIn: '1d' } // Token berlaku 1 hari
        );

        res.json({
            message: 'Login berhasil!',
            token: token,
            user: {
                id: user.id,
                nama: user.nama_lengkap,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Terjadi kesalahan server', error });
    }
};