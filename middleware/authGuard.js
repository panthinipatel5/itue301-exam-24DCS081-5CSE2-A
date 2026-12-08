const jwt = require('jsonwebtoken');

module.exports = function authGuard(request, response, next) {
  const header = request.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return response.status(401).json({ success: false, message: 'Authentication required' });
  }
  try {
    const token = header.slice(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    request.user = { id: decoded.id, role: decoded.role };
    next();
  } catch (error) {
    return response.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

