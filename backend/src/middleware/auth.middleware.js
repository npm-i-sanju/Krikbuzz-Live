import jwt from 'jsonwebtoken';

// Token check: login hai ya nahi
export const requireAuth = (req, res, next) => {
  const header = req.headers.authorization || '';
  try {
    req.user = jwt.verify(header.slice(7), process.env.ACCESS_TOKEN_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Log in first' });
  }
};

export const optionalAuth = (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return next();

  try {
    req.user = jwt.verify(header.slice(7), process.env.ACCESS_TOKEN_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Log in first' });
  }
};

// Role check: admin hai ya nahi (requireAuth ke baad lagta hai)
export const requireRole = (role) => (req, res, next) => {
  if (req.user?.role !== role) {
    return res.status(403).json({ message: 'Not allowed' });
  }
  next();
};