const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  room: { type: String, required: true },           // jobId-based room key
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderName: { type: String },                     // Cached for display
  message: { type: String },                        // Text message (optional if image/location)
  messageType: { type: String, enum: ['text', 'image', 'location'], default: 'text' },
  imageUrl: { type: String },                       // For image messages
  locationData: { lat: Number, lng: Number },       // For location share
  isRead: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
