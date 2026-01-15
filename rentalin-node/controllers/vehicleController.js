const db = require('../config/db');

// 1. Ambil Semua Kendaraan (Public)
exports.getAllVehicles = async (req, res) => {
    try {
        const query = `
            SELECT 
                v.*, 
                u.nama_lengkap as provider_name, 
                COALESCE(AVG(r.rating), 0) as average_rating,
                COUNT(r.id) as review_count
            FROM vehicles v
            LEFT JOIN users u ON v.id_penyedia = u.id  
            LEFT JOIN reviews r ON v.id = r.id_kendaraan
            GROUP BY v.id
        `;
        
        const [rows] = await db.execute(query);
        
        const formatted = rows.map(row => ({
            ...row,
            average_rating: parseFloat(row.average_rating).toFixed(1)
        }));

        res.json(formatted);
    } catch (error) {
        console.error("Error Get Vehicles:", error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// 2. Ambil Detail 1 Kendaraan (Public)
exports.getVehicleById = async (req, res) => {
    const { id } = req.params;
    try {
        const query = `
            SELECT 
                v.*, 
                u.nama_lengkap as provider_name, 
                COALESCE(AVG(r.rating), 0) as average_rating,
                COUNT(r.id) as review_count
            FROM vehicles v
            LEFT JOIN users u ON v.id_penyedia = u.id
            LEFT JOIN reviews r ON v.id = r.id_kendaraan
            WHERE v.id = ?
            GROUP BY v.id
        `;
        const [rows] = await db.execute(query, [id]);

        if (rows.length === 0) return res.status(404).json({ message: 'Kendaraan tidak ditemukan' });

        const vehicle = {
            ...rows[0],
            average_rating: parseFloat(rows[0].average_rating).toFixed(1)
        };

        res.json(vehicle);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// 3. Tambah Kendaraan Baru (Privat: Penyedia) -> FUNGSI INI YANG DIKEMBALIKAN
exports.createVehicle = async (req, res) => {
    const { nama_kendaraan, brand, kategori, transmisi, harga_per_hari, deskripsi } = req.body;
    const gambar_url = req.file ? req.file.filename : null; // Ambil nama file dari middleware upload
    const id_penyedia = req.user.id; // Ambil ID dari token login

    if (!nama_kendaraan || !brand || !harga_per_hari || !gambar_url) {
        return res.status(400).json({ message: 'Mohon lengkapi data dan upload gambar!' });
    }

    try {
        const query = `
            INSERT INTO vehicles 
            (nama_kendaraan, brand, kategori, transmisi, harga_per_hari, deskripsi, gambar_url, id_penyedia) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        await db.execute(query, [
            nama_kendaraan, brand, kategori, transmisi, harga_per_hari, deskripsi, gambar_url, id_penyedia
        ]);

        res.status(201).json({ message: 'Kendaraan berhasil ditambahkan!' });
    } catch (error) {
        console.error("Error Create Vehicle:", error);
        res.status(500).json({ message: 'Gagal menambah kendaraan' });
    }
};

// 4. Ambil Katalog Spesifik Provider (Public)
exports.getProviderCatalog = async (req, res) => {
    const { id } = req.params;
    try {
        const [provider] = await db.execute("SELECT id, nama_lengkap, email FROM users WHERE id = ?", [id]);
        
        if (provider.length === 0) return res.status(404).json({ message: 'Toko tidak ditemukan' });

        const query = `
            SELECT v.*, COALESCE(AVG(r.rating), 0) as average_rating
            FROM vehicles v
            LEFT JOIN reviews r ON v.id = r.id_kendaraan
            WHERE v.id_penyedia = ?
            GROUP BY v.id
        `;
        const [vehicles] = await db.execute(query, [id]);

        const formattedVehicles = vehicles.map(v => ({
            ...v,
            average_rating: parseFloat(v.average_rating).toFixed(1)
        }));

        res.json({
            provider: provider[0],
            vehicles: formattedVehicles
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching catalog' });
    }
};

// 5. Submit Review (Privat: User)
exports.addReview = async (req, res) => {
    const { id_booking, id_kendaraan, rating, komentar } = req.body;
    const id_user = req.user.id;

    try {
        await db.execute(
            "INSERT INTO reviews (id_booking, id_kendaraan, id_user, rating, komentar) VALUES (?, ?, ?, ?, ?)",
            [id_booking, id_kendaraan, id_user, rating, komentar]
        );
        res.status(201).json({ message: 'Rating berhasil dikirim!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Gagal kirim review' });
    }
};