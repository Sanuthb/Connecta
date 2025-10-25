import jwt from 'jsonwebtoken';
import { getUserByEmail } from '../controllers/AuthController.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Get user from token
    const user = await getUserByEmail(decoded.email);
    if (!user) {
      return res.status(403).json({ error: 'User not found' });
    }

    req.user = {
      userId: user._id,
      id: user._id,
      email: user.email,
      name: user.name
    };
    
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

export const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await getUserByEmail(decoded.email);
    
    if (user) {
      req.user = {
        userId: user._id,
        id: user._id,
        email: user.email,
        name: user.name
      };
    } else {
      req.user = null;
    }
  } catch (err) {
    req.user = null;
  }
  
  next();
};
