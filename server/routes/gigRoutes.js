const express = require('express');
const { createGig, getGigs, getMyGigs, updateGig, deleteGig } = require('../controllers/gigController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', getGigs);
router.get('/my', protect, restrictTo('provider'), getMyGigs);
router.post('/', protect, restrictTo('provider'), createGig);
router.put('/:id', protect, restrictTo('provider'), updateGig);
router.delete('/:id', protect, restrictTo('provider'), deleteGig);

module.exports = router;
