const multer = require('multer');
const path = require('path');

// Atur tempat penyimpanan
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // Gambar disimpan di folder 'uploads'
    },
    filename: (req, file, cb) => {
        // Nama file unik: timestamp + nama asli (contoh: 170889_avanza.jpg)
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

// Filter hanya boleh gambar
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Hanya boleh upload file gambar!'), false);
    }
};

const upload = multer({ storage: storage, fileFilter: fileFilter });

module.exports = upload;