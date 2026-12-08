import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  return (
    <nav className="navbar">
      <Link className="brand" to="/">SwiftParcel</Link>
      {token && (
        <div className="nav_links">
          {role === 'customer' && (
            <>
              <Link to="/book">Book Parcel</Link>
              <Link to="/my-parcels">My Parcels</Link>
            </>
          )}
          {role === 'agent' && <Link to="/agent">Agent Dashboard</Link>}
          {role === 'admin' && <Link to="/admin">Admin Dashboard</Link>}
          <span>{customer?.name} ({role})</span>
          <button className="button secondary" onClick={logout}>Logout</button>
        </div>
      )}
    </nav>
  );
}

