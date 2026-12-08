require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const auth_routes = require('./routes/auth');
const hub_routes = require('./routes/hubs');
const parcel_routes = require('./routes/parcels');
require('./listeners/notificationListener');

const app = express();
app.use(cors());
app.use(requestLogger);
app.use(express.json());

app.use('/api/v1/auth', auth_routes);
app.use('/api/v1/hubs', hub_routes);
app.use('/api/v1/parcels', parcel_routes);

app.use(notFound);
app.use(errorHandler);

async function start_server() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
  app.listen(process.env.PORT || 5000, () => {
    console.log(`SwiftParcel backend running on port ${process.env.PORT || 5000}`);
  });
}

start_server();

