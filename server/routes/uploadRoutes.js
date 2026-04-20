const express = require('express');
const router = express.Router();
const { uploadMedia, uploadMultipleMedia, uploadController } = require('../controllers/uploadController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, uploadMedia, uploadController);
router.post('/multiple', protect, uploadMultipleMedia, uploadController);

module.exports = router;
