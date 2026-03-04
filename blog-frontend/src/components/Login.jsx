import React, { useState } from 'react';
import api from '../api';
import { GoogleLogin } from '@react-oauth/google';

const Login = ({ setRoute, setUser }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLoginSuccess = (userData) => {
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    setRoute({ page: 'all-blogs' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/users/login', { email, password });
      handleLoginSuccess(res.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Login failed');
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res = await api.post('/users/google', { credential: credentialResponse.credential });
      handleLoginSuccess(res.data);
    } catch (err) {
      console.error('Google Auth Error:', err);
      alert(err.response?.data?.message || 'Google Login failed');
    }
  };

  return (
    <div className="auth-page">
      <div className="split-card login-card">
        <div className="split-left">
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem', letterSpacing: '-0.05em' }}>
            Welcome Back
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.9rem' }}>
            Enter the deep slate layer.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="material-group">
              <label className="material-label">Email</label>
              <input type="email" className="material-input" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div className="material-group">
              <label className="material-label">Password</label>
              <input type="password" className="material-input" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            <button type="submit" className="btn btn-primary btn-block">Log In</button>
          </form>

          {/* Separator */}
          <div style={{ display: 'flex', alignItems: 'center', margin: '1.5rem 0', color: 'var(--text-tertiary)', fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            <div style={{ flex: 1, height: '1px', background: 'var(--glass-border)' }} />
            <span style={{ margin: '0 12px' }}>or</span>
            <div style={{ flex: 1, height: '1px', background: 'var(--glass-border)' }} />
          </div>

          {/* Google Login — Center-piece */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => alert('Google Login Failed')}
              useOneTap
              theme="filled_black"
              shape="pill"
              text="signin_with"
              width="100%"
            />
          </div>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Don't have an account?{' '}
            <span onClick={() => setRoute({ page: 'register' })} style={{ color: 'var(--accent)', cursor: 'pointer', fontWeight: '600' }}>Sign up</span>
          </p>
        </div>
        <div className="split-right" />
      </div>
    </div>
  );
};

export default Login;