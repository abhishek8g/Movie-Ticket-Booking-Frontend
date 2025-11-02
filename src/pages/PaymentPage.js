import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/PaymentPage.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function PaymentPage({ user }) {
  const navigate = useNavigate();
  const [bookingData, setBookingData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const data = sessionStorage.getItem('bookingData');
    if (!data) {
      navigate('/');
      return;
    }
    setBookingData(JSON.parse(data));
  }, [navigate]);

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(window.Razorpay);
      script.onerror = () => resolve(null);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    if (!bookingData) return;

    setLoading(true);
    setError('');

    try {
      const razorpay = await loadRazorpay();
      if (!razorpay) {
        setError('Payment gateway failed to load');
        setLoading(false);
        return;
      }

      const token = localStorage.getItem('token');
      
      // Create order
      const orderRes = await axios.post(
        `${API_URL}/payments/create-order`,
        { amount: bookingData.amount },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const options = {
        key: orderRes.data.keyId,
        amount: orderRes.data.amount,
        currency: orderRes.data.currency,
        order_id: orderRes.data.orderId,
        name: 'BookMyShow',
        description: 'Movie Ticket Booking',
        handler: async (response) => {
          try {
            // Verify payment
            const verifyRes = await axios.post(
              `${API_URL}/payments/verify`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                bookingId: null // Will be created after verification
              },
              { headers: { Authorization: `Bearer ${token}` } }
            );

            if (verifyRes.data.success) {
              // Create booking
              const bookingRes = await axios.post(
                `${API_URL}/bookings`,
                {
                  showId: bookingData.showId,
                  seats: bookingData.seats,
                  paymentId: response.razorpay_payment_id,
                  paymentMethod: 'razorpay'
                },
                { headers: { Authorization: `Bearer ${token}` } }
              );

              sessionStorage.removeItem('bookingData');
              alert('Payment successful! Check your email for the ticket.');
              navigate(`/dashboard`);
            }
          } catch (err) {
            setError(err.response?.data?.message || 'Payment verification failed');
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phone || ''
        },
        theme: {
          color: '#C61C22'
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          }
        }
      };

      const paymentObject = new razorpay(options);
      paymentObject.open();
      
      paymentObject.on('payment.failed', (response) => {
        setError('Payment failed. Please try again.');
        setLoading(false);
      });

    } catch (err) {
      setError(err.response?.data?.message || 'Payment initialization failed');
      setLoading(false);
    }
  };

  if (!bookingData) {
    return <div className="loading">Redirecting...</div>;
  }

  return (
    <div className="payment-page">
      <div className="container">
        <h1>Payment</h1>
        <div className="payment-content">
          <div className="payment-summary">
            <h2>Booking Summary</h2>
            <div className="summary-details">
              <div className="summary-item">
                <span>Amount:</span>
                <span>₹{bookingData.amount}</span>
              </div>
              <div className="summary-item">
                <span>Seats:</span>
                <span>{bookingData.seats.length}</span>
              </div>
            </div>
          </div>
          
          {error && <div className="error">{error}</div>}
          
          <div className="payment-actions">
            <button
              className="btn btn-primary"
              onClick={handlePayment}
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Pay ₹' + bookingData.amount}
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => navigate(-1)}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
