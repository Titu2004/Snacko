import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { Coffee, Plus } from 'lucide-react';

const BEVERAGES_LIST = [
  { id: 'coke', name: 'Coke', type: 'beverage', price: 40 },
  { id: 'pepsi', name: 'Pepsi', type: 'beverage', price: 40 },
  { id: 'lemon_soda', name: 'Lemon Soda', type: 'beverage', price: 40 },
  { id: 'blue_lagoon', name: 'Blue Lagoon', type: 'beverage', price: 40 },
  { id: 'aam_panna', name: 'Aam Panna', type: 'beverage', price: 40 }
];

export default function Beverages() {
  const navigate = useNavigate();
  const addToCart = useStore(state => state.addToCart);
  const cart = useStore(state => state.cart);

  return (
    <div className="animate-slide" style={{ paddingBottom: 80 }}>
      <div className="text-center mb-4">
        <h2 className="text-yellow" style={{ fontSize: '2.5rem', marginBottom: 8 }}>Quench It</h2>
        <p className="text-orange" style={{ fontWeight: 800 }}>All Drinks ₹40</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        {BEVERAGES_LIST.map(drink => (
          <div key={drink.id} className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
            <Coffee size={32} color="var(--primary-red)" style={{ marginBottom: 12 }} />
            <h3 style={{ fontSize: '1.2rem', margin: '0 0 4px 0' }}>{drink.name}</h3>
            <p className="text-orange" style={{ fontWeight: 'bold', marginBottom: 12 }}>₹{drink.price}</p>
            
            <button 
              className="btn yellow w-full" 
              style={{ padding: '8px', fontSize: '0.9rem' }}
              onClick={() => addToCart(drink)}
            >
              <Plus size={16} style={{ marginRight: 4 }} /> Add
            </button>
          </div>
        ))}
      </div>

      {cart.length > 0 && (
        <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, padding: 16, background: 'rgba(26,15,10,0.95)', borderTop: '2px solid var(--primary-orange)', zIndex: 40, display: 'flex', justifyContent: 'center' }}>
          <div style={{ maxWidth: 600, width: '100%' }}>
            <button className="btn primary w-full" onClick={() => navigate('/checkout')} style={{ padding: 16, fontSize: '1.2rem' }}>
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
