import React, { useState } from 'react';
import api from '../api';

const Register = ({ setRoute }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/register', { name, email, password });
      alert('Registration successful!');
      setRoute({ page: 'login' });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="auth-page">
      <div className="split-card register-card">
        <div className="split-left">
          <h1 style={{ fontSize: '2rem', marginBottom: '0.75rem', letterSpacing: '-0.05em' }}>
            Join the Constellation
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.7' }}>
            Create your account and start publishing in a space that feels alive.
          </p>
        </div>
        <div className="split-right">
          <form onSubmit={handleSubmit}>
            <div className="material-group">
              <label className="material-label">Name</label>
              <input type="text" className="material-input" value={name} onChange={e => setName(e.target.value)} placeholder="Your full name" required />
            </div>
            <div className="material-group">
              <label className="material-label">Email</label>
              <input type="email" className="material-input" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div className="material-group">
              <label className="material-label">Password</label>
              <input type="password" className="material-input" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            <button type="submit" className="btn btn-accent btn-block">Create Account</button>
          </form>
          <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Already a member?{' '}
            <span onClick={() => setRoute({ page: 'login' })} style={{ color: 'var(--accent)', cursor: 'pointer', fontWeight: '600' }}>Log in</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;