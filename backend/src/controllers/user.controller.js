import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { User } from '../models/user.model.js';

// JWT ke liye sha256 sahi hai; bcrypt sirf 72 bytes dekhta hai
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
const isText = (v) => typeof v === 'string' && v.trim().length > 0;

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const getBearerToken = (req) => {
  const header = req.headers.authorization;
  return header?.startsWith('Bearer ') ? header.slice(7).trim() : null;
};

const issueTokens = async (user) => {
  const token = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();
  user.refreshToken = hashToken(refreshToken);
  await user.save();
  return { token, refreshToken };
};

export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body ?? {};
    if (!isText(name) || !isText(email) || typeof password !== 'string') {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }
    // role body se nahi liya jaata, isliye hamesha 'fan'
    const user = await User.create({ name: name.trim(), email: email.trim(), password });
    const tokens = await issueTokens(user);
    return res.status(201).json({ user: publicUser(user), ...tokens });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Email already registered' });
    if (error.name === 'ValidationError') return res.status(400).json({ message: 'Check your name, email and password' });
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    if (!isText(email) || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    const ok = user && (await user.isPasswordCorrect(password));
    if (!ok) return res.status(401).json({ message: 'Invalid email or password' });

    const tokens = await issueTokens(user);
    return res.status(200).json({ user: publicUser(user), ...tokens });
  } catch (error) {
    next(error);
  }
};

export const refreshAccessToken = async (req, res, next) => {
  try {
    const refreshToken = req.body?.refreshToken || getBearerToken(req);
    if (typeof refreshToken !== 'string' || !refreshToken) {
      return res.status(401).json({ message: 'Refresh token is required' });
    }
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    } catch {
      return res.status(401).json({ message: 'Invalid or expired refresh token' });
    }
    const user = await User.findById(decoded._id).select('+refreshToken');
    if (!user?.refreshToken || user.refreshToken !== hashToken(refreshToken)) {
      return res.status(401).json({ message: 'Refresh token is invalid or revoked' });
    }
    return res.status(200).json(await issueTokens(user));
  } catch (error) {
    next(error);
  }
};

export const logoutUser = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });
    return res.status(200).json({ message: 'Logout successful' });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    return res.status(200).json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
};