const db = require('../config/db');

// 1. Buat Booking Baru (VERSI FIX STATUS)
exports.createBooking = async (req, res) => {
    try {
        const { id_kendaraan, tanggal_mulai, tanggal_selesai, metode_pembayaran } = req.body;
        
        // Validasi Input
        if (!id_kendaraan || !tanggal_mulai || !tanggal_selesai || !metode_pembayaran) {
            return res.status(400).json({ message: 'Data tidak lengkap!' });
        }

        const id_penyewa = req.user.id;

        // Validasi Tanggal
        const start = new Date(tanggal_mulai);
        const end = new Date(tanggal_selesai);
        if (end <= start) return res.status(400).json({ message: 'Tanggal selesai harus setelah tanggal mulai.' });

        // Cek Ketersediaan
        const checkQuery = `
            SELECT * FROM bookings 
            WHERE id_kendaraan = ? AND status != 'cancelled'
            AND (tanggal_mulai <= ? AND tanggal_selesai >= ?)
        `;
        const [existing] = await db.execute(checkQuery, [id_kendaraan, tanggal_selesai, tanggal_mulai]);
        if (existing.length > 0) return res.status(400).json({ message: 'Kendaraan sibuk di tanggal ini.' });

        // Ambil Harga
        const [veh] = await db.execute('SELECT harga_per_hari FROM vehicles WHERE id = ?', [id_kendaraan]);
        if (veh.length === 0) return res.status(404).json({ message: 'Kendaraan 404' });
        
        const totalHarga = Math.ceil(Math.abs(end - start) / (86400000) || 1) * veh[0].harga_per_hari;

        // --- BAGIAN PENTING: INSERT DENGAN STATUS 'pending' ---
        await db.execute(
            'INSERT INTO bookings (id_penyewa, id_kendaraan, tanggal_mulai, tanggal_selesai, total_harga, metode_pembayaran, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [id_penyewa, id_kendaraan, tanggal_mulai, tanggal_selesai, totalHarga, metode_pembayaran, 'pending']
        );

        res.status(201).json({ message: 'Booking berhasil!' });

    } catch (error) {
        console.error("❌ ERROR CREATE:", error); 
        res.status(500).json({ message: 'Server Error' });
    }
};

// 2. Lihat Riwayat Booking Saya (Untuk User)
exports.getMyBookings = async (req, res) => {
    try {
        const [rows] = await db.execute(
            `SELECT bookings.*, vehicles.nama_kendaraan, vehicles.gambar_url 
             FROM bookings 
             JOIN vehicles ON bookings.id_kendaraan = vehicles.id 
             WHERE bookings.id_penyewa = ? 
             ORDER BY bookings.created_at DESC`,
            [req.user.id]
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Gagal mengambil data booking', error });
    }
};

// 3. UPDATE: Ambil Pesanan Masuk (Hanya untuk mobil milik User yang login)
exports.getIncomingBookings = async (req, res) => {
    try {
        const providerId = req.user.id; // ID User yang sedang login

        // Query JOIN: Hanya ambil booking jika id_penyedia di tabel vehicle cocok dengan yang login
        const query = `
            SELECT bookings.*, 
                    vehicles.nama_kendaraan, 
                    users.nama_lengkap as nama_penyewa,
                    users.email as email_penyewa
             FROM bookings 
             JOIN vehicles ON bookings.id_kendaraan = vehicles.id
             JOIN users ON bookings.id_penyewa = users.id
             WHERE vehicles.id_penyedia = ? 
             ORDER BY bookings.created_at DESC
        `;

        const [rows] = await db.execute(query, [providerId]);
        
        // Jika Admin yang login tapi dia gak punya mobil, hasilnya array kosong [] (Aman)
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Gagal mengambil data pesanan', error });
    }
};

// 4. (BARU) Update Status Booking (Terima/Tolak/Lunas)
exports.updateBookingStatus = async (req, res) => {
    console.log("🔥 Request Update Status:", req.params.id, req.body.status, "Role:", req.user.role); // <--- TAMBAH INI
    const { id } = req.params;
    const { status } = req.body;
    const role = req.user.role; // Ambil role yang login

    try {
        // Validasi Keamanan Sederhana
        // Penyewa cuma boleh ubah status jadi 'paid' (Bayar) atau 'cancelled' (Batal)
        if (role === 'penyewa' && status !== 'paid' && status !== 'cancelled') {
            return res.status(403).json({ message: 'Anda tidak berhak mengubah status ini.' });
        }

        // Jalankan Update
        const query = "UPDATE bookings SET status = ? WHERE id = ?";
        const [result] = await db.execute(query, [status, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Booking tidak ditemukan.' });
        }

        res.json({ message: `Status berhasil diubah menjadi ${status}` });

    } catch (error) {
        console.error("Error Update Status:", error);
        res.status(500).json({ message: 'Gagal update status', error });
    }
};

// 5. UPDATE: Statistik Dashboard + Data Grafik
exports.getDashboardStats = async (req, res) => {
    const userId = req.user.id;
    const role = req.user.role;

    try {
        let revenueQuery, bookingQuery, vehicleQuery, pendingQuery, chartQuery;
        let params = [];

        if (role === 'penyedia') {
            // --- LOGIKA PENYEDIA ---
            
            // 1-4. Statistik Angka (Sama seperti sebelumnya)
            revenueQuery = `
                SELECT SUM(b.total_harga) as total 
                FROM bookings b 
                JOIN vehicles v ON b.id_kendaraan = v.id 
                WHERE b.status IN ('confirmed', 'completed') AND v.id_penyedia = ?`;
            
            bookingQuery = `
                SELECT COUNT(b.id) as count 
                FROM bookings b 
                JOIN vehicles v ON b.id_kendaraan = v.id 
                WHERE v.id_penyedia = ?`;

            vehicleQuery = "SELECT COUNT(*) as count FROM vehicles WHERE id_penyedia = ?";
            
            pendingQuery = `
                SELECT COUNT(b.id) as count 
                FROM bookings b 
                JOIN vehicles v ON b.id_kendaraan = v.id 
                WHERE b.status IN ('pending', 'paid') AND v.id_penyedia = ?`;

            // 5. (BARU) DATA GRAFIK: Pendapatan 6 Bulan Terakhir per Bulan
            chartQuery = `
                SELECT 
                    DATE_FORMAT(b.created_at, '%b') as name, 
                    SUM(b.total_harga) as total
                FROM bookings b
                JOIN vehicles v ON b.id_kendaraan = v.id
                WHERE v.id_penyedia = ? 
                AND b.status IN ('confirmed', 'completed')
                AND b.created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
                GROUP BY YEAR(b.created_at), MONTH(b.created_at)
                ORDER BY b.created_at ASC
            `;

            params = [userId];

            const [inc] = await db.execute(revenueQuery, params);
            const [book] = await db.execute(bookingQuery, params);
            const [veh] = await db.execute(vehicleQuery, params);
            const [pend] = await db.execute(pendingQuery, params);
            
            // Eksekusi Chart Query
            const [chartData] = await db.execute(chartQuery, params);

            return res.json({
                revenue: inc[0].total || 0,
                total_bookings: book[0].count,
                total_vehicles: veh[0].count,
                pending_orders: pend[0].count,
                chart_data: chartData // <--- Kirim ini ke frontend
            });

        } else {
            // --- LOGIKA ADMIN (Global) ---
            const [inc] = await db.execute("SELECT SUM(total_harga) as total FROM bookings WHERE status IN ('confirmed', 'completed')");
            const [book] = await db.execute("SELECT COUNT(*) as count FROM bookings");
            const [veh] = await db.execute("SELECT COUNT(*) as count FROM vehicles");
            const [users] = await db.execute("SELECT COUNT(*) as count FROM users WHERE role = 'penyedia'");

            // Chart Admin
            const [chartData] = await db.execute(`
                SELECT 
                    DATE_FORMAT(created_at, '%b') as name, 
                    SUM(total_harga) as total
                FROM bookings
                WHERE status IN ('confirmed', 'completed')
                AND created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
                GROUP BY YEAR(created_at), MONTH(created_at)
                ORDER BY created_at ASC
            `);

            return res.json({
                revenue: inc[0].total || 0,
                total_bookings: book[0].count,
                total_vehicles: veh[0].count,
                total_providers: users[0].count,
                chart_data: chartData
            });
        }

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Gagal ambil statistik', error });
    }
};

// 6. BARU: Ambil Daftar Semua Penyedia (Khusus Admin)
exports.getAllProviders = async (req, res) => {
    try {
        // Kita ambil data penyedia + ringkasan performa mereka
        const query = `
            SELECT 
                u.id, 
                u.nama_lengkap, 
                u.email,
                u.no_telp,
                (SELECT COUNT(*) FROM vehicles WHERE id_penyedia = u.id) as total_mobil,
                (SELECT COUNT(*) FROM bookings b JOIN vehicles v ON b.id_kendaraan = v.id WHERE v.id_penyedia = u.id) as total_transaksi,
                (SELECT IFNULL(SUM(b.total_harga), 0) FROM bookings b JOIN vehicles v ON b.id_kendaraan = v.id WHERE v.id_penyedia = u.id AND b.status = 'completed') as total_pendapatan
            FROM users u
            WHERE u.role = 'penyedia'
        `;
        const [rows] = await db.execute(query);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Gagal ambil data penyedia', error });
    }
};

// 7. BARU: Ambil Detail 1 Penyedia (Saat Admin klik Card)
exports.getProviderDetail = async (req, res) => {
    const { id } = req.params; // ID Penyedia yang mau diintip
    try {
        // Ambil Mobil dia
        const [vehicles] = await db.execute("SELECT * FROM vehicles WHERE id_penyedia = ?", [id]);
        
        // Ambil Stats dia
        const revenueQuery = `
            SELECT SUM(b.total_harga) as total 
            FROM bookings b JOIN vehicles v ON b.id_kendaraan = v.id 
            WHERE b.status IN ('confirmed', 'completed') AND v.id_penyedia = ?`;
        const [inc] = await db.execute(revenueQuery, [id]);

        const [bookingCount] = await db.execute(
            `SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as success
             FROM bookings b JOIN vehicles v ON b.id_kendaraan = v.id 
             WHERE v.id_penyedia = ?`, [id]
        );

        res.json({
            vehicles,
            stats: {
                revenue: inc[0].total || 0,
                total_bookings: bookingCount[0].total,
                pending: bookingCount[0].pending,
                success: bookingCount[0].success
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error detail provider', error });
    }
}

// 8. (BARU) Cek Tanggal Sibuk untuk Kalender
exports.getVehicleAvailability = async (req, res) => {
    const { id } = req.params; // ID Kendaraan
    try {
        // Ambil semua booking yg statusnya BUKAN cancelled
        const [rows] = await db.execute(
            "SELECT tanggal_mulai, tanggal_selesai FROM bookings WHERE id_kendaraan = ? AND status != 'cancelled'",
            [id]
        );
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching availability' });
    }
};