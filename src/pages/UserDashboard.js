import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/Dashboard.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function UserDashboard({ user }) {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [profile, setProfile] = useState(user);
  const [activeTab, setActiveTab] = useState('bookings');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
    fetchWishlist();
    fetchProfile();
  }, []);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/bookings/my-bookings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBookings(res.data);
    } catch (err) {
      console.error('Failed to fetch bookings', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchWishlist = async () => {
    try {
      const token = localStorage.getItem('token');
      const userRes = await axios.get(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (userRes.data.user.wishlist && userRes.data.user.wishlist.length > 0) {
        const movies = await Promise.all(
          userRes.data.user.wishlist.map(id =>
            axios.get(`${API_URL}/movies/${id}`).then(r => r.data.movie).catch(() => null)
          )
        );
        setWishlist(movies.filter(Boolean));
      }
    } catch (err) {
      console.error('Failed to fetch wishlist', err);
    }
  };

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(res.data.user);
    } catch (err) {
      console.error('Failed to fetch profile', err);
    }
  };

  const removeFromWishlist = async (movieId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_URL}/movies/${movieId}/wishlist`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWishlist(prev => prev.filter(m => m._id !== movieId));
    } catch (err) {
      console.error('Failed to remove from wishlist', err);
    }
  };

  return (
    <div className="dashboard">
      <div className="container">
        <h1>My Dashboard</h1>
        <div className="dashboard-tabs">
          <button
            className={`tab ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            My Bookings
          </button>
          <button
            className={`tab ${activeTab === 'wishlist' ? 'active' : ''}`}
            onClick={() => setActiveTab('wishlist')}
          >
            Wishlist
          </button>
          <button
            className={`tab ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            Profile
          </button>
        </div>

        {activeTab === 'bookings' && (
          <div className="dashboard-content">
            {loading ? (
              <div className="loading">Loading bookings...</div>
            ) : bookings.length === 0 ? (
              <div className="empty-state">No bookings yet</div>
            ) : (
              <div className="bookings-list">
                {bookings.map(booking => (
                  <div key={booking._id} className="booking-card">
                    <div className="booking-info">
                      <h3>{booking.movie?.title}</h3>
                      <p>{booking.theatre?.name}</p>
                      <p>{new Date(booking.show?.showTime).toLocaleString()}</p>
                      <p>Seats: {booking.seats.map(s => `${s.row}-${s.seatNumber}`).join(', ')}</p>
                      <p>Amount: ₹{booking.amount}</p>
                      <p>Status: <span className={`status ${booking.status}`}>{booking.status}</span></p>
                      <p>Ticket: {booking.ticketNumber}</p>
                    </div>
                    {booking.status === 'confirmed' && booking.paymentStatus === 'completed' && (
                      <button className="btn btn-primary">Download Ticket</button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'wishlist' && (
          <div className="dashboard-content">
            {wishlist.length === 0 ? (
              <div className="empty-state">Your wishlist is empty</div>
            ) : (
              <div className="wishlist-grid">
                {wishlist.map(movie => (
                  <div key={movie._id} className="wishlist-item">
                    <img src={movie.posterUrl || '/placeholder.jpg'} alt={movie.title} />
                    <h4>{movie.title}</h4>
                    <button
                      className="btn btn-secondary"
                      onClick={() => removeFromWishlist(movie._id)}
                    >
                      Remove
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={() => navigate(`/movie/${movie._id}`)}
                    >
                      View Details
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="dashboard-content">
            <div className="profile-card">
              <h2>Profile Information</h2>
              <div className="profile-info">
                <div className="profile-item">
                  <label>Name:</label>
                  <span>{profile?.name}</span>
                </div>
                <div className="profile-item">
                  <label>Email:</label>
                  <span>{profile?.email}</span>
                </div>
                <div className="profile-item">
                  <label>Phone:</label>
                  <span>{profile?.phone || 'Not provided'}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

