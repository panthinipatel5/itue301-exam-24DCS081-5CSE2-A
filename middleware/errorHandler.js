module.exports = function errorHandler(error, request, response, next) {
  if (error.name === 'ValidationError') {
    return response.status(400).json({
      success: false,
      message: 'Validation failed',
      messages: Object.values(error.errors).map(item => item.message)
    });
  }
  if (error.code === 11000) {
    return response.status(409).json({ success: false, message: 'Duplicate value already exists' });
  }
  if (error.name === 'CastError') {
    return response.status(400).json({ success: false, message: 'Invalid ID format' });
  }
  console.error(error);
  return response.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal server error'
  });
};

