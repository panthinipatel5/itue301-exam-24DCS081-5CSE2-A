const mongoose = require('mongoose');

const hub_schema = new mongoose.Schema({
  name: { type: String, required: [true, 'Hub name is required'] },
  city: { type: String, required: [true, 'City is required'] },
  pincode: {
    type: String,
    required: [true, 'Pincode is required'],
    match: [/^\d{6}$/, 'Pincode must contain exactly 6 digits']
  },
  isOperational: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Hub', hub_schema);

