const Review = require('../models/Review');
const User = require('../models/User');

exports.addReview = async (req, res) => {
  try {
    const { providerId, rating } = req.body;
    const review = await Review.create({ ...req.body, reviewerId: req.user.id });

    // Update Provider Stats
    const provider = await User.findById(providerId);
    if (provider) {
      const newTotalReviews = provider.totalReviews + 1;
      const newRatingAvg = (provider.ratingAvg * provider.totalReviews + rating) / newTotalReviews;
      
      provider.totalReviews = newTotalReviews;
      provider.ratingAvg = newRatingAvg;
      await provider.save();
    }

    res.status(201).json(review);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.getProviderReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ providerId: req.params.providerId });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
