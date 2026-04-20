const Job = require('../models/Job');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const { io } = require('../server');

// Create Job
exports.createJob = async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, postedBy: req.user.id });
    
    // Notify all users in the "job_feed" room or just emit a global event
    io.emit('new_job_posted', {
      title: job.title,
      area: job.area,
      category: job.categories[0]
    });

    res.status(201).json(job);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get Jobs (with geo, area, category, urgency filters)
exports.getJobs = async (req, res) => {
  try {
    const { longitude, latitude, radius, area, category, urgency, status, minBudget, maxBudget } = req.query;
    let query = { status: status || 'open', visibility: 'public' };

    if (longitude && latitude) {
      query.locationCoordinates = {
        $nearSphere: {
          $geometry: { type: "Point", coordinates: [parseFloat(longitude), parseFloat(latitude)] },
          $maxDistance: (parseFloat(radius) || 10) * 1000
        }
      };
    }
    if (area) query.area = { $regex: area, $options: 'i' };
    if (category) query.categories = category;
    if (urgency) query.urgency = urgency;

    if (minBudget || maxBudget) {
      query.budget = {};
      if (minBudget) query.budget.$gte = Number(minBudget);
      if (maxBudget) query.budget.$lte = Number(maxBudget);
    }

    const jobs = await Job.find(query)
      .populate('postedBy', 'name ratingAvg verificationStatus')
      .sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get single Job
exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('postedBy', 'name phone ratingAvg verificationStatus')
      .populate('assignedProvider', 'name ratingAvg verificationStatus');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Hire Provider
exports.hireProvider = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job || job.postedBy.toString() !== req.user.id)
      return res.status(401).json({ message: 'Not authorized' });
    job.assignedProvider = req.body.providerId;
    job.status = 'hired';
    job.escrowStatus = 'funded';
    await job.save();

    // Notify Provider
    io.to(`user_${req.body.providerId}`).emit('notification', {
      message: `You have been hired for: ${job.title}!`,
      type: 'hired',
      jobId: job._id
    });

    res.json(job);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update Job Status (Provider)
exports.updateJobStatus = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job || job.assignedProvider?.toString() !== req.user.id)
      return res.status(401).json({ message: 'Not authorized' });

    const { status } = req.body;
    job.status = status;

    // Notify Customer
    io.to(`user_${job.postedBy}`).emit('notification', {
      message: `Job "${job.title}" status updated to: ${status.replace(/_/g, ' ')}`,
      type: 'status_update',
      jobId: job._id
    });

    if (status === 'completed') {
      job.escrowStatus = 'released';
      const transaction = await Transaction.create({
        jobId: job._id,
        paymentAmount: job.budget,
        commissionAmount: job.budget * 0.15,
        providerEarnings: job.budget * 0.85,
        status: 'completed'
      });
      const provider = await User.findById(job.assignedProvider);
      provider.walletBalance += transaction.providerEarnings;
      await provider.save();
    }
    await job.save();
    res.json(job);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get applicants for a job (sorted by rating, distance, price)
exports.getApplicants = async (req, res) => {
  try {
    const { sort } = req.query; // 'rating', 'price', 'time'
    const Application = require('../models/Application');
    const job = await Job.findById(req.params.id);
    if (!job || job.postedBy.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not authorized' });

    let applicants = await Application.find({ job: req.params.id, status: 'pending' })
      .populate('freelancer', 'name ratingAvg verificationStatus locationCoordinates cnicNumber');

    if (sort === 'price') applicants.sort((a, b) => a.proposedPrice - b.proposedPrice);
    else if (sort === 'rating') applicants.sort((a, b) => b.freelancer.ratingAvg - a.freelancer.ratingAvg);

    res.json(applicants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Bonus: AI-based provider suggestions
exports.getRecommendedProviders = async (req, res) => {
  try {
    const { category, area } = req.query;
    const query = { role: 'provider', verificationStatus: 'verified' };
    if (category) query.skills = { $in: [category] };

    const providers = await User.find(query)
      .select('name ratingAvg totalReviews skills bio location')
      .sort({ ratingAvg: -1 })
      .limit(5);

    res.json(providers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
