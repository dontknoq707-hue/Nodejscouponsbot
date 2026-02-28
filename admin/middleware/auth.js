/**
 * Admin Authentication Middleware
 * JWT-based session management for admin panel
 */

import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-in-production';

export function generateToken(adminId, username) {
  return jwt.sign(
    { adminId, username },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

export function authenticateAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.replace('Bearer ', '');

  if (!token) {
    // Check for session cookie
    const cookieToken = req.cookies?.admin_token;
    if (!cookieToken) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    req.admin = verifyToken(cookieToken);
    if (!req.admin) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    return next();
  }

  const admin = verifyToken(token);
  if (!admin) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  req.admin = admin;
  next();
}

export default {
  generateToken,
  verifyToken,
  authenticateAdmin
};
