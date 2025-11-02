import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/MovieCard.css';

export default function MovieCard({ movie }) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/movie/${movie._id}`);
  };

  return (
    <div className="movie-card" onClick={handleClick}>
      <img
        src={movie.posterUrl || movie.poster || '/placeholder.jpg'}
        alt={movie.title}
        className="movie-card-poster"
        onError={(e) => {
          e.target.src = '/placeholder.jpg';
        }}
      />
      <div className="movie-card-content">
        <h3 className="movie-card-title">{movie.title}</h3>
        <div className="movie-card-info">
          <div className="movie-card-rating">
            ⭐ {movie.rating ? movie.rating.toFixed(1) : 'N/A'}
          </div>
          {movie.genre && movie.genre.length > 0 && (
            <span>{movie.genre[0]}</span>
          )}
        </div>
      </div>
    </div>
  );
}
