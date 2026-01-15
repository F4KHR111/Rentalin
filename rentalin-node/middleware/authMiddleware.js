const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    // 1. Ambil token dari Header
    const authHeader = req.headers['authorization'];
    
    // Format token biasanya: "Bearer eyJhbGci..." -> Kita ambil yang belakangnya
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Akses ditolak! Token tidak ada.' });
    }

    try {
        // 2. Verifikasi Token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Simpan data user (id & role) ke request
        next(); // Lanjut ke proses berikutnya (Controller)
    } catch (error) {
        return res.status(403).json({ message: 'Token tidak valid!' });
    }
};