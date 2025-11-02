import React, {useEffect, useState} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
export default function BookingPage(){
  const { id } = useParams();
  const [movie,setMovie]=useState(null);
  const [seats,setSeats]=useState([]);
  const [bookedSeats,setBookedSeats]=useState([]);
  const [showTime,setShowTime]=useState('');
  const nav = useNavigate();
  useEffect(()=>{ 
    fetch('http://localhost:5000/api/movies/'+id).then(r=>r.json()).then(setMovie).catch(()=>{}); 
  },[id]);
  useEffect(()=>{
    if(!showTime) return;
    fetch('http://localhost:5000/api/bookings/booked-seats?movieId='+id+'&showTime='+encodeURIComponent(showTime))
      .then(r=>r.json()).then(d=>setBookedSeats(d.bookedSeats||[])).catch(()=>setBookedSeats([]));
  },[showTime,id]);
  function toggleSeat(n){ if(bookedSeats.includes(n)) return; setSeats(s=> s.includes(n) ? s.filter(x=>x!==n) : [...s,n]); }
  function proceedToPayment(){
    if(seats.length===0) return alert('Select seats first');
    // send selection to payment page via state in URL (simple)
    const params = new URLSearchParams({ movieId: id, seats: seats.join(','), showTime, amount: (movie.price||100)*seats.length });
    nav('/payment?' + params.toString());
  }
  if(!movie) return <div className='p-8'>Loading...</div>;
  const totalSeats = Math.min(movie.totalSeats||40,40);
  return (
    <div className='min-h-screen bg-gray-100'>
      <div className='max-w-4xl mx-auto p-6'>
        <div className='bg-white rounded-lg shadow p-6'>
          <h2 className='text-2xl font-bold'>Book: {movie.title}</h2>
          <div className='mt-4'>Showtimes: {movie.showTimes?.map(s=> <button key={s} onClick={()=>setShowTime(s)} className={'px-3 py-1 mr-2 rounded border ' + (showTime===s?'bg-red-600 text-white':'') }>{s}</button>)}</div>
          <div className='mt-4'>Select seats:</div>
          <div className='mt-3 grid grid-cols-8 gap-2'>{Array.from({length: totalSeats}, (_,i)=> i+1).map(n=>{
            const isBooked = bookedSeats.includes(n);
            return (<button key={n} onClick={()=>toggleSeat(n)} className={'px-2 py-1 rounded text-sm '+(isBooked?'bg-gray-400 text-white line-through': seats.includes(n)?'bg-red-600 text-white':'bg-gray-200')}>{n}</button>)
          })}</div>
          <div className='mt-4 flex items-center justify-between'>
            <div>Selected: {seats.join(', ') || 'None'}</div>
            <div><button onClick={proceedToPayment} className='px-4 py-2 bg-red-600 text-white rounded'>Proceed to Payment</button></div>
          </div>
          <div className='mt-2 text-sm text-gray-500'>Note: Booking will use current time as booking time and seats already booked for this showtime are disabled.</div>
        </div>
      </div>
    </div>
  );
}
