import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { db } from './firebase';
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy,
  writeBatch
} from 'firebase/firestore';

export const calculateCartTotals = (cart) => {
  let subtotal = 0;
  let numBags = 0;
  let numBeverages = 0;

  cart.forEach(item => {
    subtotal += item.price;
    if (item.type === 'bag') numBags++;
    if (item.type === 'beverage') numBeverages++;
  });

  let discount = 0;
  let appliedDiscounts = [];

  let b = numBags;
  let bev = numBeverages;

  while (b >= 2 && bev >= 2) {
    discount += 30; b -= 2; bev -= 2;
    appliedDiscounts.push("2 Snackos + 2 Beverages (-₹30)");
  }
  while (b >= 2 && bev >= 1) {
    discount += 20; b -= 2; bev -= 1;
    appliedDiscounts.push("2 Snackos + 1 Beverage (-₹20)");
  }
  while (b >= 1 && bev >= 2) {
    discount += 20; b -= 1; bev -= 2;
    appliedDiscounts.push("1 Snacko + 2 Beverages (-₹20)");
  }
  while (bev >= 3) {
    discount += 20; bev -= 3;
    appliedDiscounts.push("3 Beverages (-₹20)");
  }
  while (b >= 1 && bev >= 1) {
    discount += 10; b -= 1; bev -= 1;
    appliedDiscounts.push("1 Snacko + 1 Beverage (-₹10)");
  }

  return { subtotal, discount, total: subtotal - discount, appliedDiscounts };
};

export const useStore = create(
  persist(
    (set, get) => ({
      user: { name: '', phone: '' },
      setUser: (user) => set({ user }),
      
      cart: [],
      addToCart: (item) => set((state) => ({ cart: [...state.cart, { ...item, id: Date.now() }] })),
      removeFromCart: (id) => set((state) => ({ cart: state.cart.filter((item) => item.id !== id) })),
      clearCart: () => set({ cart: [] }),
      
      orders: [],
      nextOrderNumber: 1,
      billBooks: [],

      // Remote Actions
      syncCloud: () => {
        // Sync active orders
        const qOrders = query(collection(db, "orders"), orderBy("timestamp", "asc"));
        onSnapshot(qOrders, (snapshot) => {
          const ordersData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
          set({ orders: ordersData });
          
          if (ordersData.length > 0) {
            const maxNum = Math.max(...ordersData.map(o => o.orderNumber || 0));
            set({ nextOrderNumber: maxNum + 1 });
          }
        });

        // Sync bill books
        const qBooks = query(collection(db, "billBooks"), orderBy("timestamp", "desc"));
        onSnapshot(qBooks, (snapshot) => {
          const booksData = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
          set({ billBooks: booksData });
        });
      },

      addOrder: async (order) => {
        const { nextOrderNumber } = get();
        await addDoc(collection(db, "orders"), {
          ...order,
          orderNumber: nextOrderNumber,
          timestamp: new Date().toLocaleString(),
          status: { paymentDone: false, delivered: false }
        });
      },

      updateOrderStatus: async (id, statusUpdates) => {
        const orderRef = doc(db, "orders", id);
        await updateDoc(orderRef, {
          "status": { ...(get().orders.find(o => o.id === id).status), ...statusUpdates }
        });
      },

      archiveOrders: async () => {
        const { orders, billBooks } = get();
        if (orders.length === 0) return;

        // Calculate next book number (highest existing + 1, or 1)
        const nextBookNumber = billBooks.length > 0 
          ? Math.max(...billBooks.map(b => b.bookNumber || 0)) + 1 
          : 1;

        const batch = writeBatch(db);
        
        // 1. Create a bill book entry
        const bookData = {
          bookNumber: nextBookNumber,
          date: new Date().toLocaleString(),
          timestamp: Date.now(),
          orders: orders
        };
        const booksRef = doc(collection(db, "billBooks"));
        batch.set(booksRef, bookData);

        // 2. Delete all active orders
        orders.forEach(order => {
          const orderRef = doc(db, "orders", order.id);
          batch.delete(orderRef);
        });

        await batch.commit();
      },

      deleteOrder: async (id) => {
        const orderRef = doc(db, "orders", id);
        await deleteDoc(orderRef);
      },

      updateOrderRating: async (id, rating, feedback) => {
        const orderRef = doc(db, "orders", id);
        await updateDoc(orderRef, {
          rating: rating,
          feedback: feedback || ""
        });
      },

      deleteBillBook: async (id) => {
        const bookRef = doc(db, "billBooks", id);
        await deleteDoc(bookRef);
      },
    }), {
      name: 'snacko-dashboard-storage',
      partialize: (state) => ({ user: state.user }) // Only persist user locally
    }
  )
);

// Initial sync call
setTimeout(() => useStore.getState().syncCloud(), 100);

