import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, set_customer] = useState(() => {
    const saved = localStorage.getItem('swift_customer');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, set_token] = useState(() => localStorage.getItem('swift_token'));
  const role = customer?.role || '';

  function login(customer_data, login_token) {
    set_customer(customer_data);
    set_token(login_token);
    localStorage.setItem('swift_customer', JSON.stringify(customer_data));
    localStorage.setItem('swift_token', login_token);
  }

  function logout() {
    set_customer(null);
    set_token('');
    localStorage.removeItem('swift_customer');
    localStorage.removeItem('swift_token');
  }

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

