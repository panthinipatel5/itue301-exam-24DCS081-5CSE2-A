import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

export default function MyParcelsPage() {
  const [parcels, set_parcels] = useState([]);
  const [loading, set_loading] = useState(true);
  const [error, set_error] = useState('');
  const [status_filter, set_status_filter] = useState('All');
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const api_url = import.meta.env.VITE_API_URL;

  useEffect(() => {
    async function load_parcels() {
      try {
        const response = await fetch(`${api_url}/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.status === 401) {
          logout();
          navigate('/');
          return;
        }
        const result = await response.json();
        if (!response.ok) throw new Error(result.message);
        set_parcels(result.data);
      } catch (request_error) {
        set_error('Unable to load your parcels. Please try again.');
      } finally {
        set_loading(false);
      }
    }
    load_parcels();
  }, [api_url, token, logout, navigate]);

  async function onCancel(tracking_id) {
    const parcel = parcels.find(item => item.trackingId === tracking_id);
    if (!parcel) return;
    const response = await fetch(`${api_url}/parcels/${parcel._id}/cancel`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` }
    });
    const result = await response.json();
    if (response.status === 401) {
      logout();
      navigate('/');
      return;
    }
    if (response.ok) {
      set_parcels(current => current.map(item =>
        item._id === result.data._id ? result.data : item
      ));
    }
  }

  const filtered_parcels = status_filter === 'All'
    ? parcels
    : parcels.filter(parcel => parcel.status === status_filter);

  return (
    <main className="page">
      <h1>My Parcels</h1>
      <label className="filter">Status:
        <select value={status_filter} onChange={event => set_status_filter(event.target.value)}>
          <option>All</option>
          <option>booked</option>
          <option>in-transit</option>
          <option>out-for-delivery</option>
          <option>delivered</option>
          <option>cancelled</option>
        </select>
      </label>
      {loading && <p className="loading">Loading parcels…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && filtered_parcels.length === 0 && <p>No parcels found.</p>}
      <section className="grid">
        {filtered_parcels.map(parcel => (
          <ParcelCard
            key={parcel._id}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={onCancel}
          />
        ))}
      </section>
    </main>
  );
}

