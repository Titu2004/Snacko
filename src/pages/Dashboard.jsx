import React, { useState } from 'react';
import { useStore } from '../store';
import { Lock, Trash2, LogOut, BarChart3, ClipboardList, BookOpen, Archive } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('owner_auth') === 'true');
  const [password, setPassword] = useState('');
  const [viewMode, setViewMode] = useState('active'); // 'active', 'billbooks', 'analytics'
  
  const { orders, updateOrderStatus, archiveOrders, billBooks, deleteBillBook, deleteOrder } = useStore();
  const navigate = useNavigate();

  // Aggregate all orders for analytics
  const allOrders = [...orders];
  billBooks.forEach(book => {
    if (book.orders) allOrders.push(...book.orders);
  });

  // 1. Top Selected Item
  const itemCounts = {};
  allOrders.forEach(order => {
    order.items?.forEach(item => {
      itemCounts[item.name] = (itemCounts[item.name] || 0) + 1;
    });
  });
  const topItem = Object.entries(itemCounts).sort((a,b) => b[1] - a[1])[0] || ["No data", 0];

  // 2. Peak Time of Sales
  const hourlySales = {};
  allOrders.forEach(order => {
    if (order.timestamp) {
      const date = new Date(order.timestamp);
      if (!isNaN(date.getTime())) {
        const hour = date.getHours();
        hourlySales[hour] = (hourlySales[hour] || 0) + 1;
      }
    }
  });
  const peakHourVal = Object.entries(hourlySales).sort((a,b) => b[1] - a[1])[0] || [null, 0];
  const formatHour = (h) => {
    if (h === null) return "N/A";
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour} ${ampm}`;
  };

  // 3. Customer Satisfaction Analysis
  const ratedOrders = allOrders.filter(o => o.rating);
  const avgRating = ratedOrders.length > 0 
    ? (ratedOrders.reduce((sum, o) => sum + o.rating, 0) / ratedOrders.length).toFixed(1) 
    : "N/A";
  
  const getSatisfactionStatus = (rating) => {
    if (rating === "N/A") return "No Ratings Yet";
    const val = parseFloat(rating);
    if (val >= 4.5) return { label: "Elite", color: "#4caf50", text: "Customers are absolutely loving the heat! Keep it up." };
    if (val >= 3.5) return { label: "Good", color: "#81c784", text: "Mostly positive feedback. Minor tweaks could help." };
    if (val >= 2.5) return { label: "Average", color: "#ffeb3b", text: "Mixed reviews. Check product quality and delivery speed." };
    return { label: "Action Required", color: "#f44336", text: "Satisfaction is low. Immediate attention to service needed." };
  };
  const satisfaction = getSatisfactionStatus(avgRating);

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

  const handleLogout = () => {
    localStorage.removeItem('owner_auth');
    setIsAuthenticated(false);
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
        <button onClick={handleLogout} className="icon-btn" style={{ border: 'none', background: 'rgba(215,35,35,0.1)', color: 'var(--primary-red)' }}>
          <LogOut size={20} />
        </button>
      </div>

      <nav style={{ display: 'flex', gap: 8, background: 'rgba(0,0,0,0.3)', padding: 6, borderRadius: 16, marginBottom: 24 }}>
        {[
          { id: 'active', label: 'Active', icon: <ClipboardList size={18} /> },
          { id: 'billbooks', label: 'Bills', icon: <BookOpen size={18} /> },
          { id: 'analytics', label: 'Analysis', icon: <BarChart3 size={18} /> }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setViewMode(tab.id)}
            className="btn"
            style={{ 
              flex: 1, 
              padding: '12px 0', 
              fontSize: '0.8rem', 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              gap: 4,
              background: viewMode === tab.id ? 'var(--primary-orange)' : 'transparent',
              boxShadow: 'none',
              border: 'none',
              color: viewMode === tab.id ? 'white' : 'var(--text-muted)',
              transition: 'all 0.3s'
            }}
          >
            {tab.icon}
            <span style={{ fontWeight: viewMode === tab.id ? 800 : 400 }}>{tab.label}</span>
          </button>
        ))}
      </nav>

      {viewMode === 'active' && orders.length > 0 && (
        <button 
          className="btn secondary w-full mb-4" 
          style={{ gap: 8, borderColor: 'var(--primary-yellow)', color: 'var(--primary-yellow)' }}
          onClick={() => { if(window.confirm("Archive all current orders to a Bill Book?")) archiveOrders(); }}
        >
          <Archive size={18} /> Archive All to Bill Book
        </button>
      )}

      {viewMode === 'analytics' ? (
        <div className="animate-slide">
          <h3 className="text-orange mb-4">Data Analytics</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
            <div className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
              <div className="text-muted mb-1" style={{ fontSize: '0.8rem' }}>Top Selected Item</div>
              <div className="text-yellow" style={{ fontSize: '1.2rem', fontWeight: 800 }}>{topItem[0]}</div>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>{topItem[1]} orders</div>
            </div>
            <div className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
              <div className="text-muted mb-1" style={{ fontSize: '0.8rem' }}>Peak Sales Time</div>
              <div className="text-orange" style={{ fontSize: '1.2rem', fontWeight: 800 }}>{formatHour(peakHourVal[0])}</div>
              <div className="text-muted" style={{ fontSize: '0.75rem' }}>Most active hour</div>
            </div>
          </div>

          <div className="glass-card mb-4" style={{ padding: 24 }}>
            <div className="flex-between mb-4">
              <h4 className="text-yellow mb-0">Customer Satisfaction</h4>
              <div style={{ background: satisfaction.color || 'var(--bg-card)', color: '#000', padding: '4px 12px', borderRadius: 20, fontWeight: 800, fontSize: '0.8rem' }}>
                {satisfaction.label || "N/A"}
              </div>
            </div>

            <div className="flex-between" style={{ background: 'rgba(0,0,0,0.2)', padding: 16, borderRadius: 12, marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1 }}>{avgRating}</div>
                <div className="text-muted">Average Rating</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-yellow)' }}>{ratedOrders.length}</div>
                <div className="text-muted">Total Reviews</div>
              </div>
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic', margin: 0 }}>
              {satisfaction.text || "Start collecting feedback to see analysis."}
            </p>
          </div>

          <h4 className="text-orange mb-2">Top Items Comparison</h4>
          <div className="glass-card mb-4" style={{ padding: 16 }}>
            {Object.entries(itemCounts).sort((a,b) => b[1] - a[1]).slice(0, 5).map(([name, count], index) => {
              const maxCount = Math.max(...Object.values(itemCounts));
              const width = (count / maxCount) * 100;
              return (
                <div key={name} style={{ marginBottom: 16 }}>
                  <div className="flex-between mb-1" style={{ fontSize: '0.85rem' }}>
                    <span style={{ fontWeight: 600 }}>{name}</span>
                    <span className="text-yellow">{count} Sold</span>
                  </div>
                  <div style={{ height: 8, background: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden' }}>
                    <div 
                      style={{ 
                        height: '100%', 
                        width: `${width}%`, 
                        background: `linear-gradient(90deg, var(--primary-red), var(--primary-orange))`,
                        borderRadius: 4,
                        transition: 'width 1s ease-out'
                      }} 
                    />
                  </div>
                </div>
              );
            })}
            {Object.keys(itemCounts).length === 0 && <div className="text-muted text-center py-4">No item data yet.</div>}
          </div>

          <h4 className="text-orange mb-2">Recent Filtered Feedback</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {ratedOrders.slice(-5).reverse().map(order => (
              <div key={order.id} className="glass-card" style={{ padding: 12, fontSize: '0.9rem' }}>
                <div className="flex-between mb-1">
                  <span className="text-yellow" style={{ fontWeight: 'bold' }}>Order #{order.orderNumber}</span>
                  <div style={{ display: 'flex', gap: 2 }}>
                    {[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= order.rating ? 'var(--primary-yellow)' : 'rgba(255,255,255,0.1)' }}>★</span>)}
                  </div>
                </div>
                {order.feedback && <div style={{ color: 'var(--text-main)', borderLeft: '2px solid var(--primary-orange)', paddingLeft: 8, margin: '4px 0' }}>"{order.feedback}"</div>}
                <div className="text-muted" style={{ fontSize: '0.75rem' }}>- {order.user?.name}</div>
              </div>
            ))}
            {ratedOrders.length === 0 && <div className="text-muted text-center py-4">No reviews yet.</div>}
          </div>
        </div>
      ) : viewMode === 'active' ? (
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

                  {order.rating && (
                    <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(0,0,0,0.2)', borderRadius: 12, border: '1px solid rgba(255,192,0,0.1)' }}>
                      <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                        {[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= order.rating ? 'var(--primary-yellow)' : 'rgba(255,255,255,0.1)', fontSize: '1rem' }}>★</span>)}
                      </div>
                      {order.feedback && <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>"{order.feedback}"</div>}
                    </div>
                  )}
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

                        {order.rating && (
                          <div style={{ marginTop: 12, padding: '8px 12px', background: 'rgba(0,0,0,0.2)', borderRadius: 10, border: '1px dotted rgba(255,192,0,0.3)' }}>
                            <div style={{ display: 'flex', gap: 3, marginBottom: 2 }}>
                              {[1,2,3,4,5].map(s => <span key={s} style={{ color: s <= order.rating ? 'var(--primary-yellow)' : 'rgba(255,255,255,0.1)', fontSize: '0.8rem' }}>★</span>)}
                            </div>
                            {order.feedback && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>"{order.feedback}"</div>}
                          </div>
                        )}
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
