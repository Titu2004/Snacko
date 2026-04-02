import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, calculateCartTotals } from '../store';
import { ShoppingBag, Coins } from 'lucide-react';
import CheckoutGames from '../components/CheckoutGames';

export default function Checkout() {
  const navigate = useNavigate();
  const { user, cart, addOrder, clearCart, addPoints, usePoints } = useStore();
  const [paymentType, setPaymentType] = useState('QR');
  const [usePointsDiscount, setUsePointsDiscount] = useState(false);
  const [gamePlayed, setGamePlayed] = useState(false);
  const [gamePoints, setGamePoints] = useState(0);

  // Auto-apply earned game points + existing points if toggled
  const availablePoints = (user.points || 0) + gamePoints;
  const redeemedPoints = usePointsDiscount ? availablePoints : gamePoints; // game points always apply
  const { subtotal, discount, pointDiscount, total, appliedDiscounts } = calculateCartTotals(cart, redeemedPoints);

  const handleGamePoints = (pts) => {
    setGamePoints(pts);
    setGamePlayed(true);
    useStore.getState().setHasPlayedGame(true);
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    
    // Add game points to store, then deduct what was used
    if (gamePoints > 0) addPoints(gamePoints);
    
    const totalRedeemed = redeemedPoints;
    const pointsActuallyUsed = Math.round(pointDiscount * 5); // convert ₹ back to points
    if (pointsActuallyUsed > 0) usePoints(pointsActuallyUsed);

    addOrder({
      user,
      items: cart,
      subtotal,
      discount: discount + pointDiscount,
      total,
      paymentType,
      redeemedPoints: pointsActuallyUsed,
      gamePointsEarned: gamePoints
    });
    
    clearCart();
    useStore.getState().setHasPlayedGame(false);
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
    <div className="animate-slide" style={{ paddingBottom: 100 }}>
      <h2 className="text-yellow mb-4" style={{ fontSize: '2rem' }}>Review & Pay</h2>
      
      {/* === GAME SECTION (only if not played yet) === */}
      {!gamePlayed && (
        <CheckoutGames onPointsEarned={handleGamePoints} />
      )}

      {/* === GAME RESULT SUMMARY (after playing) === */}
      {gamePlayed && gamePoints > 0 && (
        <div className="glass-card mb-4" style={{ 
          padding: '14px 20px', borderColor: 'var(--primary-yellow)', borderWidth: 2,
          background: 'rgba(255,192,0,0.03)', display: 'flex', alignItems: 'center', gap: 16
        }}>
          <span style={{ fontSize: '1.6rem' }}>🏆</span>
          <div style={{ flex: 1 }}>
            <span className="text-yellow" style={{ fontWeight: 800, fontSize: '1.1rem' }}>+{gamePoints} Points Earned</span>
            <p className="text-muted" style={{ margin: 0, fontSize: '0.8rem' }}>Auto-applied as discount below</p>
          </div>
        </div>
      )}

      {/* === EXISTING POINTS REDEMPTION === */}
      {user.points > 0 && (
        <div className="glass-card mb-4" style={{ 
          padding: '16px 20px', 
          borderColor: usePointsDiscount ? 'var(--primary-yellow)' : 'rgba(255,255,192,0.1)',
          background: usePointsDiscount ? 'rgba(255,192,0,0.05)' : 'var(--bg-card)',
          borderWidth: 2, transition: 'all 0.3s'
        }}>
          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ background: 'rgba(255,192,0,0.1)', padding: 10, borderRadius: '50%' }}>
                <Coins color="var(--primary-yellow)" size={24} />
              </div>
              <div>
                <h3 className="text-yellow mb-0" style={{ fontSize: '1.1rem', margin: 0 }}>Use Saved Points Too</h3>
                <p className="text-muted" style={{ margin: 0, fontSize: '0.85rem' }}>
                  You have <strong>{user.points}</strong> extra points saved
                </p>
              </div>
            </div>
            <input type="checkbox" checked={usePointsDiscount}
              onChange={e => setUsePointsDiscount(e.target.checked)}
              style={{ width: 28, height: 28, margin: 0, cursor: 'pointer', accentColor: 'var(--primary-yellow)' }}
            />
          </label>
        </div>
      )}

      {/* === ORDER ITEMS === */}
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
              <span>Combo Discounts</span>
              <span>-₹{discount}</span>
            </div>
          )}

          {pointDiscount > 0 && (
            <div className="flex-between mb-2 text-yellow" style={{ fontWeight: 800 }}>
              <span>🎮 Points Discount</span>
              <span>-₹{pointDiscount.toFixed(0)}</span>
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

      {/* === PAYMENT METHOD === */}
      <div className="glass-card mb-4" style={{ padding: 16 }}>
        <h3 className="text-orange mb-4">Payment Method</h3>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className={`btn ${paymentType === 'QR' ? 'primary' : 'secondary'}`} 
            style={{ flex: 1, padding: 16 }} onClick={() => setPaymentType('QR')}>
            <span>QR / UPI</span>
          </button>
          <button className={`btn ${paymentType === 'Cash' ? 'primary' : 'secondary'}`} 
            style={{ flex: 1, padding: 16 }} onClick={() => setPaymentType('Cash')}>
            <span>CASH</span>
          </button>
        </div>
      </div>

      <button className="btn primary w-full fire-text" 
        style={{ padding: 20, fontSize: '1.4rem', boxShadow: '0 8px 32px rgba(215,35,35,0.4)' }} 
        onClick={handleCheckout}>
        Confirm & Pay ₹{total}
      </button>
    </div>
  );
}
