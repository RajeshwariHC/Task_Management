import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const email = searchParams.get('email') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState('');
  const [ok, setOk] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const verify = async () => {
      if (!token || !email) return;
      try {
        const res = await api.get(`/auth/verify-reset?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`);
        if (res.data?.ok) setOk(true);
        else setMsg('Invalid or expired reset link.');
      } catch (err) {
        setMsg('Invalid or expired reset link.');
      }
    };
    verify();
  }, [token, email]);

  async function submit(e) {
    e.preventDefault();
    setMsg('');
    if (!password || password.length < 6) { setMsg('Password must be >= 6 characters'); return; }
    if (password !== confirm) { setMsg('Passwords do not match'); return; }

    try {
      await api.post('/auth/reset-password', { token, email, password });
      setMsg('Password reset successful. Redirecting to login...');
      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      setMsg(err.response?.data?.error || 'Unable to reset password');
    }
  }

  return (
    <div className="form-container">
      <h2>Reset Password</h2>
      {msg && <div className="error-msg">{msg}</div>}
      {!ok && !msg && <div>Verifying link...</div>}
      {ok && (
        <form onSubmit={submit}>
          <input className="input-box" type="password" placeholder="New password" value={password} onChange={(e)=>setPassword(e.target.value)} />
          <input className="input-box" type="password" placeholder="Confirm password" value={confirm} onChange={(e)=>setConfirm(e.target.value)} />
          <button className="btn-submit">Set new password</button>
        </form>
      )}
    </div>
  );
}
