import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import '../styles/Home.css';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function Home({ user, setUser }) {
  const [movies, setMovies] = useState([]);
  const [trending, setTrending] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [filters, setFilters] = useState({ genre: '', language: '', city: '', rating: '', sortBy: 'popularity' });
  const [metaFilters, setMetaFilters] = useState({ genres: [], languages: [], cities: [] });
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const city = params.get('city') || '';
    if (city) {
      setFilters(prev => ({ ...prev, city }));
    }
  }, [location.search]);

  useEffect(() => {
    fetchMetaFilters();
    fetchMovies();
    if (user?.role === 'user') {
      fetchRecommendations();
    }
  }, [filters, user]);

  const fetchMetaFilters = async () => {
    try {
      const res = await axios.get(`${API_URL}/movies/meta/filters`);
      setMetaFilters(res.data);
    } catch (err) {
      console.error('Failed to fetch filters', err);
    }
  };

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.city) params.append('city', filters.city);
      if (filters.genre) params.append('genre', filters.genre);
      if (filters.language) params.append('language', filters.language);
      if (filters.rating) params.append('rating', filters.rating);
      if (filters.sortBy) params.append('sortBy', filters.sortBy);

      const res = await axios.get(`${API_URL}/movies?${params}`);
      setMovies(res.data);
      
      // Fetch trending
      if (filters.city) {
        const trendingRes = await axios.get(`${API_URL}/movies/trending/${filters.city}`);
        setTrending(trendingRes.data);
      }
    } catch (err) {
      console.error('Failed to fetch movies', err);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendations = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/movies/recommendations/for-user`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRecommendations(res.data);
    } catch (err) {
      console.error('Failed to fetch recommendations', err);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="home">
      <div className="container">
        {/* Hero Banner */}
        <section className="hero-banner">
          <h1>Book Your Movie Tickets</h1>
          <p>Discover the latest movies and book your seats</p>
        </section>

        {/* Filters */}
        <section className="filters-section">
          <div className="filters">
            <select
              value={filters.city}
              onChange={(e) => handleFilterChange('city', e.target.value)}
              className="filter-select"
            >
              <option value="">All Cities</option>
              {metaFilters.cities.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            <select
              value={filters.genre}
              onChange={(e) => handleFilterChange('genre', e.target.value)}
              className="filter-select"
            >
              <option value="">All Genres</option>
              {metaFilters.genres.map(genre => (
                <option key={genre} value={genre}>{genre}</option>
              ))}
            </select>
            <select
              value={filters.language}
              onChange={(e) => handleFilterChange('language', e.target.value)}
              className="filter-select"
            >
              <option value="">All Languages</option>
              {metaFilters.languages.map(lang => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
            <select
              value={filters.sortBy}
              onChange={(e) => handleFilterChange('sortBy', e.target.value)}
              className="filter-select"
            >
              <option value="popularity">Popularity</option>
              <option value="rating">Rating</option>
              <option value="releaseDate">Release Date</option>
            </select>
          </div>
        </section>

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <section className="recommendations-section">
            <h2 className="section-title">Recommended for You</h2>
            <div className="grid grid-4">
              {recommendations.slice(0, 8).map(movie => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          </section>
        )}

        {/* Trending */}
        {trending.length > 0 && (
          <section className="trending-section">
            <h2 className="section-title">Trending Now</h2>
            <div className="grid grid-4">
              {trending.map(movie => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          </section>
        )}

        {/* All Movies */}
        <section className="movies-section">
          <h2 className="section-title">
            {filters.city ? `Movies in ${filters.city}` : 'All Movies'}
          </h2>
          {loading ? (
            <div className="loading">Loading movies...</div>
          ) : movies.length === 0 ? (
            <div className="error">No movies found</div>
          ) : (
            <div className="grid grid-4">
              {movies.map(movie => (
                <MovieCard key={movie._id} movie={movie} />
              ))}
            </div>
          )}
        </section>
        </div>
    </div>
  );
}
