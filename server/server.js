require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const errorHandler = require('./middleware/errorMiddleware');
const { saveMessage } = require('./controllers/chatController');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
module.exports = { io };

const { limiter } = require('./middleware/rateLimiter');
// ... (existing imports)

// Middleware
app.use(helmet());
app.use(morgan('dev'));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(limiter); // Apply rate limiting to all requests

// Serve static uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Socket.io
io.on('connection', (socket) => {
    console.log('User connected:', socket.id);
    
    socket.on('join_room', (room) => {
        socket.join(room);
    });

    socket.on('join_user', (userId) => {
        socket.join(`user_${userId}`);
        console.log(`User ${userId} joined their notification room`);
    });

    socket.on('send_message', async (data) => {
        await saveMessage({
            room: data.room,
            senderId: data.senderId,
            senderName: data.senderName,
            message: data.message,
            messageType: data.messageType || 'text',
            imageUrl: data.imageUrl,
            locationData: data.locationData,
        });
        socket.to(data.room).emit('receive_message', data);
    });
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/jobs', require('./routes/jobRoutes'));
app.use('/api/gigs', require('./routes/gigRoutes'));
app.use('/api/applications', require('./routes/applicationRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));
app.use('/api/messages', require('./routes/chatRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/services', require('./routes/gigRoutes'));

app.get('/', (req, res) => {
    res.send('API is running...');
});

// Global Error Handler
app.use(errorHandler);

// Database Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/local_services')
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
