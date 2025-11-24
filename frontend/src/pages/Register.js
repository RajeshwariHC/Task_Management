import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setMsg('');

    try {
      await api.post('/auth/register', form);
      setMsg("Registration successful! Redirecting...");
      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      setMsg(err.response?.data?.error || "Registration failed");
    }
  }

  return (
    <div className="form-container">
      <h2 style={{ marginBottom: "10px" }}>Register</h2>

      <form onSubmit={submit}>

        <input
          className="input-box"
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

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

        <button className="btn-submit">Register</button>

        {msg && <div className="success-msg">{msg}</div>}
      </form>
    </div>
  );
}
