import React from 'react';
import { useStore, calculateCartTotals } from '../store';
import { X, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function CartModal({ onClose }) {
  const navigate = useNavigate();
  const { cart, removeFromCart } = useStore();
  const { total, subtotal, discount } = calculateCartTotals(cart);

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <div className="cart-overlay animate-slide">
      <div className="cart-modal">
        <div className="flex-between mb-4">
          <h2 className="text-yellow" style={{ fontSize: '2rem' }}>Your Cart</h2>
          <button className="icon-btn" style={{ border: 'none' }} onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="text-center text-muted py-8">
            <p>Your cart is empty.</p>
          </div>
        ) : (
          <div>
            <div style={{ maxHeight: '40vh', overflowY: 'auto' }}>
              {cart.map((item) => (
                <div key={item.id} className="glass-card mb-2" style={{ padding: 12 }}>
                  <div className="flex-between">
                    <div>
                      <div className="text-orange" style={{ fontWeight: 'bold' }}>{item.name}</div>
                      <div className="text-muted" style={{ fontSize: '0.9rem' }}>₹{item.price}</div>
                    </div>
                    <button 
                      className="icon-btn" 
                      style={{ width: 32, height: 32, padding: 4, background: 'var(--primary-red)', border: 'none', color: 'white' }} 
                      onClick={() => removeFromCart(item.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '2px dashed rgba(255,255,255,0.1)', paddingTop: 16, marginTop: 16 }}>
              <div className="flex-between mb-2">
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className="flex-between mb-2 text-orange">
                  <span>Discount</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className="flex-between mb-4" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>
                <span className="text-yellow">Total</span>
                <span className="text-yellow">₹{total}</span>
              </div>

              <button className="btn primary w-full" style={{ padding: 16, fontSize: '1.2rem' }} onClick={handleCheckout}>
                Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
