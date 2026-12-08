import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function HubManagement() {
  const [hubs, set_hubs] = useState([]);
  const [error, set_error] = useState('');
  const { token } = useAuth();
  const api_url = import.meta.env.VITE_API_URL;

  useEffect(() => {
    async function load_hubs() {
      try {
        const response = await fetch(`${api_url}/hubs`);
        const result = await response.json();
        if (!response.ok) throw new Error(result.message);
        set_hubs(result.data);
      } catch (request_error) {
        set_error(request_error.message || 'Unable to load hubs.');
      }
    }
    load_hubs();
  }, [api_url]);

  async function toggle_hub(hub_id) {
    set_error('');
    try {
      const response = await fetch(`${api_url}/hubs/${hub_id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      set_hubs(current => current.map(hub => hub._id === result.data._id ? result.data : hub));
    } catch (request_error) {
      set_error(request_error.message || 'Unable to update hub status.');
    }
  }

  return (
    <section className="management_section">
      <h2>Hub operations</h2>
      {error && <p className="error">{error}</p>}
      {hubs.length === 0 && !error && <p className="loading">Loading hubs…</p>}
      <div className="hub_list">
        {hubs.map(hub => (
          <article className="hub_row" key={hub._id}>
            <div>
              <h3>{hub.name}</h3>
              <p>{hub.city} · {hub.pincode}</p>
              <span className={hub.isOperational ? 'status green' : 'status grey'}>
                {hub.isOperational ? 'Operational' : 'Not operational'}
              </span>
            </div>
            <button className="button secondary" onClick={() => toggle_hub(hub._id)}>
              Set {hub.isOperational ? 'not operational' : 'operational'}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
