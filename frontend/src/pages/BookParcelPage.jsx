import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const [origin_hub_id, set_origin_hub_id] = useState('');
  const [destination_city, set_destination_city] = useState('');
  const [weight_kg, set_weight_kg] = useState('');
  const [service_type, set_service_type] = useState('standard');
  const [hubs, set_hubs] = useState([]);
  const [tracking_id, set_tracking_id] = useState('');
  const [error, set_error] = useState('');
  const { token } = useAuth();
  const api_url = import.meta.env.VITE_API_URL;
  const numeric_weight = Number(weight_kg) || 0;
  let estimate = 50 + 20 * numeric_weight;
  if (service_type === 'express') estimate = estimate * 1.5;
  estimate = Math.round(estimate);

  useEffect(() => {
    fetch(`${api_url}/hubs`)
      .then(response => response.json())
      .then(result => set_hubs(result.data || []))
      .catch(() => set_error('Unable to load hubs.'));
  }, [api_url]);

  async function book_parcel(event) {
    event.preventDefault();
    set_error('');
    set_tracking_id('');
    try {
      const response = await fetch(`${api_url}/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          originHubId: origin_hub_id,
          destinationCity: destination_city,
          weightKg: Number(weight_kg),
          serviceType: service_type
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      set_tracking_id(result.data.trackingId);
      set_destination_city('');
      set_weight_kg('');
    } catch (request_error) {
      set_error(request_error.message);
    }
  }

  return (
    <main className="page narrow">
      <h1>Book a Parcel</h1>
      <form className="form" onSubmit={book_parcel}>
        <label>Origin Hub
          <select value={origin_hub_id} onChange={event => set_origin_hub_id(event.target.value)} required>
            <option value="">Select hub</option>
            {hubs.filter(hub => hub.isOperational).map(hub => (
              <option key={hub._id} value={hub._id}>{hub.name} - {hub.city}</option>
            ))}
          </select>
        </label>
        <label>Destination City
          <input value={destination_city} onChange={event => set_destination_city(event.target.value)} required />
        </label>
        <label>Weight (kg)
          <input type="number" min="0.1" max="30" step="0.1" value={weight_kg}
            onChange={event => set_weight_kg(event.target.value)} required />
        </label>
        <label>Service Type
          <select value={service_type} onChange={event => set_service_type(event.target.value)}>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>
        </label>
        <p className="estimate">Estimated charge: ₹{estimate}</p>
        {error && <p className="error">{error}</p>}
        {tracking_id && <p className="success">Parcel booked! Tracking ID: <strong>{tracking_id}</strong></p>}
        <button className="button" type="submit">Book Parcel</button>
      </form>
    </main>
  );
}

