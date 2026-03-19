import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownRight, 
  Clock, 
  ChevronRight,
  Coffee,
  Loader2
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    totalUsers: 0,
    totalProducts: 0,
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const ordersSnap = await getDocs(collection(db, 'orders'));
        const usersSnap = await getDocs(collection(db, 'users'));
        const productsSnap = await getDocs(collection(db, 'products'));

        const totalRevenue = ordersSnap.docs.reduce((acc, doc) => acc + (doc.data().totalAmount || 0), 0);
        
        setStats({
          totalOrders: ordersSnap.size,
          totalRevenue,
          totalUsers: usersSnap.size,
          totalProducts: productsSnap.size,
        });

        const recentOrdersQuery = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(5));
        const recentOrdersSnap = await getDocs(recentOrdersQuery);
        setRecentOrders(recentOrdersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'admin_stats');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const chartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Revenue ($)',
        data: [1200, 1900, 1500, 2500, 2200, 3000],
        borderColor: '#4A2C1D',
        backgroundColor: 'rgba(74, 44, 29, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const barData = {
    labels: ['Espresso', 'Latte', 'Cappuccino', 'Cold Brew', 'Mocha'],
    datasets: [
      {
        label: 'Sales by Product',
        data: [65, 59, 80, 81, 56],
        backgroundColor: '#D4A373',
        borderRadius: 8,
      },
    ],
  };

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 bg-[#FDFCF8]">
        <Loader2 className="animate-spin text-[#4A2C1D]" size={40} />
        <p className="text-[#6B4F3B] font-medium">Loading analytics...</p>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 bg-[#FDFCF8] min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-serif font-bold text-[#2C1810] mb-2">Admin Dashboard</h1>
            <p className="text-[#6B4F3B]">Welcome back! Here's what's happening today.</p>
          </div>
          <div className="flex gap-4">
            <button className="px-6 py-2 bg-white border border-[#E5E1D8] text-[#2C1810] rounded-xl text-sm font-bold hover:bg-[#F5F1E9] transition-all">
              Download Report
            </button>
            <button className="px-6 py-2 bg-[#4A2C1D] text-white rounded-xl text-sm font-bold hover:bg-[#2C1810] transition-all shadow-lg">
              Manage Products
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {[
            { label: 'Total Revenue', value: `$${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50', trend: '+12.5%' },
            { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-50', trend: '+8.2%' },
            { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-purple-600', bg: 'bg-purple-50', trend: '+5.4%' },
            { label: 'Active Products', value: stats.totalProducts, icon: Coffee, color: 'text-[#D4A373]', bg: 'bg-[#FDFCF8]', trend: '0%' },
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white p-8 rounded-3xl border border-[#E5E1D8] shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex justify-between items-start mb-6">
                <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center`}>
                  <stat.icon size={24} />
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${stat.trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                  {stat.trend}
                </span>
              </div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#6B4F3B] mb-2">{stat.label}</h3>
              <p className="text-3xl font-serif font-bold text-[#2C1810]">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <div className="bg-white p-8 rounded-3xl border border-[#E5E1D8] shadow-sm">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-serif font-bold text-[#2C1810]">Revenue Growth</h3>
              <select className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B] bg-transparent border-none focus:outline-none cursor-pointer">
                <option>Last 6 Months</option>
                <option>Last Year</option>
              </select>
            </div>
            <div className="h-80">
              <Line data={chartData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-[#E5E1D8] shadow-sm">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-serif font-bold text-[#2C1810]">Top Selling Products</h3>
              <TrendingUp size={20} className="text-[#D4A373]" />
            </div>
            <div className="h-80">
              <Bar data={barData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-3xl border border-[#E5E1D8] shadow-sm overflow-hidden">
          <div className="p-8 border-b border-[#E5E1D8] flex justify-between items-center">
            <h3 className="text-xl font-serif font-bold text-[#2C1810]">Recent Orders</h3>
            <button className="text-sm font-bold text-[#4A2C1D] hover:underline flex items-center gap-1">
              View All <ChevronRight size={16} />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#FDFCF8] text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">
                  <th className="px-8 py-4">Order ID</th>
                  <th className="px-8 py-4">Customer</th>
                  <th className="px-8 py-4">Status</th>
                  <th className="px-8 py-4">Amount</th>
                  <th className="px-8 py-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8]">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FDFCF8] transition-colors group">
                    <td className="px-8 py-6 font-mono text-sm text-[#2C1810]">#{order.trackingNumber}</td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="font-bold text-[#2C1810]">{order.customerName}</span>
                        <span className="text-xs text-[#6B4F3B]">{order.email}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        order.status === 'delivered' ? 'bg-emerald-50 text-emerald-600' :
                        order.status === 'pending' ? 'bg-amber-50 text-amber-600' :
                        'bg-blue-50 text-blue-600'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 font-bold text-[#2C1810]">${order.totalAmount.toFixed(2)}</td>
                    <td className="px-8 py-6 text-sm text-[#6B4F3B]">
                      <div className="flex items-center gap-2">
                        <Clock size={14} />
                        {new Date(order.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
