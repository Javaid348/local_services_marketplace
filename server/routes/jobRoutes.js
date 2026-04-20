const express = require('express');
const { 
  createJob, 
  getJobs, 
  getJob, 
  hireProvider, 
  updateJobStatus, 
  getApplicants,
  getRecommendedProviders 
} = require('../controllers/jobController');
const { applyToJob } = require('../controllers/applicationController');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', getJobs);
router.get('/:id', getJob);
router.post('/', protect, restrictTo('customer'), createJob);
router.get('/:id/applicants', protect, restrictTo('customer'), getApplicants);
router.post('/:id/apply', protect, restrictTo('provider'), applyToJob);
router.put('/:id/hire', protect, restrictTo('customer'), hireProvider);
router.put('/:id/status', protect, restrictTo('provider'), updateJobStatus);

module.exports = router;
