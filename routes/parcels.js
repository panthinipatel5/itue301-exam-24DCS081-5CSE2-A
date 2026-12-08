const express = require('express');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const parcel_events = require('../events/parcelEvents');

const router = express.Router();
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

router.get('/', authGuard, authorize('agent', 'admin'), async (request, response, next) => {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate('customerId', 'name email')
      .populate('originHubId', 'name city');
    response.status(200).json({ success: true, data: parcels });
  } catch (error) {
    next(error);
  }
});

router.post('/', authGuard, authorize('customer', 'agent', 'admin'), validateParcel, async (request, response, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = request.body;
    const origin_hub = await Hub.findById(originHubId);
    if (!origin_hub) {
      return response.status(400).json({ success: false, message: 'Origin hub does not exist' });
    }
    if (!origin_hub.isOperational) {
      return response.status(400).json({ success: false, message: 'Origin hub is not operational' });
    }
    let charge = (50 + 20 * Number(weightKg));
    if (serviceType === 'express') {
      charge = charge * 1.5;
    }
    charge = Math.round(charge);
    const trackingId = `SP${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
    const parcel = await Parcel.create({
      trackingId,
      customerId: request.user.id,
      originHubId: origin_hub._id,
      destinationCity,
      weightKg: Number(weightKg),
      serviceType,
      charge
    });
    const customer = await Customer.findById(request.user.id);
    parcel_events.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer ? customer.email : ''
    });
    response.status(201).json({ success: true, data: parcel });
  } catch (error) {
    next(error);
  }
});

router.get('/my', authGuard, authorize('customer', 'agent', 'admin'), async (request, response, next) => {
  try {
    const parcels = await Parcel.find({ customerId: request.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');
    response.status(200).json({ success: true, data: parcels });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/cancel', authGuard, authorize('customer', 'agent', 'admin'), async (request, response, next) => {
  try {
    const parcel = await Parcel.findById(request.params.id);
    if (!parcel) {
      return response.status(404).json({ success: false, message: 'Parcel not found' });
    }
    if (parcel.customerId.toString() !== request.user.id) {
      return response.status(403).json({ success: false, message: 'You can only cancel your own parcel' });
    }
    if (parcel.status !== 'booked') {
      return response.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    response.status(200).json({ success: true, data: parcel });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', authGuard, authorize('agent'), async (request, response, next) => {
  try {
    const parcel = await Parcel.findById(request.params.id);
    if (!parcel) {
      return response.status(404).json({ success: false, message: 'Parcel not found' });
    }
    const current_index = FLOW.indexOf(parcel.status);
    const next_index = FLOW.indexOf(request.body.status);
    if (current_index === -1 || next_index !== current_index + 1) {
      return response.status(400).json({ success: false, message: 'Status must move forward one step only' });
    }
    parcel.status = request.body.status;
    await parcel.save();
    response.status(200).json({ success: true, data: parcel });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

