const mongoose = require('mongoose');

const gigSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  
  // Pricing
  price: { type: Number, required: true },
  pricingType: { type: String, enum: ['fixed', 'hourly'], default: 'fixed' },
  
  // Category
  category: { type: String, required: true },
  
  // Delivery
  deliveryTime: { type: String, required: true }, // e.g. "2 hours", "Same day"
  
  // Location (Karachi-first)
  city: { type: String, default: 'Karachi' },
  serviceAreas: [{ type: String }],               // List of areas covered e.g. ["DHA", "Clifton"]
  locationCoordinates: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [67.0099, 24.8608] }, // Karachi default
  },

  // Media
  photos: [{ type: String }],

  // Listing type
  isFreeListing: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true },

  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

gigSchema.index({ locationCoordinates: '2dsphere' });

module.exports = mongoose.model('Gig', gigSchema);
