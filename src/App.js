import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import './styles/theme.css';
import './styles/App.css';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import MovieDetails from './pages/MovieDetails';
import BookingPage from './pages/BookingPage';
import PaymentPage from './pages/PaymentPage';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import UserDashboard from './pages/UserDashboard';
import TheatreDashboard from './pages/TheatreDashboard';
import AdminDashboard from './pages/AdminDashboard';
import SeatSelection from './pages/SeatSelection';

// Protected Route Component
const ProtectedRoute = ({ children, requiredRole }) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/" />;
  }
  
  return children;
};

export default function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));

  useEffect(() => {
    // Load theme
    const theme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', theme);
    
    // Check token validity on mount
    const token = localStorage.getItem('token');
    if (token && user) {
      // Token exists, user should be logged in
    }
  }, []);

  return (
    <div className="app">
      <Navbar user={user} setUser={setUser} />
      <div className="page-container">
      <Routes>
          <Route path="/" element={<Home user={user} setUser={setUser} />} />
          <Route path="/movie/:id" element={<MovieDetails user={user} />} />
          <Route 
            path="/show/:showId/select-seats" 
            element={
              <ProtectedRoute>
                <SeatSelection user={user} />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/payment" 
            element={
              <ProtectedRoute>
                <PaymentPage user={user} />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute requiredRole="user">
                <UserDashboard user={user} />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/theatre" 
            element={
              <ProtectedRoute requiredRole="theatre">
                <TheatreDashboard user={user} />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard user={user} />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/login" 
            element={!user ? <Login onLogin={(u) => setUser(u)} /> : <Navigate to="/" />} 
          />
          <Route 
            path="/register" 
            element={!user ? <Register onRegister={(u) => setUser(u)} /> : <Navigate to="/" />} 
          />
      </Routes>
      </div>
      <Footer />
    </div>
  );
}
