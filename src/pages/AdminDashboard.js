import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import '../styles/Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const COLORS = ['#C61C22', '#a0161b', '#7a1115', '#5a0d10'];

export default function AdminDashboard({ user }) {
  const [analytics, setAnalytics] = useState(null);
  const [pendingTheatres, setPendingTheatres] = useState([]);
  const [movies, setMovies] = useState([]);
  const [activeTab, setActiveTab] = useState('analytics');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
    fetchPendingTheatres();
    fetchMovies();
  }, [activeTab]);

  const fetchAnalytics = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/admin/analytics?period=month`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAnalytics(res.data);
    } catch (err) {
      console.error('Failed to fetch analytics', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPendingTheatres = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/admin/theatres/pending`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPendingTheatres(res.data);
    } catch (err) {
      console.error('Failed to fetch pending theatres', err);
    }
  };

  const fetchMovies = async () => {
    try {
      const res = await axios.get(`${API_URL}/movies`);
      setMovies(res.data);
    } catch (err) {
      console.error('Failed to fetch movies', err);
    }
  };

  const handleTheatreApproval = async (theatreId, status) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API_URL}/admin/theatres/${theatreId}/approve`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchPendingTheatres();
      fetchAnalytics();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update theatre status');
    }
  };

  const handleDeleteMovie = async (movieId) => {
    if (!window.confirm('Are you sure you want to delete this movie?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/admin/movies/${movieId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchMovies();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete movie');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="container">
        <h1>Admin Dashboard</h1>

        <div className="dashboard-tabs">
          <button
            className={`tab ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            Analytics
          </button>
          <button
            className={`tab ${activeTab === 'theatres' ? 'active' : ''}`}
            onClick={() => setActiveTab('theatres')}
          >
            Theatre Approvals ({pendingTheatres.length})
          </button>
          <button
            className={`tab ${activeTab === 'movies' ? 'active' : ''}`}
            onClick={() => setActiveTab('movies')}
          >
            Manage Movies
          </button>
        </div>

        {activeTab === 'analytics' && analytics && (
          <div className="dashboard-content">
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Users</h3>
                <p>{analytics.totalUsers}</p>
              </div>
              <div className="stat-card">
                <h3>Total Theatres</h3>
                <p>{analytics.totalTheatres}</p>
              </div>
              <div className="stat-card">
                <h3>Total Movies</h3>
                <p>{analytics.totalMovies}</p>
              </div>
              <div className="stat-card">
                <h3>Total Revenue</h3>
                <p>₹{analytics.totalRevenue}</p>
              </div>
              <div className="stat-card">
                <h3>Total Bookings</h3>
                <p>{analytics.totalBookings}</p>
              </div>
            </div>

            <div className="chart-section">
              <h2>Popular Movies</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.popularMovies}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="movieTitle" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#C61C22" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-section">
              <h2>City-wise Revenue</h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.cityStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="revenue" fill="#C61C22" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'theatres' && (
          <div className="dashboard-content">
            {pendingTheatres.length === 0 ? (
              <div className="empty-state">No pending theatres</div>
            ) : (
              <div className="theatres-list">
                {pendingTheatres.map(theatre => (
                  <div key={theatre._id} className="theatre-card">
                    <h3>{theatre.name}</h3>
                    <p>Owner: {theatre.owner?.name} ({theatre.owner?.email})</p>
                    <p>City: {theatre.address?.city}</p>
                    <p>Status: {theatre.status}</p>
                    <div className="theatre-actions">
                      <button
                        className="btn btn-primary"
                        onClick={() => handleTheatreApproval(theatre._id, 'approved')}
                      >
                        Approve
                      </button>
                      <button
                        className="btn btn-secondary"
                        onClick={() => handleTheatreApproval(theatre._id, 'rejected')}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'movies' && (
          <div className="dashboard-content">
            <div className="movies-list">
              {movies.map(movie => (
                <div key={movie._id} className="movie-card-admin">
                  <img src={movie.posterUrl || '/placeholder.jpg'} alt={movie.title} />
                  <div className="movie-info">
                    <h3>{movie.title}</h3>
                    <p>{movie.genre?.join(', ')}</p>
                    <p>Rating: {movie.rating?.toFixed(1) || 'N/A'}</p>
                  </div>
                  <button
                    className="btn btn-secondary"
                    onClick={() => handleDeleteMovie(movie._id)}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

