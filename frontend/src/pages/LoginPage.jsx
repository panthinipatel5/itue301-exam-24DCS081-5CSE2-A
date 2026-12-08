import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { get_role_home } from '../utils/roleHome';

export default function LoginPage() {
  const [email, set_email] = useState('');
  const [password, set_password] = useState('');
  const [name, set_name] = useState('');
  const [phone, set_phone] = useState('');
  const [role, set_role] = useState('customer');
  const [invite_code, set_invite_code] = useState('');
  const [mode, set_mode] = useState('login');
  const [feedback, set_feedback] = useState('');
  const [feedback_type, set_feedback_type] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const api_url = import.meta.env.VITE_API_URL;

  async function submit(event) {
    event.preventDefault();
    set_feedback('');
    set_feedback_type('');
    try {
      const body = mode === 'register'
        ? { name, email, password, phone, role, invite_code }
        : { email, password };
      const response = await fetch(`${api_url}/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      if (mode === 'register') {
        set_mode('login');
        set_password('');
        set_feedback(`Registration successful for ${role}. Log in to open your ${role} dashboard.`);
        set_feedback_type('success');
      } else {
        login(result.customer, result.token);
        navigate(get_role_home(result.customer.role));
      }
    } catch (request_error) {
      set_feedback(request_error.message);
      set_feedback_type('error');
    }
  }

  function change_mode() {
    set_mode(mode === 'login' ? 'register' : 'login');
    set_feedback('');
    set_feedback_type('');
  }

  return (
    <main className="page narrow">
      <h1>{mode === 'login' ? 'Login' : 'Register'}</h1>
      <form className="form" onSubmit={submit}>
        {mode === 'register' && (
          <>
            <label>Name<input value={name} onChange={event => set_name(event.target.value)} required /></label>
            <label>Phone<input value={phone} onChange={event => set_phone(event.target.value)} /></label>
            <label>Account role
              <select value={role} onChange={event => {
                set_role(event.target.value);
                set_invite_code('');
              }}>
                <option value="customer">Customer</option>
                <option value="agent">Agent</option>
                <option value="admin">Administrator</option>
              </select>
            </label>
            {role !== 'customer' && (
              <label>{role === 'agent' ? 'Agent' : 'Administrator'} invitation code
                <input type="password" value={invite_code}
                  onChange={event => set_invite_code(event.target.value)} required />
              </label>
            )}
          </>
        )}
        <label>Email<input type="email" value={email} onChange={event => set_email(event.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={event => set_password(event.target.value)} required /></label>
        {mode === 'register' && role !== 'customer' && (
          <p className="help_text">Staff roles require an invitation code configured by the administrator.</p>
        )}
        {feedback && <p className={feedback_type}>{feedback}</p>}
        <button className="button" type="submit">{mode === 'login' ? 'Login' : 'Register'}</button>
      </form>
      <button className="text_button" onClick={change_mode}>
        {mode === 'login' ? 'Create a customer account' : 'Back to login'}
      </button>
    </main>
  );
}

