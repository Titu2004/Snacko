import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, ArrowLeft } from 'lucide-react';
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

  const isHome = location.pathname === '/';
  const isDashboard = location.pathname === '/dashboard';

  return (
    <>
      <header className="glass-header">
        <div className="header-controls">
          {(!isHome && !isDashboard) && (
            <button className="icon-btn" onClick={() => navigate(-1)}>
              <ArrowLeft size={24} />
            </button>
          )}
          <h1 className="brand-text" onClick={() => navigate('/')} style={{cursor: 'pointer'}}>Snacko</h1>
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
