module.exports = function validateParcel(request, response, next) {
  const { destinationCity, weightKg, serviceType } = request.body;
  if (!destinationCity || typeof destinationCity !== 'string' || !destinationCity.trim()) {
    return response.status(400).json({ success: false, message: 'destinationCity is required' });
  }
  if (typeof Number(weightKg) !== 'number' || Number.isNaN(Number(weightKg)) ||
      Number(weightKg) < 0.1 || Number(weightKg) > 30) {
    return response.status(400).json({ success: false, message: 'weightKg must be a number from 0.1 to 30' });
  }
  if (!['standard', 'express'].includes(serviceType)) {
    return response.status(400).json({ success: false, message: 'serviceType must be standard or express' });
  }
  next();
};

