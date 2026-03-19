import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  List, 
  ClipboardList, 
  MessageSquare, 
  Star, 
  Settings, 
  LogOut,
  ChevronRight,
  Coffee
} from 'lucide-react';
import { motion } from 'motion/react';
import { logout } from '../../firebase';
import { useNavigate } from 'react-router-dom';

const menuItems = [
  { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { name: 'Products', path: '/admin/products', icon: ShoppingBag },
  { name: 'Orders', path: '/admin/orders', icon: ClipboardList },
  { name: 'Categories', path: '/admin/categories', icon: List },
  { name: 'Testimonials', path: '/admin/testimonials', icon: Star },
  { name: 'Messages', path: '/admin/messages', icon: MessageSquare },
  { name: 'Settings', path: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen bg-[#FDFCF8]">
      {/* Sidebar */}
      <aside className="w-80 bg-white border-r border-[#E5E1D8] fixed h-screen z-40 hidden lg:flex flex-col">
        <div className="p-10 border-b border-[#E5E1D8]">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-12 h-12 bg-[#4A2C1D] rounded-2xl flex items-center justify-center text-white group-hover:rotate-12 transition-transform">
              <Coffee size={28} />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-serif font-bold tracking-tight text-[#2C1810]">L'Artiste</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4A373]">Admin Panel</span>
            </div>
          </Link>
        </div>

        <nav className="flex-grow p-8 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center justify-between px-6 py-4 rounded-2xl transition-all group ${
                  isActive 
                    ? 'bg-[#4A2C1D] text-white shadow-lg shadow-[#4A2C1D]/20' 
                    : 'text-[#6B4F3B] hover:bg-[#F5F1E9] hover:text-[#2C1810]'
                }`}
              >
                <div className="flex items-center gap-4">
                  <item.icon size={20} className={isActive ? 'text-white' : 'text-[#D4A373] group-hover:text-[#4A2C1D]'} />
                  <span className="font-bold text-sm tracking-wide">{item.name}</span>
                </div>
                {isActive && <motion.div layoutId="active-pill" className="w-1.5 h-1.5 bg-white rounded-full" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-8 border-t border-[#E5E1D8]">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-6 py-4 text-[#6B4F3B] hover:bg-red-50 hover:text-red-600 rounded-2xl transition-all font-bold text-sm"
          >
            <LogOut size={20} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow lg:ml-80 min-h-screen">
        <div className="p-8 lg:p-16 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
