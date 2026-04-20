const Gig = require('../models/Gig');
const { io } = require('../server');

// Provider: Create Gig
exports.createGig = async (req, res) => {
  try {
    const gig = await Gig.create({ ...req.body, provider: req.user.id });
    
    // Emit global event for new gig
    io.emit('new_gig_posted', {
      title: gig.title,
      category: gig.category,
      price: gig.price
    });

    res.status(201).json(gig);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Public: Browse gigs (with geo, area, category, price filters)
exports.getGigs = async (req, res) => {
  try {
    const { category, longitude, latitude, radius, minPrice, maxPrice, area, search } = req.query;
    let query = { isActive: true };

    if (category) query.category = category;
    if (area) query.serviceAreas = { $in: [area] };
    if (search) query.title = { $regex: search, $options: 'i' };

    if (longitude && latitude) {
      query.locationCoordinates = {
        $nearSphere: {
          $geometry: { type: "Point", coordinates: [parseFloat(longitude), parseFloat(latitude)] },
          $maxDistance: (parseFloat(radius) || 10) * 1000
        }
      };
    }
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const gigs = await Gig.find(query)
      .populate('provider', 'name ratingAvg verificationStatus serviceAreas')
      .sort({ createdAt: -1 });
    res.json(gigs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Provider: My Gigs
exports.getMyGigs = async (req, res) => {
  try {
    const gigs = await Gig.find({ provider: req.user.id }).sort({ createdAt: -1 });
    res.json(gigs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Provider: Update Gig
exports.updateGig = async (req, res) => {
  try {
    const gig = await Gig.findOneAndUpdate({ _id: req.params.id, provider: req.user.id }, req.body, { new: true });
    if (!gig) return res.status(404).json({ message: 'Gig not found' });
    res.json(gig);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Provider: Delete Gig
exports.deleteGig = async (req, res) => {
  try {
    const gig = await Gig.findOneAndDelete({ _id: req.params.id, provider: req.user.id });
    if (!gig) return res.status(404).json({ message: 'Gig not found' });
    res.json({ message: 'Gig deleted' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
