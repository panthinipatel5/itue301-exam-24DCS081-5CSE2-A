import React from 'react';
import HubManagement from '../components/HubManagement';

export default function AdminPanel() {
  return (
    <main className="page">
      <h1>Administrator Dashboard</h1>
      <p>Manage hub operations for the SwiftParcel service.</p>
      <HubManagement />
    </main>
  );
}
