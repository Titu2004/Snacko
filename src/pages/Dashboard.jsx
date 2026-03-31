import React, { useState } from 'react';
import { useStore } from '../store';
import { Lock, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('owner_auth') === 'true');
  const [password, setPassword] = useState('');
  const [viewMode, setViewMode] = useState('active'); // 'active' or 'billbooks'
  
  const { orders, updateOrderStatus, archiveOrders, billBooks, deleteBillBook, deleteOrder } = useStore();
  const navigate = useNavigate();

  const handleConfirmDelete = (callback) => {
    const code = window.prompt("To confirm deletion, please type: Snacko");
    if (code === "Snacko") {
      callback();
    } else if (code !== null) {
      alert("Incorrect confirmation code.");
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === 'Dipto1234') {
      setIsAuthenticated(true);
      localStorage.setItem('owner_auth', 'true');
    } else {
      alert('Incorrect Password');
    }
  };

  const handleActionMenu = (e) => {
    const action = e.target.value;
    if (action === 'clear') {
      if(window.confirm("Archive all current orders to a Bill Book?")) {
        archiveOrders();
      }
    } else if (action === 'view_books') {
      setViewMode('billbooks');
    } else if (action === 'view_active') {
      setViewMode('active');
    } else if (action === 'logout') {
      localStorage.removeItem('owner_auth');
      setIsAuthenticated(false);
    }
    e.target.value = ""; // reset dropdown
  };

  if (!isAuthenticated) {
    return (
      <div className="glass-card animate-slide" style={{ marginTop: '20vh' }}>
        <div className="text-center mb-4">
          <Lock size={48} color="var(--primary-yellow)" style={{ marginBottom: 16 }} />
          <h2 className="text-yellow">Owner Login</h2>
        </div>
        <form onSubmit={handleLogin}>
          <div className="input-group">
            <input 
              type="password" 
              placeholder="Enter Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn primary w-full">Access Data</button>
        </form>
      </div>
    );
  }

  const activeTotal = orders.reduce((sum, o) => sum + o.total, 0);
  const archivedTotal = billBooks.reduce((sum, book) => sum + book.orders.reduce((s, o) => s + o.total, 0), 0);
  const grandTotal = viewMode === 'active' ? activeTotal : archivedTotal;

  return (
    <div className="animate-slide" style={{ paddingBottom: 100 }}>
      <div className="flex-between mb-4">
        <h2 className="text-yellow" style={{ fontSize: '2rem' }}>Dashboard</h2>
        
        <select 
          onChange={handleActionMenu} 
          className="btn secondary" 
          style={{ padding: '8px 12px', background: 'var(--bg-card)', color: 'white', borderColor: 'var(--primary-orange)' }}
          value=""
        >
          <option value="" disabled>Actions...</option>
          {viewMode === 'active' && <option value="clear">Clear Current Page to Bill Book</option>}
          {viewMode === 'active' && <option value="view_books">View All Bill Books</option>}
          {viewMode === 'billbooks' && <option value="view_active">View Active Orders</option>}
          <option value="logout">Logout</option>
        </select>
      </div>

      {viewMode === 'active' ? (
        <>
          <h3 className="text-orange mb-4">Active Orders ({orders.length})</h3>
          
          {orders.length === 0 ? (
            <div className="text-muted text-center py-8 glass-card">No active orders.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {orders.map(order => (
                <div key={order.id} className="glass-card" style={{ padding: 16 }}>
                  <div className="flex-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 8, marginBottom: 8 }}>
                    <div>
                      <span className="text-yellow" style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>#{order.orderNumber}</span>
                      <span className="text-muted" style={{ marginLeft: 8 }}>{order.timestamp}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <div className="text-orange" style={{ fontWeight: 'bold' }}>{order.paymentType}</div>
                      <button 
                        className="icon-btn" 
                        style={{ border: 'none', background: 'transparent', color: 'var(--primary-red)', padding: 0 }}
                        onClick={() => handleConfirmDelete(() => deleteOrder(order.id))}
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                  
                  <div className="mb-2">
                    <strong>{order.user?.name}</strong> - {order.user?.phone}
                  </div>
                  
                  <ul style={{ paddingLeft: 20, margin: '8px 0', color: 'var(--text-main)', fontSize: '0.9rem' }}>
                    {order.items.map((item, index) => (
                      <li key={item.id + index} style={{ marginBottom: 6 }}>
                        <strong>{item.name}</strong>
                        {item.details && (
                          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            {item.details.veggies.length > 0 && <span>Veggies: {item.details.veggies.join(', ')}<br/></span>}
                            {item.details.sauces.length > 0 && <span>Sauces: {item.details.sauces.join(', ')}</span>}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                  
                  <div className="flex-between" style={{ margin: '12px 0', fontWeight: 'bold' }}>
                    <span>Total</span>
                    <span className="text-yellow">₹{order.total}</span>
                  </div>

                  <div style={{ display: 'flex', gap: 16, marginTop: 16 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', background: 'rgba(0,0,0,0.2)', padding: '8px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)' }}>
                      <input 
                        type="checkbox" 
                        checked={order.status.paymentDone}
                        onChange={(e) => updateOrderStatus(order.id, { paymentDone: e.target.checked })}
                        style={{ width: 24, height: 24, margin: 0, cursor: 'pointer' }}
                      />
                      <span style={{ fontSize: '0.9rem', fontWeight: order.status.paymentDone ? 'bold' : 'normal', color: order.status.paymentDone ? 'var(--primary-yellow)' : 'white' }}>Paid</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', background: 'rgba(0,0,0,0.2)', padding: '8px 12px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)' }}>
                      <input 
                        type="checkbox" 
                        checked={order.status.delivered}
                        onChange={(e) => updateOrderStatus(order.id, { delivered: e.target.checked })}
                        style={{ width: 24, height: 24, margin: 0, cursor: 'pointer' }}
                      />
                      <span style={{ fontSize: '0.9rem', fontWeight: order.status.delivered ? 'bold' : 'normal', color: order.status.delivered ? 'var(--primary-yellow)' : 'white' }}>Delivered</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <h3 className="text-orange mb-4">Archived Bill Books</h3>
          {billBooks.length === 0 ? (
            <div className="text-muted text-center py-8 glass-card">No bill books found.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {billBooks.map((book, idx) => (
                <div key={book.id} className="glass-card" style={{ padding: 16 }}>
                  <div className="flex-between mb-2">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span className="text-yellow" style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Book {book.bookNumber || idx + 1}</span>
                      <button 
                        className="icon-btn" 
                        style={{ background: 'transparent', border: 'none', color: 'var(--primary-red)', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                        onClick={() => handleConfirmDelete(() => deleteBillBook(book.id))}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    <span className="text-muted">{book.date}</span>
                  </div>
                  <div style={{ borderBottom: '1px dotted rgba(255,255,255,0.2)', paddingBottom: 16, marginBottom: 16 }}>
                    <strong>Orders:</strong> {book.orders.length} <br/>
                    <strong>Total Value:</strong> ₹{book.orders.reduce((sum, o) => sum + o.total, 0)}
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {book.orders.map(order => (
                      <div key={order.id} style={{ background: 'rgba(0,0,0,0.3)', padding: 12, borderRadius: 8 }}>
                        <div className="flex-between mb-2">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span className="text-yellow" style={{ fontWeight: 'bold' }}>#{order.orderNumber}</span>
                            <div style={{ display: 'flex', gap: 4 }}>
                              {order.status?.paymentDone && <span style={{ background: 'rgba(255,193,7,0.2)', color: 'var(--primary-yellow)', fontSize: '0.7rem', padding: '2px 6px', borderRadius: 4, border: '1px solid var(--primary-yellow)' }}>Paid</span>}
                              {order.status?.delivered && <span style={{ background: 'rgba(76,175,80,0.2)', color: '#81c784', fontSize: '0.7rem', padding: '2px 6px', borderRadius: 4, border: '1px solid #4caf50' }}>Delivered</span>}
                            </div>
                          </div>
                          <span className="text-orange" style={{ fontSize: '0.9rem', fontWeight: 'bold' }}>{order.paymentType}</span>
                        </div>
                        <div className="mb-2 text-muted" style={{ fontSize: '0.9rem' }}>
                          <strong>{order.user?.name}</strong> - {order.user?.phone}
                        </div>
                        <ul style={{ paddingLeft: 20, margin: '8px 0', fontSize: '0.9rem' }}>
                          {order.items.map(i => <li key={i.id}>{i.name}</li>)}
                        </ul>
                        <div className="flex-between text-main" style={{ fontWeight: 'bold', marginTop: 8 }}>
                          <span>Total</span>
                          <span>₹{order.total}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: 'var(--primary-red)', padding: '16px 24px', zIndex: 100, borderTop: '4px solid var(--primary-yellow)' }}>
        <div className="flex-between" style={{ maxWidth: 600, margin: '0 auto', fontSize: '1.5rem', fontWeight: 800 }}>
          <span>Total Sales</span>
          <span className="fire-text">₹{grandTotal}</span>
        </div>
      </div>
    </div>
  );
}
