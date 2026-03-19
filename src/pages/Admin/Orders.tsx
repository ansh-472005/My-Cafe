import React, { useState, useEffect } from 'react';
import { collection, getDocs, updateDoc, doc, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Filter, 
  Clock, 
  CheckCircle2, 
  Truck, 
  Coffee, 
  X, 
  Loader2, 
  ChevronRight, 
  Package, 
  User, 
  MapPin, 
  Phone,
  Mail,
  Calendar
} from 'lucide-react';

interface Order {
  id: string;
  trackingNumber: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
  createdAt: string;
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'orders');
    });

    return unsubscribe;
  }, []);

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus as any });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'orders');
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         order.customerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const statusColors: any = {
    pending: 'bg-amber-50 text-amber-600 border-amber-100',
    confirmed: 'bg-blue-50 text-blue-600 border-blue-100',
    preparing: 'bg-[#FDFCF8] text-[#D4A373] border-[#E5E1D8]',
    out_for_delivery: 'bg-purple-50 text-purple-600 border-purple-100',
    delivered: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    cancelled: 'bg-red-50 text-red-600 border-red-100',
  };

  return (
    <div className="pt-32 pb-20 bg-[#FDFCF8] min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-serif font-bold text-[#2C1810] mb-2">Order Management</h1>
            <p className="text-[#6B4F3B]">Monitor and update the status of customer orders.</p>
          </div>
          <div className="flex gap-4 w-full md:w-auto">
            <div className="relative flex-grow md:w-64">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B4F3B]" size={18} />
              <input
                type="text"
                placeholder="Search by ID or Name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-[#E5E1D8] rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] transition-colors"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 bg-white border border-[#E5E1D8] rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] transition-colors appearance-none cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="preparing">Preparing</option>
              <option value="out_for_delivery">Out for Delivery</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-[40px] border border-[#E5E1D8] shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#FDFCF8] text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">
                  <th className="px-10 py-6">Order ID</th>
                  <th className="px-10 py-6">Customer</th>
                  <th className="px-10 py-6">Date</th>
                  <th className="px-10 py-6">Amount</th>
                  <th className="px-10 py-6">Status</th>
                  <th className="px-10 py-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-10 py-20 text-center">
                      <Loader2 className="animate-spin text-[#4A2C1D] mx-auto mb-4" size={32} />
                      <p className="text-[#6B4F3B] font-medium">Loading orders...</p>
                    </td>
                  </tr>
                ) : filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FDFCF8] transition-colors group">
                    <td className="px-10 py-6 font-mono text-sm text-[#2C1810]">#{order.trackingNumber}</td>
                    <td className="px-10 py-6">
                      <div className="flex flex-col">
                        <span className="font-bold text-[#2C1810]">{order.customerName}</span>
                        <span className="text-xs text-[#6B4F3B]">{order.email}</span>
                      </div>
                    </td>
                    <td className="px-10 py-6 text-sm text-[#6B4F3B]">
                      <div className="flex items-center gap-2">
                        <Calendar size={14} />
                        {new Date(order.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-10 py-6 font-bold text-[#2C1810]">${order.totalAmount.toFixed(2)}</td>
                    <td className="px-10 py-6">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${statusColors[order.status]}`}>
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-10 py-6 text-right">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="px-4 py-2 bg-[#F5F1E9] text-[#2C1810] rounded-xl text-xs font-bold hover:bg-[#4A2C1D] hover:text-white transition-all"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Order Details Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="absolute inset-0 bg-[#2C1810]/60 backdrop-blur-sm"
            ></motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-[#E5E1D8] flex justify-between items-center bg-[#FDFCF8]">
                <div>
                  <h2 className="text-2xl font-serif font-bold text-[#2C1810]">Order Details</h2>
                  <p className="text-xs font-mono text-[#6B4F3B]">#{selectedOrder.trackingNumber}</p>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-[#E5E1D8] rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>

              <div className="p-10 space-y-8 max-h-[70vh] overflow-y-auto">
                {/* Status Update */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Update Status</h3>
                  <div className="flex flex-wrap gap-3">
                    {Object.keys(statusColors).map(status => (
                      <button
                        key={status}
                        onClick={() => handleStatusUpdate(selectedOrder.id, status)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                          selectedOrder.status === status 
                          ? 'bg-[#4A2C1D] text-white border-[#4A2C1D] shadow-lg scale-105' 
                          : 'bg-white text-[#2C1810] border-[#E5E1D8] hover:bg-[#F5F1E9]'
                        }`}
                      >
                        {status.replace(/_/g, ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Customer Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Customer Information</h3>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 text-sm">
                        <User size={16} className="text-[#D4A373]" />
                        <span className="font-bold text-[#2C1810]">{selectedOrder.customerName}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <Mail size={16} className="text-[#D4A373]" />
                        <span className="text-[#6B4F3B]">{selectedOrder.email}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm">
                        <Phone size={16} className="text-[#D4A373]" />
                        <span className="text-[#6B4F3B]">{selectedOrder.phone}</span>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Delivery Address</h3>
                    <div className="flex items-start gap-3 text-sm">
                      <MapPin size={16} className="text-[#D4A373] shrink-0" />
                      <span className="text-[#6B4F3B] leading-relaxed">{selectedOrder.address}</span>
                    </div>
                  </div>
                </div>

                {/* Order Summary */}
                <div className="pt-8 border-t border-[#E5E1D8]">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B] mb-6">Order Summary</h3>
                  <div className="bg-[#FDFCF8] p-6 rounded-3xl border border-[#E5E1D8]">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-sm text-[#6B4F3B]">Total Amount</span>
                      <span className="text-2xl font-serif font-bold text-[#4A2C1D]">${selectedOrder.totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-[#6B4F3B]">Order Date</span>
                      <span className="text-sm font-bold text-[#2C1810]">{new Date(selectedOrder.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-8 bg-[#FDFCF8] border-t border-[#E5E1D8]">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="w-full py-4 bg-[#4A2C1D] text-white rounded-2xl font-bold hover:bg-[#2C1810] transition-all shadow-lg"
                >
                  Close Details
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
