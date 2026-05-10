const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = {};

authMiddleware.verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization token missing' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const secret = process.env.JWT_SECRET || 'cloudgovernance_secret';
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid token user' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token verification failed', error: error.message });
  }
};

authMiddleware.requireManager = (req, res, next) => {
  if (!req.user || (req.user.role !== 'manager' && req.user.role !== 'senior')) {
    return res.status(403).json({ message: 'Manager or Senior access required' });
  }
  next();
};

authMiddleware.requireSenior = (req, res, next) => {
  if (!req.user || req.user.role !== 'senior') {
    return res.status(403).json({ message: 'Senior access required' });
  }
  next();
};

module.exports = authMiddleware;
