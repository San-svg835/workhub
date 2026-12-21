import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function extractToken(req) {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    return header.slice(7);
  }
  if (req.cookies?.wh_token) {
    return req.cookies.wh_token;
  }
  return null;
}

export async function protect(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select('-passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Invalid or expired session' });
    }
    if (user.accountStatus === 'suspended') {
      return res.status(403).json({ message: 'Your account has been suspended. Contact support.' });
    }
    if (user.accountStatus === 'rejected') {
      return res.status(403).json({ message: 'Your account application was rejected.' });
    }
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired session' });
  }
}

export async function optionalAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (token) {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.id).select('-passwordHash');
      if (user && user.accountStatus !== 'suspended' && user.accountStatus !== 'rejected') {
        req.user = user;
      }
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: `Access denied. Required role: ${roles.join(' or ')}` });
    }
    next();
  };
}

export function requireActiveAccount(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication required' });
  }
  if (req.user.accountStatus !== 'active') {
    return res.status(403).json({
      message: req.user.accountStatus === 'pending'
        ? 'Your host account is pending admin verification.'
        : 'Your account is not active.'
    });
  }
  next();
}
