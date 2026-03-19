import React, { useState, useEffect } from 'react';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { Package, Clock, ChevronRight, ShoppingBag, ArrowRight, Loader2, Calendar, DollarSign } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MyOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;
      try {
        const q = query(
          collection(db, 'orders'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        setOrders(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  if (loading) {
    return (
      <div className="pt-32 pb-20 bg-[#FDFCF8] min-h-screen flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-[#4A2C1D]" size={40} />
        <p className="text-[#6B4F3B] font-medium">Fetching your orders...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="pt-32 pb-20 bg-[#FDFCF8] min-h-screen flex items-center justify-center">
        <div className="max-w-md w-full px-6 text-center">
          <div className="w-24 h-24 bg-[#F5F1E9] rounded-full flex items-center justify-center text-[#E5E1D8] mx-auto mb-8">
            <Package size={40} />
          </div>
          <h1 className="text-3xl font-serif font-bold text-[#2C1810] mb-4">No orders yet</h1>
          <p className="text-[#6B4F3B] mb-10">You haven't placed any orders yet. Start exploring our menu to find something delicious!</p>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-10 py-4 bg-[#4A2C1D] text-white rounded-full font-bold hover:bg-[#2C1810] transition-all shadow-lg"
          >
            Explore Menu <ArrowRight size={20} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 bg-[#FDFCF8] min-h-screen">
      <div className="max-w-5xl mx-auto px-6">
        <div className="flex items-center gap-4 mb-12">
          <div className="w-12 h-12 bg-[#4A2C1D] rounded-2xl flex items-center justify-center text-white">
            <ShoppingBag size={24} />
          </div>
          <h1 className="text-4xl font-serif font-bold text-[#2C1810]">My Orders</h1>
        </div>

        <div className="space-y-6">
          {orders.map((order, idx) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white p-8 rounded-[32px] border border-[#E5E1D8] shadow-sm hover:shadow-xl transition-all group"
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Order ID</span>
                    <span className="font-mono font-bold text-[#4A2C1D]">#{order.trackingNumber}</span>
                  </div>
                  <div className="flex items-center gap-6 text-sm text-[#6B4F3B]">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} />
                      {new Date(order.createdAt).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign size={16} />
                      <span className="font-bold text-[#2C1810]">${order.totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 w-full md:w-auto">
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#6B4F3B]">Status</span>
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      order.status === 'delivered' ? 'bg-emerald-50 text-emerald-600' :
                      order.status === 'pending' ? 'bg-amber-50 text-amber-600' :
                      'bg-blue-50 text-blue-600'
                    }`}>
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <Link
                    to={`/order/${order.trackingNumber}`}
                    className="flex-grow md:flex-grow-0 px-6 py-3 bg-[#F5F1E9] text-[#2C1810] rounded-2xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#4A2C1D] hover:text-white transition-all"
                  >
                    Track Order <ChevronRight size={18} />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
