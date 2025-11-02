import React, {useState} from 'react';
export default function AdminPanel(){
  const [title,setTitle]=useState('');
  const [city,setCity]=useState('Guntur');
  const [price,setPrice]=useState(150);
  const [showTimes,setShowTimes]=useState('10:00,14:00,18:00');
  async function create(e){
    e.preventDefault();
    const token = localStorage.getItem('token');
    if(!token) return alert('Login as admin required');
    const res = await fetch('http://localhost:5000/api/movies',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({ title, city, price, showTimes: showTimes.split(',').map(s=>s.trim()), poster:'/placeholder.jpg' })});
    const d = await res.json();
    if(d._id) { alert('Movie created'); setTitle(''); } else alert(d.message || 'Failed');
  }
  return (
    <div className='min-h-screen bg-gray-100 p-6'>
      <div className='max-w-2xl mx-auto bg-white p-6 rounded shadow'>
        <h2 className='text-xl font-bold mb-4'>Admin - Create Movie</h2>
        <form onSubmit={create} className='space-y-3'>
          <input value={title} onChange={e=>setTitle(e.target.value)} placeholder='Title' className='w-full p-2 border rounded'/>
          <input value={city} onChange={e=>setCity(e.target.value)} placeholder='City' className='w-full p-2 border rounded'/>
          <input value={price} onChange={e=>setPrice(e.target.value)} placeholder='Price' className='w-full p-2 border rounded'/>
          <input value={showTimes} onChange={e=>setShowTimes(e.target.value)} placeholder='Showtimes (comma separated)' className='w-full p-2 border rounded'/>
          <button className='px-4 py-2 bg-red-600 text-white rounded'>Create</button>
        </form>
        <div className='mt-4 text-sm text-gray-500'>Note: Use a user promoted to admin (via backend /api/auth/make-admin with ADMIN_SECRET) to create movies.</div>
      </div>
    </div>
  );
}
