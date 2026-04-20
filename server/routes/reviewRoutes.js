const express = require('express');
const { addReview, getProviderReviews } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/', protect, addReview);
router.get('/:providerId', getProviderReviews);

module.exports = router;
