import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, Trophy } from 'lucide-react';
import { useStore } from './store';

import Home from './pages/Home';
import Menu from './pages/Menu';
import Customize from './pages/Customize';
import Beverages from './pages/Beverages';
import AddAnother from './pages/AddAnother';
import Checkout from './pages/Checkout';
import Confirmation from './pages/Confirmation';
import Dashboard from './pages/Dashboard';
import PastOrders from './pages/PastOrders';
import CartModal from './components/CartModal';

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const cart = useStore(state => state.cart);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const user = useStore(state => state.user);
  const isHome = location.pathname === '/';
  const isDashboard = location.pathname === '/dashboard';
  const hasPlayedGame = useStore(state => state.hasPlayedGame);

  return (
    <>
      <header className="glass-header">
        <div className="header-controls">
          {(!isHome && !isDashboard && !(location.pathname === '/checkout' && hasPlayedGame)) && (
            <button className="icon-btn" onClick={() => navigate(-1)}>
              <ArrowLeft size={24} />
            </button>
          )}
          <h1 className="brand-text" onClick={() => navigate('/')} style={{cursor: 'pointer'}}>Snacko</h1>
          {(user.points > 0 && !isDashboard) && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,192,0,0.1)', padding: '4px 10px', borderRadius: 20, border: '1px solid var(--primary-yellow)' }}>
              <Trophy size={14} color="var(--primary-yellow)" />
              <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--primary-yellow)' }}>{user.points}</span>
            </div>
          )}
        </div>
        
        {!isDashboard && (
          <button className="icon-btn" onClick={() => setIsCartOpen(true)}>
            <ShoppingCart size={24} />
            {cart.length > 0 && <span className="cart-badge">{cart.length}</span>}
          </button>
        )}
      </header>
      
      {isCartOpen && <CartModal onClose={() => setIsCartOpen(false)} />}
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Header />
        <div className="page-content animate-slide">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/customize" element={<Customize />} />
            <Route path="/add-another" element={<AddAnother />} />
            <Route path="/beverages" element={<Beverages />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/confirmation" element={<Confirmation />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/past-orders/:phone" element={<PastOrders />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
