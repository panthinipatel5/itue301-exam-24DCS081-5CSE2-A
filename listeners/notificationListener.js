const parcel_events = require('../events/parcelEvents');

parcel_events.on('parcel-booked', (details) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} ${details.trackingId} ${details.customerEmail}`);
    setTimeout(() => {
      try {
        console.log(`[NOTIFY] done ${new Date().toISOString()} ${details.trackingId}`);
      } catch (error) {
        console.error('[NOTIFY] listener error:', error.message);
      }
    }, 2000);
  } catch (error) {
    console.error('[NOTIFY] listener error:', error.message);
  }
});

