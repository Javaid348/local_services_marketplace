const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  
  // Budget
  budgetType: { type: String, enum: ['fixed', 'range'], default: 'fixed' },
  budget: { type: Number, required: true },          // Fixed amount OR minimum
  budgetMax: { type: Number },                       // Used when budgetType='range'
  
  // Urgency / Timeline
  urgency: { type: String, enum: ['asap', 'today', 'within_2_days', 'flexible'], default: 'today' },

  // Categories (multi-select)
  categories: [{ type: String }],
  
  // Contact
  contactPreference: { type: String, enum: ['chat_only', 'phone_shared'], default: 'chat_only' },
  
  // Photos (Max 3 for MVP)
  photos: [{ type: String }],

  // Location (Karachi-first)
  city: { type: String, default: 'Karachi' },
  area: { type: String, required: true }, // e.g. "Gulshan-e-Iqbal Block 3"
  exactAddress: { type: String },
  locationCoordinates: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [67.0099, 24.8608] }, // Karachi default
  },

  // Visibility
  visibility: { type: String, enum: ['public', 'private'], default: 'public' },
  expiresAt: { type: Date, default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }, // Auto 7 days
  
  // Relationships
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedProvider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  
  // Lifecycle
  status: { 
    type: String, 
    enum: ['open', 'hired', 'on_the_way', 'started', 'completed', 'cancelled'], 
    default: 'open' 
  },
  escrowStatus: { type: String, enum: ['unfunded', 'funded', 'released', 'refunded'], default: 'unfunded' },
}, { timestamps: true });

jobSchema.index({ locationCoordinates: '2dsphere' });

module.exports = mongoose.model('Job', jobSchema);
