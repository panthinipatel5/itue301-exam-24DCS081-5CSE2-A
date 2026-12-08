require('dotenv').config();
const mongoose = require('mongoose');
const Hub = require('./models/Hub');

async function seed_hubs() {
  await mongoose.connect(process.env.MONGO_URI);
  await Hub.deleteMany({});
  await Hub.insertMany([
    { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
    { name: 'Vadodara Hub', city: 'Vadodara', pincode: '390001', isOperational: true },
    { name: 'Surat Service Hub', city: 'Surat', pincode: '395001', isOperational: false }
  ]);
  console.log('Seeded 3 hubs');
  await mongoose.disconnect();
}

seed_hubs().catch(error => {
  console.error(error);
  process.exit(1);
});
