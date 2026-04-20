const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const redis = require('../utils/redisClient');

// --- OTP Helpers ---
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

const sendOTPViaSMS = (phone, otp) => {
  console.log(`[SMS Stub] Sent OTP ${otp} to +92${phone}`);
  return true;
};

// --- Register ---
exports.register = async (req, res) => {
  const { name, email, phone, password, role, ...profileData } = req.body;
  try {
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) return res.status(400).json({ message: 'User already exists with this email or phone' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, phone, password: hashedPassword, role, ...profileData });

    const token = jwt.sign(
      { id: user._id, role: user.role, tokenVersion: user.tokenVersion },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    res.status(201).json({ token, user: { id: user._id, name: user.name, role: user.role, phone: user.phone } });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// --- Login ---
exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { id: user._id, role: user.role, tokenVersion: user.tokenVersion },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    res.json({ token, user: { id: user._id, name: user.name, role: user.role, verificationStatus: user.verificationStatus } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- Send OTP ---
exports.sendOTP = async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ message: 'Phone number is required' });

  const otp = generateOTP();
  // Set in Redis with 5 min TTL
  await redis.set(`otp:${phone}`, otp, 'EX', 300);

  sendOTPViaSMS(phone, otp);
  res.json({ message: `OTP sent to +92${phone}` });
};

// --- Verify OTP ---
exports.verifyOTP = async (req, res) => {
  const { phone, otp } = req.body;
  const storedOTP = await redis.get(`otp:${phone}`);

  if (!storedOTP) return res.status(400).json({ message: 'OTP not found or expired. Please request again.' });
  if (storedOTP !== otp) return res.status(400).json({ message: 'Invalid OTP' });

  await redis.del(`otp:${phone}`);

  // Mark phone as verified in DB
  await User.findOneAndUpdate({ phone }, { phoneVerified: true });
  res.json({ message: 'Phone verified successfully' });
};

// --- Logout All Devices (Token Version Increment) ---
exports.logoutAll = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.id, { $inc: { tokenVersion: 1 } });
    res.json({ message: 'Logged out from all devices successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// --- Get me (for role-based dashboards) ---
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
