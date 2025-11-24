import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setMsg('');

    try {
      const res = await api.post('/auth/login', form);
      localStorage.setItem("token", res.data.token);
      navigate('/dashboard');
    } catch (err) {
      setMsg(err.response?.data?.error || "Login failed");
    }
  }

  return (
    <div className="form-container">
      <h2 style={{ marginBottom: "10px" }}>Login</h2>

      <form onSubmit={submit}>

  <input
    className="input-box"
    placeholder="Email"
    type="email"
    value={form.email}
    onChange={(e) => setForm({ ...form, email: e.target.value })}
  />

  <input
    className="input-box"
    placeholder="Password"
    type="password"
    value={form.password}
    onChange={(e) => setForm({ ...form, password: e.target.value })}
  />

  <button className="btn-submit">Login</button>

  <div style={{ marginTop: 8 }}>
    <a href="/forgot-password">Forgot password?</a>
  </div>

  {msg && <div className="error-msg">{msg}</div>}
</form>

    </div>
  );
}
