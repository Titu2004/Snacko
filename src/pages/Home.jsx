import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { Flame, Gamepad2 } from 'lucide-react';

export default function Home() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const setUser = useStore(state => state.setUser);
  const orders = useStore(state => state.orders);
  const billBooks = useStore(state => state.billBooks);
  const navigate = useNavigate();

  // Combine active and archived orders to search for history
  const allPastOrders = [...orders, ...billBooks.flatMap(bb => bb.orders)];
  const userHistory = phone ? allPastOrders.filter(o => o.user?.phone === phone) : [];

  const handleStart = (e) => {
    e.preventDefault();
    if (name && phone) {
      setUser({ name, phone });
      navigate('/menu');
    }
  };

  return (
    <div style={{ paddingBottom: 40 }}>
      <div className="glass-card" style={{ marginTop: '5vh' }}>
        <div className="text-center mb-4">
          <Flame size={48} color="var(--primary-orange)" style={{ marginBottom: 16 }} />
          <h2 className="text-yellow" style={{ fontSize: '2rem' }}>Welcome to Snacko!</h2>
          <p style={{ color: 'var(--text-muted)' }}>Spice up your snack game. Enter your details to start your fiery order.</p>
        </div>
        
        <form onSubmit={handleStart}>
          <div className="input-group">
            <label>Your Name</label>
            <input 
              type="text" 
              placeholder="e.g. John Doe"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <label>Phone Number</label>
            <input 
              type="tel" 
              placeholder="e.g. 9876543210"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              required
              pattern="[0-9]{10}"
              title="Please enter a valid 10-digit phone number"
            />
          </div>

          {userHistory.length > 0 && (
            <div className="glass-card" style={{ background: 'rgba(255, 165, 0, 0.1)', borderColor: 'var(--primary-orange)', marginBottom: 20 }}>
              <p className="text-main" style={{ fontSize: '0.9rem', marginBottom: 8 }}>🔥 Hey! We found <strong>{userHistory.length}</strong> previous orders for this number.</p>
              <button 
                type="button" 
                className="btn secondary w-full" 
                style={{ fontSize: '0.85rem' }}
                onClick={() => navigate(`/past-orders/${phone}`)}
              >
                View Previous Orders
              </button>
            </div>
          )}

          <button type="submit" className="btn primary w-full" style={{ marginTop: '0.5rem' }}>
            Ignite Order 🔥
          </button>
        </form>
        
        <div className="text-center mt-4">
          <button className="btn secondary" onClick={() => navigate('/dashboard')} style={{ fontSize: '0.8rem', padding: '6px 12px', border: 'none', background: 'transparent', color: 'var(--text-muted)' }}>
            Owner Login
          </button>
        </div>
      </div>

      {/* Game teaser - encourages checkout */}
      <div className="glass-card mt-4" style={{ 
        background: 'linear-gradient(135deg, rgba(255,91,0,0.05), rgba(215,35,35,0.05))', 
        borderColor: 'rgba(255,178,0,0.3)',
        padding: '16px 20px',
        display: 'flex', alignItems: 'center', gap: 14
      }}>
        <Gamepad2 size={28} color="var(--primary-yellow)" />
        <div>
          <h4 className="text-yellow" style={{ margin: 0, fontSize: '1rem' }}>Play Games at Checkout!</h4>
          <p className="text-muted" style={{ margin: 0, fontSize: '0.75rem' }}>
            Earn points for instant discounts — one free game per order.
          </p>
        </div>
      </div>
    </div>
  );
}
