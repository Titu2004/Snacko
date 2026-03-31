import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, calculateCartTotals } from '../store';
import { ShoppingBag } from 'lucide-react';

export default function Checkout() {
  const navigate = useNavigate();
  const { user, cart, addOrder, clearCart } = useStore();
  const [paymentType, setPaymentType] = useState('QR');

  const { subtotal, discount, total, appliedDiscounts } = calculateCartTotals(cart);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    
    addOrder({
      user,
      items: cart,
      subtotal,
      discount,
      total,
      paymentType
    });
    
    clearCart();
    navigate('/confirmation');
  };

  if (cart.length === 0) {
    return (
      <div className="text-center animate-slide" style={{ marginTop: '20vh' }}>
        <ShoppingBag size={64} color="var(--primary-orange)" style={{ opacity: 0.5 }} />
        <h2 className="text-yellow mt-4">Your bag is empty</h2>
        <button className="btn primary mt-4" onClick={() => navigate('/menu')}>Grab a Snack</button>
      </div>
    );
  }

  return (
    <div className="animate-slide">
      <h2 className="text-yellow mb-4" style={{ fontSize: '2rem' }}>Review & Pay</h2>
      
      <div className="glass-card mb-4" style={{ padding: 16 }}>
        <h3 className="text-orange" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 12, marginBottom: 12 }}>
          Order Items
        </h3>
        
        {cart.map(item => (
          <div key={item.id} className="flex-between mb-2">
            <div>
              <div style={{ fontWeight: 'bold' }}>{item.name}</div>
              {item.details && (
                <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                  {item.details.veggies.join(', ')} <br/>
                  {item.details.sauces.join(', ')}
                </div>
              )}
            </div>
            <div className="text-yellow" style={{ fontWeight: 'bold' }}>₹{item.price}</div>
          </div>
        ))}
        
        <div style={{ marginTop: 16, borderTop: '2px dashed rgba(255,255,255,0.2)', paddingTop: 16 }}>
          <div className="flex-between mb-2">
            <span className="text-muted">Subtotal</span>
            <span>₹{subtotal}</span>
          </div>
          
          {discount > 0 && (
            <div className="flex-between mb-2 text-orange">
              <span>Combo Disounts</span>
              <span>-₹{discount}</span>
            </div>
          )}

          {appliedDiscounts.map((ad, idx) => (
            <div key={idx} className="text-muted" style={{ fontSize: '0.8rem', textAlign: 'right' }}>
              {ad}
            </div>
          ))}
          
          <div className="flex-between mt-4" style={{ fontSize: '1.4rem', fontWeight: 800 }}>
            <span>Total</span>
            <span className="text-yellow">₹{total}</span>
          </div>
        </div>
      </div>

      <div className="glass-card mb-4" style={{ padding: 16 }}>
        <h3 className="text-orange mb-4">Payment Method</h3>
        <div style={{ display: 'flex', gap: 12 }}>
          <button 
            className={`btn ${paymentType === 'QR' ? 'primary' : 'secondary'}`} 
            style={{ flex: 1, padding: 16 }}
            onClick={() => setPaymentType('QR')}
          >
            {/* Replacing Banknotes icon since it might not be exported from lucide-react with that name always, using plain text or a generic icon */}
            <span>QR / UPI</span>
          </button>
          <button 
            className={`btn ${paymentType === 'Cash' ? 'primary' : 'secondary'}`} 
            style={{ flex: 1, padding: 16 }}
            onClick={() => setPaymentType('Cash')}
          >
            <span>CASH</span>
          </button>
        </div>
      </div>

      <button className="btn primary w-full fire-text" style={{ padding: 20, fontSize: '1.4rem' }} onClick={handleCheckout}>
        Confirm & Pay ₹{total}
      </button>
    </div>
  );
}
