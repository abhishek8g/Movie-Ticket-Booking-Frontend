import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import '../styles/Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function TheatreDashboard({ user }) {
  const [theatre, setTheatre] = useState(null);
  const [shows, setShows] = useState([]);
  const [revenue, setRevenue] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newShow, setNewShow] = useState({
    movieId: '',
    screenNumber: 1,
    showTime: '',
    ticketPrice: '',
    premiumPrice: ''
  });
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    fetchTheatre();
    fetchMovies();
  }, []);

  useEffect(() => {
    if (theatre) {
      fetchShows();
      fetchRevenue();
      fetchBookings();
    }
  }, [theatre, activeTab]);

  const fetchTheatre = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/theatres/my/theatre`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTheatre(res.data);
      if (res.data.status !== 'approved') {
        alert('Your theatre is pending approval from admin');
      }
    } catch (err) {
      console.error('Failed to fetch theatre', err);
    } finally {
      setLoading(false);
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

  const fetchShows = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/theatres/${theatre._id}/shows`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShows(res.data);
    } catch (err) {
      console.error('Failed to fetch shows', err);
    }
  };

  const fetchRevenue = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/theatres/${theatre._id}/revenue?period=month`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRevenue(res.data);
    } catch (err) {
      console.error('Failed to fetch revenue', err);
    }
  };

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/theatres/${theatre._id}/bookings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(res.data);
    } catch (err) {
      console.error('Failed to fetch bookings', err);
    }
  };

  const handleCreateShow = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/theatres/${theatre._id}/shows`,
        newShow,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setShowForm(false);
      setNewShow({ movieId: '', screenNumber: 1, showTime: '', ticketPrice: '', premiumPrice: '' });
      fetchShows();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create show');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!theatre) return <div className="error">Theatre not found</div>;

  return (
    <div className="dashboard">
      <div className="container">
        <h1>{theatre.name} - Dashboard</h1>
        {theatre.status !== 'approved' && (
          <div className="warning">
            Your theatre is {theatre.status}. Waiting for admin approval.
          </div>
        )}

        <div className="dashboard-tabs">
          <button
            className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button
            className={`tab ${activeTab === 'shows' ? 'active' : ''}`}
            onClick={() => setActiveTab('shows')}
          >
            Manage Shows
          </button>
          <button
            className={`tab ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            Bookings
          </button>
          <button
            className={`tab ${activeTab === 'revenue' ? 'active' : ''}`}
            onClick={() => setActiveTab('revenue')}
          >
            Revenue
          </button>
        </div>

        {activeTab === 'overview' && revenue && (
          <div className="dashboard-content">
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Total Revenue</h3>
                <p>₹{revenue.totalRevenue}</p>
              </div>
              <div className="stat-card">
                <h3>Total Bookings</h3>
                <p>{revenue.totalBookings}</p>
              </div>
              <div className="stat-card">
                <h3>Total Seats</h3>
                <p>{revenue.totalSeats}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'shows' && (
          <div className="dashboard-content">
            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : 'Add New Show'}
            </button>

            {showForm && (
              <form onSubmit={handleCreateShow} className="show-form">
                <select
                  value={newShow.movieId}
                  onChange={(e) => setNewShow({ ...newShow, movieId: e.target.value })}
                  required
                >
                  <option value="">Select Movie</option>
                  {movies.map(m => (
                    <option key={m._id} value={m._id}>{m.title}</option>
                  ))}
                </select>
                <input
                  type="number"
                  placeholder="Screen Number"
                  value={newShow.screenNumber}
                  onChange={(e) => setNewShow({ ...newShow, screenNumber: parseInt(e.target.value) })}
                  required
                />
                <input
                  type="datetime-local"
                  value={newShow.showTime}
                  onChange={(e) => setNewShow({ ...newShow, showTime: e.target.value })}
                  required
                />
                <input
                  type="number"
                  placeholder="Ticket Price"
                  value={newShow.ticketPrice}
                  onChange={(e) => setNewShow({ ...newShow, ticketPrice: parseFloat(e.target.value) })}
                  required
                />
                <input
                  type="number"
                  placeholder="Premium Price (optional)"
                  value={newShow.premiumPrice}
                  onChange={(e) => setNewShow({ ...newShow, premiumPrice: parseFloat(e.target.value) })}
                />
                <button type="submit" className="btn btn-primary">Create Show</button>
              </form>
            )}

            <div className="shows-list">
              {shows.map(show => (
                <div key={show._id} className="show-card">
                  <h4>{show.movie?.title}</h4>
                  <p>{new Date(show.showTime).toLocaleString()}</p>
                  <p>Screen {show.screenNumber}</p>
                  <p>Price: ₹{show.ticketPrice}</p>
                  <p>Available: {show.availableSeats} seats</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="dashboard-content">
            <div className="bookings-list">
              {bookings.map(booking => (
                <div key={booking._id} className="booking-card">
                  <h4>{booking.movie?.title}</h4>
                  <p>{booking.user?.name}</p>
                  <p>{new Date(booking.show?.showTime).toLocaleString()}</p>
                  <p>Seats: {booking.seats.map(s => `${s.row}-${s.seatNumber}`).join(', ')}</p>
                  <p>Amount: ₹{booking.amount}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'revenue' && revenue && (
          <div className="dashboard-content">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenue.movieStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="movie" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="revenue" fill="#C61C22" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

