const passport = require('passport');
const logger = require('../config/logger');

exports.authenticateJWT = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user, info) => {
    if (err) {
      logger.error(`JWT authentication error: ${err.message}`);
      return res.status(500).json({ 
        success: false, 
        message: 'Authentication error' 
      });
    }
    
    if (!user) {
      logger.warn(`Unauthorized access attempt to ${req.originalUrl}`);
      return res.status(401).json({ 
        success: false, 
        message: 'Access denied. Please log in.' 
      });
    }
    
    req.user = user;
    next();
  })(req, res, next);
};

exports.requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ 
      success: false, 
      message: 'Access denied. Please log in.' 
    });
  }
  
  if (req.user.role !== 'admin') {
    logger.warn(`Non-admin user ${req.user.email} attempted to access admin endpoint: ${req.originalUrl}`);
    return res.status(403).json({ 
      success: false, 
      message: 'Access denied. Admin privileges required.' 
    });
  }
  
  next();
};

exports.requireStudent = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ 
      success: false, 
      message: 'Access denied. Please log in.' 
    });
  }
  
  if (req.user.role !== 'student') {
    return res.status(403).json({ 
      success: false, 
      message: 'Access denied. Student privileges required.' 
    });
  }
  
  next();
};

exports.requireSelfOrAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ 
      success: false, 
      message: 'Access denied. Please log in.' 
    });
  }
  
  const isAdmin = req.user.role === 'admin';
  const isSelf = req.user._id.toString() === req.params.userId;
  
  if (!isAdmin && !isSelf) {
    logger.warn(`User ${req.user.email} attempted unauthorized access to user data: ${req.params.userId}`);
    return res.status(403).json({ 
      success: false, 
      message: 'Access denied. You can only access your own data.' 
    });
  }
  
  next();
};