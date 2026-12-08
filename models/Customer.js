const mongoose = require('mongoose');

const customer_schema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'] },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  password: { type: String, required: true, select: false },
  phone: { type: String },
  role: {
    type: String,
    enum: ['customer', 'agent', 'admin'],
    default: 'customer'
  }
}, { timestamps: true });

module.exports = mongoose.model('Customer', customer_schema);

