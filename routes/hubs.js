const express = require('express');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const hub_cache = new NodeCache({ stdTTL: 60 });
const cache_key = 'hubs:all';

router.get('/', async (request, response, next) => {
  try {
    const cached_hubs = hub_cache.get(cache_key);
    if (cached_hubs) {
      response.set('X-Cache', 'HIT');
      return response.status(200).json({ success: true, data: cached_hubs });
    }
    const hubs = await Hub.find();
    hub_cache.set(cache_key, hubs);
    response.set('X-Cache', 'MISS');
    response.status(200).json({ success: true, data: hubs });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', authGuard, authorize('agent', 'admin'), async (request, response, next) => {
  try {
    const hub = await Hub.findById(request.params.id);
    if (!hub) {
      return response.status(404).json({ success: false, message: 'Hub not found' });
    }
    hub.isOperational = !hub.isOperational;
    await hub.save();
    hub_cache.del(cache_key);
    response.status(200).json({ success: true, data: hub });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

