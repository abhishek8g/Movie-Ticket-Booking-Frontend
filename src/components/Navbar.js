import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/Navbar.css';

export default function Navbar({ user, setUser }) {
  const [city, setCity] = useState('');
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('refreshToken');
    setUser(null);
    navigate('/');
  }

  function searchCity(e) {
    e.preventDefault();
    navigate(`/?city=${encodeURIComponent(city)}`);
  }

  function toggleTheme() {
    setTheme(theme === 'light' ? 'dark' : 'light');
  }

  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <div>Theatre<span>Time</span></div>
        </Link>
        <form onSubmit={searchCity} className="navbar-search">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Search city (e.g. Mumbai, Delhi)"
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
        <div className="navbar-actions">
          <button className="theme-toggle" onClick={toggleTheme}>
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
          {user ? (
            <div className="navbar-user">
              <span className="navbar-user-name">{user.name}</span>
              {user.role === 'admin' && (
                <Link to="/admin" className="btn btn-secondary">Admin</Link>
              )}
              {user.role === 'theatre' && (
                <Link to="/theatre" className="btn btn-secondary">Dashboard</Link>
              )}
              {user.role === 'user' && (
                <Link to="/dashboard" className="btn btn-secondary">My Bookings</Link>
              )}
              <button onClick={logout} className="btn btn-primary">Logout</button>
            </div>
          ) : (
            <div className="navbar-user">
              <Link to="/login" className="btn btn-secondary">Sign in</Link>
              <Link to="/register" className="btn btn-primary">Register</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
