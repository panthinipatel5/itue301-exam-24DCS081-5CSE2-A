import React from 'react';

export default function ParcelCard({
  trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel
}) {
  const color_map = {
    booked: 'blue',
    'in-transit': 'orange',
    'out-for-delivery': 'purple',
    delivered: 'green',
    cancelled: 'grey'
  };

  return (
    <article className="parcel_card">
      <div className="card_header">
        <h3>{trackingId}</h3>
        <div>
          {serviceType === 'express' && <span className="express_tag">EXPRESS</span>}
          <span className={`status ${color_map[status]}`}>{status}</span>
        </div>
      </div>
      <p><strong>Destination:</strong> {destinationCity}</p>
      <p><strong>Weight:</strong> {weightKg} kg</p>
      <p><strong>Service:</strong> {serviceType}</p>
      <p><strong>Charge:</strong> ₹{charge}</p>
      {status === 'booked' && (
        <button className="button danger" onClick={() => onCancel(trackingId)}>
          Cancel
        </button>
      )}
    </article>
  );
}

