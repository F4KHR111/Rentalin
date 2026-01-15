const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');

// Semua rute di sini WAJIB login (pakai authMiddleware)
router.use(authMiddleware);

router.post('/', bookingController.createBooking);       // Buat booking
router.get('/my-bookings', bookingController.getMyBookings); // Lihat booking sendiri
router.get('/incoming', bookingController.getIncomingBookings); // Lihat pesanan masuk
router.put('/:id/status', bookingController.updateBookingStatus); // Ubah status
router.get('/stats', bookingController.getDashboardStats); //Rute Statistik
router.get('/providers', bookingController.getAllProviders); // Admin lihat semua penyedia
router.get('/providers/:id', bookingController.getProviderDetail); // Admin intip 1 penyedia
router.get('/availability/:id', bookingController.getVehicleAvailability);

module.exports = router;