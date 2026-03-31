import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { CheckCircle } from 'lucide-react';

export default function Confirmation() {
  const navigate = useNavigate();
  const orders = useStore(state => state.orders);
  
  // Get the most recent order to display the number
  const latestOrder = orders[orders.length - 1];

  useEffect(() => {
    if (!latestOrder) {
      navigate('/');
    }
  }, [latestOrder, navigate]);

  if (!latestOrder) return null;

  return (
    <div className="text-center animate-slide" style={{ marginTop: '10vh' }}>
      <CheckCircle size={80} color="var(--primary-yellow)" style={{ marginBottom: 24, animation: 'pulseFire 2s infinite' }} />
      <h2 className="text-yellow" style={{ fontSize: '2.5rem' }}>Order Confirmed!</h2>
      <p style={{ color: 'var(--text-muted)' }}>Get ready for the heat.</p>
      
      <div className="glass-card mt-4 mb-4" style={{ padding: 32 }}>
        <h3 className="text-orange mb-2" style={{ fontSize: '1.2rem' }}>Order Number</h3>
        <div className="fire-text" style={{ fontSize: '4rem', fontFamily: 'var(--font-heading)', color: 'white' }}>
          #{latestOrder.orderNumber}
        </div>
      </div>

      <button className="btn primary w-full mt-4" style={{ padding: 16 }} onClick={() => navigate('/')}>
        Start New Order
      </button>
    </div>
  );
}
