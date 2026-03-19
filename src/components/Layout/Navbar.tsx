import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Menu, X, Coffee, LogOut, LayoutDashboard } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { logout } from '../../firebase';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { user, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Menu', path: '/menu' },
    { name: 'Contact', path: '/contact' },
    { name: 'My Orders', path: '/my-orders', private: true },
  ];

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white/80 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-[#4A2C1D] rounded-full flex items-center justify-center text-white group-hover:rotate-12 transition-transform">
            <Coffee size={24} />
          </div>
          <span className="text-2xl font-serif font-bold tracking-tight text-[#2C1810]">L'Artiste</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            (!link.private || user) && (
              <Link
                key={link.name}
                to={link.path}
                className="text-sm font-medium hover:text-[#4A2C1D] transition-colors relative group"
              >
                {link.name}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#4A2C1D] transition-all group-hover:w-full"></span>
              </Link>
            )
          ))}
          {isAdmin && (
            <Link to="/admin" className="flex items-center gap-1 text-sm font-medium text-[#4A2C1D] hover:text-[#2C1810]">
              <LayoutDashboard size={16} /> Admin
            </Link>
          )}
        </div>

        <div className="flex items-center gap-4">
          <Link to="/cart" className="relative p-2 hover:bg-[#F5F1E9] rounded-full transition-colors group">
            <ShoppingCart size={22} className="text-[#2C1810]" />
            {itemCount > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 bg-[#4A2C1D] text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white">
                {itemCount}
              </span>
            )}
          </Link>
          
          {user ? (
            <div className="flex items-center gap-3">
              <Link to="/profile" className="p-2 hover:bg-[#F5F1E9] rounded-full transition-colors" title="Profile">
                <User size={22} className="text-[#2C1810]" />
              </Link>
              <button onClick={handleLogout} className="p-2 hover:bg-[#F5F1E9] rounded-full transition-colors" title="Logout">
                <LogOut size={22} className="text-[#2C1810]" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="px-6 py-2 bg-[#4A2C1D] text-white rounded-full text-sm font-medium hover:bg-[#2C1810] transition-all shadow-md hover:shadow-lg">
              Sign In
            </Link>
          )}

          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden p-2 hover:bg-[#F5F1E9] rounded-full transition-colors">
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 w-full bg-white shadow-xl border-t border-[#E5E1D8] p-6 md:hidden"
          >
            <div className="flex flex-col gap-4">
              {navLinks.map((link) => (
                (!link.private || user) && (
                  <Link
                    key={link.name}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className="text-lg font-medium text-[#2C1810] hover:text-[#4A2C1D]"
                  >
                    {link.name}
                  </Link>
                )
              ))}
              {isAdmin && (
                <Link to="/admin" onClick={() => setIsOpen(false)} className="text-lg font-medium text-[#4A2C1D]">
                  Admin Dashboard
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
