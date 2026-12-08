module.exports = function authorize(...allowed_roles) {
  return function (request, response, next) {
    if (!allowed_roles.includes(request.user.role)) {
      return response.status(403).json({ success: false, message: 'Forbidden: insufficient role' });
    }
    next();
  };
};

