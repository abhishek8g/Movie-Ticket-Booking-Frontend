import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/SeatSelection.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export default function SeatSelection({ user }) {
  const { showId } = useParams();
  const navigate = useNavigate();
  const [show, setShow] = useState(null);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [lockedSeats, setLockedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lockTimer, setLockTimer] = useState(null);

  useEffect(() => {
    fetchShowDetails();
    fetchBookedSeats();
    const interval = setInterval(fetchBookedSeats, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, [showId]);

  useEffect(() => {
    if (selectedSeats.length > 0) {
      lockSeats();
    }
    return () => {
      if (lockTimer) clearTimeout(lockTimer);
    };
  }, [selectedSeats]);

  const fetchShowDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      // Find show by ID - need to search through all theatres or use a shows endpoint
      // For now, let's use a workaround - search shows by ID
      const theatresRes = await axios.get(`${API_URL}/theatres`);
      for (const theatre of theatresRes.data) {
        const showsRes = await axios.get(`${API_URL}/theatres/${theatre._id}/shows`);
        const show = showsRes.data.find(s => s._id === showId);
        if (show) {
          const theatreRes = await axios.get(`${API_URL}/theatres/${show.theatre}`);
          setShow({ ...show, theatreData: theatreRes.data });
          break;
        }
      }
    } catch (err) {
      console.error('Failed to fetch show', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchBookedSeats = async () => {
    try {
      const res = await axios.get(`${API_URL}/bookings/booked-seats?showId=${showId}`);
      setBookedSeats(res.data.bookedSeats || []);
      setLockedSeats(res.data.lockedSeats || []);
    } catch (err) {
      console.error('Failed to fetch booked seats', err);
    }
  };

  const lockSeats = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_URL}/bookings/lock-seats`,
        {
          showId,
          seats: selectedSeats.map(s => ({ row: s.row, seatNumber: s.seatNumber }))
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (err) {
      console.error('Failed to lock seats', err);
    }
  };

  const handleSeatClick = (row, seatNumber) => {
    const seatKey = `${row}-${seatNumber}`;
    const isBooked = bookedSeats.some(s => `${s.row}-${s.seatNumber}` === seatKey);
    const isLocked = lockedSeats.some(l => l.seatNumber === seatNumber);
    const isSelected = selectedSeats.some(s => s.row === row && s.seatNumber === seatNumber);

    if (isBooked || isLocked) return;

    if (isSelected) {
      setSelectedSeats(prev => prev.filter(s => !(s.row === row && s.seatNumber === seatNumber)));
    } else {
      setSelectedSeats(prev => [...prev, { row, seatNumber, isPremium: false }]);
    }
  };

  const calculateTotal = () => {
    if (!show) return 0;
    return selectedSeats.reduce((total, seat) => {
      const price = seat.isPremium ? (show.premiumPrice || show.ticketPrice * 1.5) : show.ticketPrice;
      return total + price;
    }, 0);
  };

  const handleProceed = () => {
    if (selectedSeats.length === 0) {
      alert('Please select at least one seat');
      return;
    }
    
    const bookingData = {
      showId,
      seats: selectedSeats,
      amount: calculateTotal()
    };
    
    sessionStorage.setItem('bookingData', JSON.stringify(bookingData));
    navigate('/payment');
  };

  if (loading || !show) return <div className="loading">Loading seat layout...</div>;

  const screen = show.theatreData?.screens?.find(s => s.screenNumber === show.screenNumber);
  const rows = screen?.seatLayout?.rows || 10;
  const seatsPerRow = screen?.seatLayout?.seatsPerRow || 10;
  const premiumRows = screen?.seatLayout?.premiumRows || [];

  return (
    <div className="seat-selection">
      <div className="container">
        <h1>Select Your Seats</h1>
        <div className="seat-selection-content">
          <div className="seat-map-container">
            <div className="screen-indicator">Screen</div>
            <div className="seat-map">
              {Array.from({ length: rows }).map((_, rowIndex) => {
                const rowLabel = String.fromCharCode(65 + rowIndex);
                const isPremiumRow = premiumRows.includes(rowIndex + 1);
                
                return (
                  <div key={rowIndex} className="seat-row">
                    <div className="row-label">{rowLabel}</div>
                    <div className="seats-in-row">
                      {Array.from({ length: seatsPerRow }).map((_, seatIndex) => {
                        const seatNumber = seatIndex + 1;
                        const seatKey = `${rowIndex + 1}-${seatNumber}`;
                        const isBooked = bookedSeats.some(s => `${s.row}-${s.seatNumber}` === seatKey);
                        const isLocked = lockedSeats.some(l => l.seatNumber === seatNumber);
                        const isSelected = selectedSeats.some(s => s.row === rowIndex + 1 && s.seatNumber === seatNumber);
                        const isPremium = isPremiumRow;

                        let seatClass = 'seat';
                        if (isBooked) seatClass += ' booked';
                        else if (isLocked) seatClass += ' locked';
                        else if (isSelected) seatClass += ' selected';
                        else if (isPremium) seatClass += ' premium';

                        return (
                          <button
                            key={seatIndex}
                            className={seatClass}
                            onClick={() => handleSeatClick(rowIndex + 1, seatNumber)}
                            disabled={isBooked || isLocked}
                          >
                            {seatNumber}
                          </button>
                        );
                      })}
                    </div>
                    <div className="row-label">{rowLabel}</div>
                  </div>
                );
              })}
            </div>
            <div className="seat-legend">
              <div className="legend-item">
                <div className="seat available"></div>
                <span>Available</span>
              </div>
              <div className="legend-item">
                <div className="seat premium"></div>
                <span>Premium</span>
              </div>
              <div className="legend-item">
                <div className="seat selected"></div>
                <span>Selected</span>
              </div>
              <div className="legend-item">
                <div className="seat booked"></div>
                <span>Booked</span>
              </div>
              <div className="legend-item">
                <div className="seat locked"></div>
                <span>Locked</span>
              </div>
            </div>
          </div>
          <div className="booking-summary">
            <h2>Booking Summary</h2>
            <div className="summary-info">
              <div className="summary-item">
                <span>Movie:</span>
                <span>{show.movie?.title}</span>
              </div>
              <div className="summary-item">
                <span>Theatre:</span>
                <span>{show.theatreData?.name}</span>
              </div>
              <div className="summary-item">
                <span>Show Time:</span>
                <span>{new Date(show.showTime).toLocaleString()}</span>
              </div>
              <div className="summary-item">
                <span>Selected Seats:</span>
                <span>{selectedSeats.length > 0 ? selectedSeats.map(s => `${String.fromCharCode(64 + s.row)}${s.seatNumber}`).join(', ') : 'None'}</span>
              </div>
              <div className="summary-item total">
                <span>Total Amount:</span>
                <span>₹{calculateTotal()}</span>
              </div>
            </div>
            <button className="btn btn-primary" onClick={handleProceed} disabled={selectedSeats.length === 0}>
              Proceed to Payment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

