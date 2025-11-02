import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import '../Auth/Auth.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function Register({ onRegister }) {
  const [role, setRole] = useState('user');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    theatreName: '',
    theatreAddress: {}
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let res;
      if (role === 'user') {
        res = await axios.post(`${API_URL}/auth/register/user`, {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone
        });
      } else {
        res = await axios.post(`${API_URL}/auth/register/theatre`, {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          theatreName: formData.theatreName,
          theatreAddress: {
            street: formData.theatreAddress.street,
            city: formData.theatreAddress.city,
            state: formData.theatreAddress.state,
            pincode: formData.theatreAddress.pincode
          },
          theatreContact: {
            phone: formData.phone,
            email: formData.email
          }
        });
      }

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('refreshToken', res.data.refreshToken);
      localStorage.setItem('user', JSON.stringify(res.data.user));

      onRegister(res.data.user);

      if (role === 'theatre') {
        alert('Theatre registration submitted. Waiting for admin approval.');
        navigate('/');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>Register</h2>
        {error && <div className="error">{error}</div>}
        
        <div className="role-selector">
          <button
            type="button"
            className={role === 'user' ? 'btn btn-primary' : 'btn btn-secondary'}
            onClick={() => setRole('user')}
          >
            User
          </button>
          <button
            type="button"
            className={role === 'theatre' ? 'btn btn-primary' : 'btn btn-secondary'}
            onClick={() => setRole('theatre')}
          >
            Theatre Owner
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              minLength={6}
            />
          </div>

          {role === 'theatre' && (
            <>
              <div className="form-group">
                <label>Theatre Name</label>
                <input
                  type="text"
                  value={formData.theatreName}
                  onChange={(e) => setFormData({ ...formData, theatreName: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>City</label>
                <input
                  type="text"
                  value={formData.theatreAddress.city || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    theatreAddress: { ...formData.theatreAddress, city: e.target.value }
                  })}
                  required
                />
              </div>
              <div className="form-group">
                <label>State</label>
                <input
                  type="text"
                  value={formData.theatreAddress.state || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    theatreAddress: { ...formData.theatreAddress, state: e.target.value }
                  })}
                />
              </div>
              <div className="form-group">
                <label>Pincode</label>
                <input
                  type="text"
                  value={formData.theatreAddress.pincode || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    theatreAddress: { ...formData.theatreAddress, pincode: e.target.value }
                  })}
                />
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in here</Link>
        </p>
      </div>
    </div>
  );
}
