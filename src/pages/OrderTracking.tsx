import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Package, CheckCircle2, Truck, Clock, Coffee, ArrowRight, Loader2, MapPin, Phone } from 'lucide-react';

export default function OrderTracking() {
  const { trackingNumber: urlTrackingNumber } = useParams();
  const [trackingNumber, setTrackingNumber] = useState(urlTrackingNumber || '');
  const [order, setOrder] = useState<any>(null);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchOrder = async (tNum: string) => {
    if (!tNum) return;
    setLoading(true);
    setError('');
    try {
      const q = query(collection(db, 'orders'), where('trackingNumber', '==', tNum));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        setError('Order not found. Please check your tracking number.');
        setOrder(null);
      } else {
        const orderDoc = querySnapshot.docs[0];
        const orderData = { id: orderDoc.id, ...orderDoc.data() };
        setOrder(orderData);

        // Fetch items
        const itemsQ = query(collection(db, 'order_items'), where('orderId', '==', orderDoc.id));
        const itemsSnap = await getDocs(itemsQ);
        setOrderItems(itemsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

        // Real-time updates for order status
        const unsubscribe = onSnapshot(orderDoc.ref, (doc) => {
          setOrder({ id: doc.id, ...doc.data() });
        });

        return unsubscribe;
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, 'orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (urlTrackingNumber) {
      fetchOrder(urlTrackingNumber);
    }
  }, [urlTrackingNumber]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrder(trackingNumber);
  };

  const statusSteps = [
    { key: 'pending', label: 'Order Placed', icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50' },
    { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2, color: 'text-blue-500', bg: 'bg-blue-50' },
    { key: 'preparing', label: 'Preparing', icon: Coffee, color: 'text-[#D4A373]', bg: 'bg-[#FDFCF8]' },
    { key: 'out_for_delivery', label: 'Out for Delivery', icon: Truck, color: 'text-purple-500', bg: 'bg-purple-50' },
    { key: 'delivered', label: 'Delivered', icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50' },
  ];

  const currentStatusIdx = statusSteps.findIndex(s => s.key === order?.status);

  return (
    <div className="pt-32 pb-20 bg-[#FDFCF8] min-h-screen">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-serif font-bold text-[#2C1810] mb-4">Track Your Order</h1>
          <p className="text-[#6B4F3B]">Enter your tracking number to see the real-time status of your artisanal treats.</p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-12">
          <div className="relative max-w-lg mx-auto">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-[#6B4F3B]" size={20} />
            <input
              type="text"
              placeholder="e.g. ART-X7Y8Z9"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value.toUpperCase())}
              className="w-full pl-16 pr-32 py-5 bg-white border border-[#E5E1D8] rounded-3xl text-lg font-mono focus:outline-none focus:border-[#4A2C1D] shadow-xl transition-all"
            />
            <button
              type="submit"
              disabled={loading}
              className="absolute right-3 top-1/2 -translate-y-1/2 px-8 py-3 bg-[#4A2C1D] text-white rounded-2xl font-bold hover:bg-[#2C1810] transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : 'Track'}
            </button>
          </div>
          {error && <p className="mt-4 text-center text-red-500 text-sm font-bold">{error}</p>}
        </form>

        <AnimatePresence mode="wait">
          {order ? (
            <motion.div
              key="order-details"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              {/* Status Timeline */}
              <div className="bg-white p-10 rounded-[40px] border border-[#E5E1D8] shadow-xl">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B] mb-2 block">Order Status</span>
                    <h2 className="text-3xl font-serif font-bold text-[#2C1810] capitalize">{order.status.replace(/_/g, ' ')}</h2>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B] mb-2 block">Tracking Number</span>
                    <span className="font-mono font-bold text-[#4A2C1D] text-xl">{order.trackingNumber}</span>
                  </div>
                </div>

                <div className="relative flex flex-col md:flex-row justify-between gap-8">
                  {/* Progress Line */}
                  <div className="absolute top-6 left-6 md:left-0 md:w-full h-full md:h-1 bg-[#F5F1E9] -z-0">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(currentStatusIdx / (statusSteps.length - 1)) * 100}%` }}
                      className="h-full bg-[#4A2C1D] transition-all duration-1000"
                    ></motion.div>
                  </div>

                  {statusSteps.map((step, idx) => {
                    const isCompleted = idx <= currentStatusIdx;
                    const isCurrent = idx === currentStatusIdx;
                    return (
                      <div key={step.key} className="relative z-10 flex md:flex-col items-center gap-4 md:gap-4 flex-1">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${isCompleted ? 'bg-[#4A2C1D] text-white shadow-lg scale-110' : 'bg-white border-2 border-[#F5F1E9] text-[#E5E1D8]'}`}>
                          <step.icon size={24} />
                        </div>
                        <div className="text-left md:text-center">
                          <p className={`text-xs font-bold uppercase tracking-widest mb-1 ${isCompleted ? 'text-[#2C1810]' : 'text-[#E5E1D8]'}`}>{step.label}</p>
                          {isCurrent && <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full font-bold animate-pulse">Current</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Order Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white p-8 rounded-[32px] border border-[#E5E1D8] shadow-sm">
                  <h3 className="text-xl font-serif font-bold text-[#2C1810] mb-6 flex items-center gap-2">
                    <Package size={20} className="text-[#D4A373]" /> Order Details
                  </h3>
                  <div className="space-y-4">
                    {orderItems.map(item => (
                      <div key={item.id} className="flex justify-between items-center py-3 border-b border-[#F5F1E9] last:border-0">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 bg-[#F5F1E9] rounded-lg flex items-center justify-center text-xs font-bold text-[#4A2C1D]">{item.quantity}x</span>
                          <span className="text-sm font-medium text-[#2C1810]">{item.productName}</span>
                        </div>
                        <span className="text-sm font-bold text-[#2C1810]">${item.subtotal.toFixed(2)}</span>
                      </div>
                    ))}
                    <div className="pt-4 flex justify-between items-center">
                      <span className="text-lg font-bold text-[#2C1810]">Total Amount</span>
                      <span className="text-2xl font-serif font-bold text-[#4A2C1D]">${order.totalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-8 rounded-[32px] border border-[#E5E1D8] shadow-sm">
                  <h3 className="text-xl font-serif font-bold text-[#2C1810] mb-6 flex items-center gap-2">
                    <Truck size={20} className="text-[#D4A373]" /> Delivery Info
                  </h3>
                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-[#F5F1E9] rounded-xl flex items-center justify-center text-[#4A2C1D] shrink-0">
                        <MapPin size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B] mb-1">Address</p>
                        <p className="text-sm text-[#2C1810] leading-relaxed">{order.address}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-[#F5F1E9] rounded-xl flex items-center justify-center text-[#4A2C1D] shrink-0">
                        <Phone size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B] mb-1">Contact</p>
                        <p className="text-sm text-[#2C1810]">{order.phone}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            !loading && (
              <motion.div
                key="no-order"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <div className="w-20 h-20 bg-[#F5F1E9] rounded-full flex items-center justify-center text-[#E5E1D8] mx-auto mb-6">
                  <Package size={32} />
                </div>
                <h3 className="text-xl font-serif font-bold text-[#2C1810]">No order selected</h3>
                <p className="text-[#6B4F3B]">Enter your tracking number above to see your order status.</p>
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
