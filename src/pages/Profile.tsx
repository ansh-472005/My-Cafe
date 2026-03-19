import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { motion } from 'motion/react';
import { User, Mail, Calendar, ShoppingBag, ChevronRight, Loader2, Settings, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Profile() {
  const { user, userData, isAdmin } = useAuth();
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchRecentOrders();
    }
  }, [user]);

  const fetchRecentOrders = async () => {
    try {
      const q = query(
        collection(db, 'orders'),
        where('userId', '==', user?.uid),
        orderBy('createdAt', 'desc'),
        limit(3)
      );
      const querySnapshot = await getDocs(q);
      setRecentOrders(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'orders');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#FDFCF8] pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Profile Sidebar */}
          <div className="lg:col-span-1 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white p-10 rounded-[48px] border border-[#E5E1D8] shadow-sm text-center"
            >
              <div className="w-32 h-32 bg-[#4A2C1D] rounded-[40px] flex items-center justify-center text-white text-4xl font-serif font-bold mx-auto mb-6 shadow-xl shadow-[#4A2C1D]/20">
                {userData?.name?.charAt(0) || user.email?.charAt(0).toUpperCase()}
              </div>
              <h1 className="text-3xl font-serif font-bold text-[#2C1810] mb-2">{userData?.name || 'Customer'}</h1>
              <p className="text-[#6B4F3B] mb-8">{user.email}</p>
              
              <div className="flex flex-wrap justify-center gap-2 mb-8">
                <span className="px-4 py-1.5 bg-[#F5F1E9] text-[#4A2C1D] rounded-full text-[10px] font-bold uppercase tracking-wider">
                  {userData?.role || 'Customer'}
                </span>
                {isAdmin && (
                  <span className="px-4 py-1.5 bg-amber-50 text-amber-600 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                    <Shield size={10} /> Admin
                  </span>
                )}
              </div>

              <div className="space-y-3 pt-8 border-t border-[#E5E1D8]">
                <div className="flex items-center gap-3 text-[#6B4F3B]">
                  <Mail size={18} className="text-[#D4A373]" />
                  <span className="text-sm">{user.email}</span>
                </div>
                <div className="flex items-center gap-3 text-[#6B4F3B]">
                  <Calendar size={18} className="text-[#D4A373]" />
                  <span className="text-sm">Joined {new Date(userData?.createdAt || Date.now()).toLocaleDateString()}</span>
                </div>
              </div>
            </motion.div>

            {isAdmin && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Link
                  to="/admin"
                  className="w-full flex items-center justify-between p-6 bg-[#4A2C1D] text-white rounded-[32px] hover:bg-[#2C1810] transition-all shadow-xl group"
                >
                  <div className="flex items-center gap-4">
                    <Settings size={24} />
                    <span className="font-bold">Admin Dashboard</span>
                  </div>
                  <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </motion.div>
            )}
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">
            {/* Recent Orders */}
            <section>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-serif font-bold text-[#2C1810]">Recent Orders</h2>
                <Link to="/my-orders" className="text-[#4A2C1D] font-bold text-sm hover:underline flex items-center gap-1">
                  View All <ChevronRight size={16} />
                </Link>
              </div>

              {loading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="animate-spin text-[#4A2C1D]" size={32} />
                </div>
              ) : recentOrders.length > 0 ? (
                <div className="space-y-6">
                  {recentOrders.map((order, index) => (
                    <motion.div
                      key={order.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-white p-8 rounded-[32px] border border-[#E5E1D8] shadow-sm hover:shadow-md transition-all group"
                    >
                      <div className="flex flex-col md:flex-row justify-between gap-6">
                        <div className="flex items-center gap-6">
                          <div className="w-16 h-16 bg-[#F5F1E9] rounded-2xl flex items-center justify-center text-[#4A2C1D]">
                            <ShoppingBag size={28} />
                          </div>
                          <div>
                            <div className="text-xs font-bold uppercase tracking-widest text-[#D4A373] mb-1">
                              Order #{order.trackingNumber}
                            </div>
                            <div className="font-bold text-[#2C1810] text-lg mb-1">
                              ${order.total.toFixed(2)}
                            </div>
                            <div className="text-sm text-[#6B4F3B]">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between md:justify-end gap-6">
                          <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            order.status === 'delivered' ? 'bg-emerald-50 text-emerald-600' :
                            order.status === 'cancelled' ? 'bg-red-50 text-red-600' :
                            'bg-amber-50 text-amber-600'
                          }`}>
                            {order.status}
                          </span>
                          <Link
                            to={`/order/${order.trackingNumber}`}
                            className="p-3 bg-[#F5F1E9] text-[#2C1810] rounded-xl group-hover:bg-[#4A2C1D] group-hover:text-white transition-all"
                          >
                            <ChevronRight size={20} />
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="bg-white p-12 rounded-[48px] border border-[#E5E1D8] text-center">
                  <div className="w-20 h-20 bg-[#F5F1E9] rounded-3xl flex items-center justify-center text-[#4A2C1D] mx-auto mb-6">
                    <ShoppingBag size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-[#2C1810] mb-2">No orders yet</h3>
                  <p className="text-[#6B4F3B] mb-8">Start your first order and taste our artisanal coffee.</p>
                  <Link
                    to="/menu"
                    className="inline-flex items-center gap-2 px-8 py-4 bg-[#4A2C1D] text-white rounded-full font-bold hover:bg-[#2C1810] transition-all"
                  >
                    Browse Menu
                  </Link>
                </div>
              )}
            </section>

            {/* Account Information */}
            <section>
              <h2 className="text-3xl font-serif font-bold text-[#2C1810] mb-8">Account Details</h2>
              <div className="bg-white p-10 rounded-[48px] border border-[#E5E1D8] shadow-sm grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-widest text-[#D4A373]">Full Name</div>
                  <div className="text-lg font-bold text-[#2C1810]">{userData?.name || 'Customer'}</div>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-widest text-[#D4A373]">Email Address</div>
                  <div className="text-lg font-bold text-[#2C1810]">{user.email}</div>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-widest text-[#D4A373]">Account Status</div>
                  <div className="flex items-center gap-2 text-emerald-600 font-bold">
                    <div className="w-2 h-2 bg-emerald-600 rounded-full animate-pulse" />
                    Active
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-widest text-[#D4A373]">Member Since</div>
                  <div className="text-lg font-bold text-[#2C1810]">
                    {new Date(userData?.createdAt || Date.now()).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
