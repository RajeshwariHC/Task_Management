import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setMsg('');
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMsg(res.data?.message || 'Check your email for reset instructions.');
    } catch (err) {
      setMsg(err.response?.data?.error || 'Error sending reset email');
    }
  }

  return (
    <div className="form-container">
      <h2>Forgot Password</h2>
      <form onSubmit={submit}>
        <input
          className="input-box"
          placeholder="Your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button className="btn-submit">Send reset link</button>
      </form>

      {msg && <div style={{ marginTop: 12 }}>{msg}</div>}
    </div>
  );
}
