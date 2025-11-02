import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/MovieDetails.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function MovieDetails({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedCity, setSelectedCity] = useState('');
  const [loading, setLoading] = useState(true);
  const [inWishlist, setInWishlist] = useState(false);

  useEffect(() => {
    fetchMovieDetails();
    if (user) {
      checkWishlist();
    }
  }, [id, selectedDate, selectedCity, user]);

  const fetchMovieDetails = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedCity) params.append('city', selectedCity);
      if (selectedDate) params.append('date', selectedDate);
      
      const res = await axios.get(`${API_URL}/movies/${id}?${params}`);
      setMovie(res.data.movie);
      setShows(res.data.shows || []);
      setReviews(res.data.reviews || []);
    } catch (err) {
      console.error('Failed to fetch movie details', err);
    } finally {
      setLoading(false);
    }
  };

  const checkWishlist = async () => {
    try {
      const token = localStorage.getItem('token');
      const userData = JSON.parse(localStorage.getItem('user'));
      if (userData?.wishlist?.includes(id)) {
        setInWishlist(true);
      }
    } catch (err) {
      console.error('Failed to check wishlist', err);
    }
  };

  const toggleWishlist = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (inWishlist) {
        await axios.delete(`${API_URL}/movies/${id}/wishlist`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setInWishlist(false);
      } else {
        await axios.post(`${API_URL}/movies/${id}/wishlist`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setInWishlist(true);
      }
    } catch (err) {
      console.error('Failed to toggle wishlist', err);
    }
  };

  const handleBookShow = (showId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate(`/show/${showId}/select-seats`);
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!movie) return <div className="error">Movie not found</div>;

  const availableDates = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    availableDates.push(date);
  }

  return (
    <div className="movie-details">
      <div className="container">
        <div className="movie-header">
          <img src={movie.posterUrl || '/placeholder.jpg'} alt={movie.title} className="movie-poster" />
          <div className="movie-info">
            <h1>{movie.title}</h1>
            <div className="movie-meta">
              <span>⭐ {movie.rating?.toFixed(1) || 'N/A'}</span>
              <span>{movie.duration} min</span>
              <span>{movie.genre?.join(', ')}</span>
              <span>{movie.language?.join(', ')}</span>
            </div>
            <p className="movie-description">{movie.description}</p>
            {movie.cast && movie.cast.length > 0 && (
              <div className="movie-cast">
                <strong>Cast:</strong> {movie.cast.join(', ')}
              </div>
            )}
            {movie.director && (
              <div className="movie-director">
                <strong>Director:</strong> {movie.director}
              </div>
            )}
            <div className="movie-actions">
              <button className="btn btn-primary" onClick={toggleWishlist}>
                {inWishlist ? '❤️ Remove from Wishlist' : '🤍 Add to Wishlist'}
              </button>
              {movie.trailerUrl && (
                <a href={movie.trailerUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                  Watch Trailer
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="shows-section">
          <h2>Select Show</h2>
          <div className="date-selector">
            {availableDates.map(date => {
              const dateStr = date.toISOString().split('T')[0];
              const isSelected = selectedDate === dateStr;
              return (
                <button
                  key={dateStr}
                  className={`date-btn ${isSelected ? 'active' : ''}`}
                  onClick={() => setSelectedDate(dateStr)}
                >
                  <div>{date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                  <div>{date.getDate()}</div>
                </button>
              );
            })}
          </div>

          {shows.length === 0 ? (
            <div className="no-shows">No shows available for selected date</div>
          ) : (
            <div className="shows-list">
              {shows.map(show => (
                <div key={show._id} className="show-card">
                  <div className="show-info">
                    <div className="show-time">
                      {new Date(show.showTime).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                    <div className="show-details">
                      <div className="theatre-name">{show.theatre?.name}</div>
                      <div className="screen-info">Screen {show.screenNumber}</div>
                      <div className="price-info">
                        ₹{show.ticketPrice} {show.premiumPrice && `(Premium: ₹${show.premiumPrice})`}
                      </div>
                    </div>
                  </div>
                  <button
                    className="btn btn-primary"
                    onClick={() => handleBookShow(show._id)}
                    disabled={show.status !== 'active'}
                  >
                    {show.status === 'active' ? 'Book Now' : show.status}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {reviews.length > 0 && (
          <div className="reviews-section">
            <h2>Reviews</h2>
            <div className="reviews-list">
              {reviews.map(review => (
                <div key={review._id} className="review-card">
                  <div className="review-header">
                    <strong>{review.user?.name || 'Anonymous'}</strong>
                    <span className="review-rating">⭐ {review.rating}</span>
                  </div>
                  {review.comment && <p className="review-comment">{review.comment}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
