const Message = require('../models/Message');

// Get message history for a room
exports.getMessages = async (req, res) => {
  try {
    const { room } = req.params;
    const messages = await Message.find({ room })
      .populate('senderId', 'name')
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Save message (called from Socket.IO)
exports.saveMessage = async (data) => {
  try {
    await Message.create({
      room: data.room,
      senderId: data.senderId,
      senderName: data.senderName,
      message: data.message,
      messageType: data.messageType || 'text',
      imageUrl: data.imageUrl,
      locationData: data.locationData,
    });
  } catch (error) {
    console.error('Error saving message:', error);
  }
};
