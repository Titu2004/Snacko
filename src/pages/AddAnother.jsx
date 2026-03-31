import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, ArrowRight } from 'lucide-react';

export default function AddAnother() {
  const navigate = useNavigate();

  return (
    <div className="glass-card animate-slide" style={{ marginTop: '20vh', textAlign: 'center', padding: '40px 24px' }}>
      <h2 className="text-yellow" style={{ fontSize: '2.4rem', marginBottom: 16 }}>Added! 🔥</h2>
      <p className="text-main" style={{ fontSize: '1.2rem', marginBottom: 32, opacity: 0.9 }}>
        Your Snacko has been tossed into the cart. Would you like to customize another one?
      </p>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <button 
          className="btn primary w-full" 
          style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, fontSize: '1.1rem', padding: '16px' }}
          onClick={() => navigate('/customize')}
        >
          <PlusCircle size={24} />
          Yes, Customize Another Snacko
        </button>
        
        <button 
          className="btn secondary w-full" 
          style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, fontSize: '1.1rem', padding: '16px' }}
          onClick={() => navigate('/beverages')}
        >
          No, Continue to Beverages
          <ArrowRight size={24} />
        </button>
      </div>
    </div>
  );
}
