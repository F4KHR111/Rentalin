const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
require('./config/db');

// Load env vars
dotenv.config();

// Init app
const app = express();
const authRoutes = require('./routes/authRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

// Middleware
app.use(cors()); // Agar bisa diakses frontend
app.use(express.json()); // Agar bisa baca data JSON dari request body
app.use(express.urlencoded({ extended: true })); // Agar bisa baca data form
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/bookings', bookingRoutes);

// Test Route (Cek server nyala atau ngga)
app.get('/', (req, res) => {
    res.send('API Rentalin is Running...');
});

// Jalankan Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});