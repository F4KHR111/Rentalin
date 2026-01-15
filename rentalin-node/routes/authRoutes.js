const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Definisikan rute: POST /api/auth/register
router.post('/register', authController.register);

// Route Login
router.post('/login', authController.login);

module.exports = router;