const express = require('express');
const { protect, restrictTo } = require('../middleware/authMiddleware');
const User = require('../models/User');
const Job = require('../models/Job');
const Gig = require('../models/Gig');
const Report = require('../models/Report');
const router = express.Router();

router.use(protect, restrictTo('admin'));

// Manage Users
router.get('/users', async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
});

router.put('/users/:id/verify', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role !== 'provider') return res.status(404).json({ message: 'Provider not found' });
  user.verificationStatus = 'verified';
  await user.save();
  res.json({ message: 'User verified successfully', user });
});

// Suspend user (by changing their role or deleting them)
router.delete('/users/:id', async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User removed' });
});

// Content Moderation
router.delete('/jobs/:id', async (req, res) => {
  await Job.findByIdAndDelete(req.params.id);
  res.json({ message: 'Job strictly deleted' });
});
router.delete('/gigs/:id', async (req, res) => {
  await Gig.findByIdAndDelete(req.params.id);
  res.json({ message: 'Gig strictly deleted' });
});

// Reports view
router.get('/reports', async (req, res) => {
  const reports = await Report.find().populate('reporterId', 'name email');
  res.json(reports);
});

module.exports = router;
