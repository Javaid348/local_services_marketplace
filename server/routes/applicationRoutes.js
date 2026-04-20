const express = require('express');
const { applyToJob, getJobApplicants, getMyApplications } = require('../controllers/applicationController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const router = express.Router();

router.post('/', protect, restrictTo('provider'), applyToJob);
router.get('/my', protect, restrictTo('provider'), getMyApplications);
router.get('/:jobId/applicants', protect, restrictTo('customer'), getJobApplicants);

module.exports = router;
