import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Coffee, Tag } from 'lucide-react';

const OFFERS = [
  { title: "Double Trouble", desc: "2 Snackos + 2 Drinks", original: 220, total: 190, save: 30 },
  { title: "Snackos For All", desc: "2 Snackos + 1 Drink", original: 170, total: 150, save: 20 },
  { title: "More to Chug", desc: "1 Snacko + 2 Drinks", original: 160, total: 140, save: 20 },
  { title: "Trio Quench", desc: "Any 3 Beverages", original: 150, total: 100, save: 50 },
  { title: "Snack & Sip", desc: "1 Snacko + 1 Drink", original: 110, total: 100, save: 10 },
];

export default function Menu() {
  const navigate = useNavigate();
  const scrollRef = useRef(null);

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    let animationId;
    let scrollPos = 0;

    const scroll = () => {
      scrollPos += 0.8; // Adjust speed here
      if (scrollPos >= scrollContainer.scrollWidth / 2) {
        scrollPos = 0;
      }
      scrollContainer.scrollLeft = scrollPos;
      animationId = requestAnimationFrame(scroll);
    };

    animationId = requestAnimationFrame(scroll);
    return () => cancelAnimationFrame(animationId);
  }, []);

  // Double the offers to create a seamless loop
  const doubledOffers = [...OFFERS, ...OFFERS];

  return (
    <div className="animate-slide">
      <div className="text-center mb-4">
        <h2 className="text-yellow" style={{ fontSize: '2.5rem', marginBottom: 8 }}>Hungry?</h2>
        <p>Pick your path</p>
      </div>

      <div 
        ref={scrollRef}
        style={{ 
          display: 'flex', 
          gap: 16, 
          overflowX: 'hidden', 
          paddingBottom: 16, 
          marginBottom: 24, 
          padding: '0 4px',
          whiteSpace: 'nowrap',
          maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)',
          WebkitMaskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)'
        }}
      >
        {doubledOffers.map((offer, idx) => (
          <div key={idx} className="glass-card" style={{ minWidth: 220, flexShrink: 0, padding: 16, border: '1px solid var(--primary-orange)' }}>
            <Tag size={24} color="var(--primary-yellow)" />
            <h3 style={{ marginTop: 12, color: 'var(--primary-yellow)' }}>{offer.title} 🔥</h3>
            <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: 8 }}>{offer.desc}</p>
            <div style={{ marginBottom: 4 }}>
              <span className="text-muted" style={{ textDecoration: 'line-through', marginRight: 8 }}>₹{offer.original}</span>
              <span className="text-yellow" style={{ fontSize: '1.4rem', fontWeight: 800 }}>₹{offer.total}</span>
            </div>
            <div className="text-orange" style={{ fontWeight: 'bold' }}>Save ₹{offer.save}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <button 
          className="btn primary w-full" 
          style={{ padding: '24px', fontSize: '1.4rem', justifyContent: 'flex-start', border: '2px solid rgba(255, 255, 255, 0.1)' }}
          onClick={() => navigate('/customize')}
        >
          <ShoppingBag size={28} style={{ marginRight: 16 }} />
          <span>Build a Snacko</span>
        </button>
        
        <button 
          className="btn yellow w-full" 
          style={{ padding: '24px', fontSize: '1.4rem', justifyContent: 'flex-start' }}
          onClick={() => navigate('/beverages')}
        >
          <Coffee size={28} style={{ marginRight: 16 }} />
          <span>Beverages</span>
        </button>
      </div>
    </div>
  );
}
