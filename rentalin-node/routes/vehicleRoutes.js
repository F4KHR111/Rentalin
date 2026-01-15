const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicleController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Route Publik: Bisa diakses siapa saja (tanpa login)
router.get('/', vehicleController.getAllVehicles);
router.get('/:id', vehicleController.getVehicleById);
router.get('/provider/:id', vehicleController.getProviderCatalog); // Halaman Toko
router.post('/review', authMiddleware, vehicleController.addReview); // Submit Rating

// Route Privat: Hanya user login yang bisa tambah kendaraan
// Urutan: Cek Token Dulu -> Proses Upload Gambar -> Masuk Controller
router.post('/', authMiddleware, upload.single('gambar'), vehicleController.createVehicle);

module.exports = router;