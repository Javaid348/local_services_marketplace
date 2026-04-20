const Application = require('../models/Application');
const Job = require('../models/Job');
const { io } = require('../server');

exports.applyToJob = async (req, res) => {
  try {
    const application = await Application.create({ ...req.body, freelancer: req.user.id });
    
    // Notify the customer who posted the job
    const job = await Job.findById(req.body.job).populate('postedBy');
    if (job && job.postedBy) {
      io.to(`user_${job.postedBy._id}`).emit('notification', {
        message: `New application for your job: ${job.title}`,
        type: 'application',
        jobId: job._id
      });
    }

    res.status(201).json(application);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getJobApplicants = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (job.postedBy.toString() !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized' });
    }
    const applicants = await Application.find({ job: req.params.jobId }).populate('freelancer', 'name email');
    res.json(applicants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ freelancer: req.user.id })
      .populate('job', 'title status budget area');
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
