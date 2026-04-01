import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { CheckCircle, Star, MessageSquare } from 'lucide-react';

export default function Confirmation() {
  const navigate = useNavigate();
  const orders = useStore(state => state.orders);
  const updateOrderRating = useStore(state => state.updateOrderRating);
  
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Get the most recent order to display the number
  const latestOrder = orders.find(o => o.timestamp) ? [...orders].sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp))[0] : orders[orders.length - 1];

  useEffect(() => {
    if (!latestOrder) {
      navigate('/');
    }
  }, [latestOrder, navigate]);

  const handleSubmitRating = () => {
    if (rating === 0) return;
    updateOrderRating(latestOrder.id, rating, feedback);
    setSubmitted(true);
  };

  if (!latestOrder) return null;

  return (
    <div className="text-center animate-slide" style={{ marginTop: '5vh', paddingBottom: 40 }}>
      <CheckCircle size={80} color="var(--primary-yellow)" style={{ marginBottom: 24, animation: 'pulseFire 2s infinite' }} />
      <h2 className="text-yellow" style={{ fontSize: '2.5rem' }}>Order Confirmed!</h2>
      <p style={{ color: 'var(--text-muted)' }}>Get ready for the heat.</p>
      
      <div className="glass-card mt-4 mb-4" style={{ padding: 24 }}>
        <h3 className="text-orange mb-1" style={{ fontSize: '1rem' }}>Order Number</h3>
        <div className="fire-text" style={{ fontSize: '4rem', fontFamily: 'var(--font-heading)', color: 'var(--text-main)', lineHeight: 1 }}>
          #{latestOrder.orderNumber}
        </div>
      </div>

      {!submitted ? (
        <div className="glass-card mb-4" style={{ padding: 20 }}>
          <h3 className="text-yellow mb-2">How was your experience?</h3>
          <div className="rating-container" style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 16 }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={36}
                fill={star <= rating ? "var(--primary-yellow)" : "none"}
                color={star <= rating ? "var(--primary-yellow)" : "var(--text-muted)"}
                className={`rating-star ${star <= rating ? 'active' : ''}`}
                onClick={() => setRating(star)}
                style={{ cursor: 'pointer', transition: 'all 0.2s' }}
              />
            ))}
          </div>
          
          <div style={{ position: 'relative' }}>
            <textarea
              placeholder="Any feedback for the spice kitchen?"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(0,0,0,0.2)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 12,
                padding: '12px 12px 12px 40px',
                color: 'var(--text-main)',
                fontFamily: 'inherit',
                minHeight: 80,
                resize: 'none'
              }}
            />
            <MessageSquare size={18} color="var(--text-muted)" style={{ position: 'absolute', left: 12, top: 12 }} />
          </div>
          
          <button 
            className="btn yellow w-full mt-4" 
            onClick={handleSubmitRating}
            disabled={rating === 0}
            style={{ padding: 12 }}
          >
            Submit Feedback
          </button>
        </div>
      ) : (
        <div className="glass-card mb-4 text-center" style={{ padding: 32, border: '2px solid var(--primary-yellow)' }}>
          <Star size={40} color="var(--primary-yellow)" fill="var(--primary-yellow)" style={{ marginBottom: 12 }} />
          <h3 className="text-yellow">Thank You!</h3>
          <p className="text-muted">Your feedback helps us bring more fire!</p>
        </div>
      )}

      <button className="btn primary w-full mt-2" style={{ padding: 16 }} onClick={() => navigate('/')}>
        Start New Order
      </button>
    </div>
  );
}
