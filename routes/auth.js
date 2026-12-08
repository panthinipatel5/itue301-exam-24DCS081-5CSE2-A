const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const router = express.Router();

router.post('/register', async (request, response, next) => {
  try {
    const { name, email, password, phone } = request.body;
    const role = request.body.role || 'customer';
    const invite_code = request.body.invite_code;

    if (
      typeof name !== 'string' || !name.trim() ||
      typeof email !== 'string' || !email.trim() ||
      typeof password !== 'string' || !password
    ) {
      return response.status(400).json({ success: false, message: 'Name, email and password are required' });
    }
    if (!['customer', 'agent', 'admin'].includes(role)) {
      return response.status(400).json({ success: false, message: 'Select a valid account role' });
    }

    if (role !== 'customer') {
      const code_setting = role === 'agent' ? 'AGENT_SIGNUP_CODE' : 'ADMIN_SIGNUP_CODE';
      const expected_code = process.env[code_setting];
      if (!expected_code) {
        return response.status(503).json({
          success: false,
          message: `${role} registration is not configured. Set ${code_setting} in backend/.env.`
        });
      }
      if (typeof invite_code !== 'string' || invite_code !== expected_code) {
        return response.status(403).json({ success: false, message: `A valid ${role} invitation code is required` });
      }
    }

    const hashed_password = await bcrypt.hash(password, 10);
    const customer = await Customer.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: hashed_password,
      phone,
      role
    });
    response.status(201).json({
      success: true,
      customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role }
    });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (request, response, next) => {
  try {
    const { email, password } = request.body;
    if (typeof email !== 'string' || typeof password !== 'string') {
      return response.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const customer = await Customer.findOne({ email: email.toLowerCase() }).select('+password');
    if (!customer) {
      return response.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    const password_ok = await bcrypt.compare(password, customer.password);
    if (!password_ok) {
      return response.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    const token = jwt.sign(
      { id: customer._id.toString(), role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    response.status(200).json({
      success: true,
      token,
      customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

