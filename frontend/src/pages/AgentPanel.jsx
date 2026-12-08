import React from 'react';
import { useEffect, useState } from 'react';
import HubManagement from '../components/HubManagement';
import { useAuth } from '../context/AuthContext';

const status_flow = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const [parcels, set_parcels] = useState([]);
  const [loading, set_loading] = useState(true);
  const [error, set_error] = useState('');
  const { token } = useAuth();
  const api_url = import.meta.env.VITE_API_URL;

  useEffect(() => {
    async function load_parcels() {
      try {
        const response = await fetch(`${api_url}/parcels`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message);
        set_parcels(result.data);
      } catch (request_error) {
        set_error(request_error.message || 'Unable to load parcels.');
      } finally {
        set_loading(false);
      }
    }
    load_parcels();
  }, [api_url, token]);

  async function advance_status(parcel) {
    const current_index = status_flow.indexOf(parcel.status);
    const next_status = status_flow[current_index + 1];
    if (!next_status) return;

    set_error('');
    try {
      const response = await fetch(`${api_url}/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: next_status })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      set_parcels(current => current.map(item => item._id === result.data._id
        ? { ...item, ...result.data, customerId: item.customerId, originHubId: item.originHubId }
        : item
      ));
    } catch (request_error) {
      set_error(request_error.message || 'Unable to update parcel status.');
    }
  }

  return (
    <main className="page">
      <h1>Agent Dashboard</h1>
      <p>Update parcel progress and manage operational hubs.</p>
      <HubManagement />
      <section className="management_section">
        <h2>Parcel status updates</h2>
        {loading && <p className="loading">Loading parcels…</p>}
        {error && <p className="error">{error}</p>}
        {!loading && !error && parcels.length === 0 && <p>No parcels to update.</p>}
        <div className="grid">
          {parcels.map(parcel => {
            const next_status = status_flow[status_flow.indexOf(parcel.status) + 1];
            return (
              <article className="parcel_card" key={parcel._id}>
                <h3>{parcel.trackingId}</h3>
                <p><strong>Customer:</strong> {parcel.customerId?.name || 'Unknown'}</p>
                <p><strong>Destination:</strong> {parcel.destinationCity}</p>
                <p><strong>Status:</strong> {parcel.status}</p>
                <button className="button" disabled={!next_status} onClick={() => advance_status(parcel)}>
                  {next_status ? `Advance to ${next_status}` : 'No further update'}
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}

