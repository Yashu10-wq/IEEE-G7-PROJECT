import React, { useState } from 'react';
import api from '../api';

const Register = ({ setRoute }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await api.post('/users/register', { name, email, password });

      if (response.data) {
        alert('Registration successful! Please sign in.');
        setRoute({ page: 'login' });
      } else {
         throw new Error('Registration failed. No data received.');
      }

    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Could not register.';
      alert(message);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <h1 className="page-title" style={{textAlign: 'center', marginBottom: '3rem', borderBottom: 'none'}}>Create Account</h1>
      <form onSubmit={handleSubmit} className="auth-form">
        <div className="form-group">
          <label htmlFor="name">Full Name</label>
          <input type="text" id="name" className='form-control' value={name} onChange={(e) => setName(e.target.value)} required disabled={isLoading}/>
        </div>
        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <input type="email" id="email" className='form-control' value={email} onChange={(e) => setEmail(e.target.value)} required disabled={isLoading}/>
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input type="password" id="password" className='form-control' value={password} onChange={(e) => setPassword(e.target.value)} required disabled={isLoading}/>
        </div>
        <button type="submit" className="btn btn-primary" style={{width: '100%', marginTop: '1rem'}} disabled={isLoading}>
            {isLoading ? 'Creating Account...' : 'Register'}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <span onClick={() => setRoute({ page: 'login' })}>Sign In</span>
      </p>
    </div>
  );
};

export default Register;

