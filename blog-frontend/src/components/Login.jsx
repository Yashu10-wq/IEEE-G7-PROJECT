import React, { useState } from 'react';
import api from '../api';

const Login = ({ setRoute, setUser }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await api.post('/users/login', { email, password });
      const data = response.data;
      if (!data || !data.token) {
           throw new Error('Login failed. Invalid data received.');
      }

      localStorage.setItem('user', JSON.stringify(data));
      setUser(data);
      setRoute({ page: 'all-blogs' });

    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Could not log in.';
      alert(message);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
       <h1 className="page-title" style={{textAlign: 'center', marginBottom: '3rem', borderBottom: 'none'}}>Sign In</h1>
      <form onSubmit={handleSubmit} className="auth-form">
        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <input type="email" id="email" className='form-control' value={email} onChange={(e) => setEmail(e.target.value)} required disabled={isLoading}/>
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input type="password" id="password" className='form-control' value={password} onChange={(e) => setPassword(e.target.value)} required disabled={isLoading}/>
        </div>
        <button type="submit" className="btn btn-primary" style={{width: '100%', marginTop: '1rem'}} disabled={isLoading}>
             {isLoading ? 'Signing In...' : 'Sign In'}
        </button>
      </form>
      <p className="auth-switch">
        Don't have an account? <span onClick={() => setRoute({ page: 'register' })}>Register Now</span>
      </p>
    </div>
  );
};

export default Login;

