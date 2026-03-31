import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { ArrowLeft, Clock } from 'lucide-react';

export default function PastOrders() {
  const { phone } = useParams();
  const navigate = useNavigate();
  const orders = useStore(state => state.orders);
  const billBooks = useStore(state => state.billBooks);

  const allPastOrders = [...orders, ...billBooks.flatMap(bb => bb.orders)];
  const userOrders = allPastOrders.filter(o => o.user?.phone === phone).reverse();

  return (
    <div className="animate-slide" style={{ paddingBottom: 40 }}>
      <div className="flex-between mb-4">
        <button className="icon-btn" onClick={() => navigate('/')}>
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-yellow" style={{ fontSize: '1.8rem' }}>Order History</h2>
        <div style={{ width: 40 }}></div>
      </div>

      <p className="text-muted text-center mb-6">
        Showing last <strong>{userOrders.length}</strong> orders for <strong>{phone}</strong>
      </p>

      {userOrders.length === 0 ? (
        <div className="glass-card text-center py-8">No order history found.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {userOrders.map((order, idx) => (
            <div key={order.id || idx} className="glass-card" style={{ padding: 16 }}>
              <div className="flex-between mb-2">
                <div>
                  <span className="text-yellow" style={{ fontWeight: 'bold' }}>#{order.orderNumber}</span>
                  <span className="text-muted ml-2" style={{ fontSize: '0.8rem', marginLeft: 8 }}>{order.timestamp}</span>
                </div>
                <div style={{ 
                  fontSize: '0.75rem', 
                  padding: '4px 8px', 
                  borderRadius: 4, 
                  background: order.status?.delivered ? 'rgba(76, 175, 80, 0.2)' : 'rgba(255, 152, 0, 0.2)',
                  color: order.status?.delivered ? '#81c784' : '#ffb74d',
                  border: `1px solid ${order.status?.delivered ? '#4caf50' : '#ff9800'}`
                }}>
                  {order.status?.delivered ? 'Delivered' : 'Processing'}
                </div>
              </div>

              <ul style={{ paddingLeft: 20, margin: '12px 0', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                {order.items.map((item, i) => (
                  <li key={i} style={{ marginBottom: 4 }}>
                    {item.name}
                  </li>
                ))}
              </ul>

              <div className="flex-between" style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 12, fontWeight: 'bold' }}>
                <span className="text-muted" style={{ fontSize: '0.9rem' }}>Total Amount</span>
                <span className="text-yellow">₹{order.total}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <button className="btn primary w-full mt-8" onClick={() => navigate('/')}>
        Back to Home
      </button>
    </div>
  );
}
