import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Coffee } from 'lucide-react';

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, total, itemCount } = useCart();

  if (itemCount === 0) {
    return (
      <div className="pt-32 pb-20 bg-[#FDFCF8] min-h-screen flex items-center justify-center">
        <div className="max-w-md w-full px-6 text-center">
          <div className="w-24 h-24 bg-[#F5F1E9] rounded-full flex items-center justify-center text-[#6B4F3B] mx-auto mb-8">
            <ShoppingBag size={40} />
          </div>
          <h1 className="text-3xl font-serif font-bold text-[#2C1810] mb-4">Your cart is empty</h1>
          <p className="text-[#6B4F3B] mb-10">Looks like you haven't added any artisanal treats to your cart yet.</p>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-10 py-4 bg-[#4A2C1D] text-white rounded-full font-bold hover:bg-[#2C1810] transition-all shadow-lg"
          >
            Browse Menu <ArrowRight size={20} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 bg-[#FDFCF8] min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center gap-4 mb-12">
          <div className="w-12 h-12 bg-[#4A2C1D] rounded-2xl flex items-center justify-center text-white">
            <ShoppingBag size={24} />
          </div>
          <h1 className="text-4xl font-serif font-bold text-[#2C1810]">Your Shopping Cart</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-6">
            <AnimatePresence mode="popLayout">
              {cart.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="bg-white p-6 rounded-3xl border border-[#E5E1D8] flex flex-col sm:flex-row items-center gap-6 group hover:shadow-lg transition-all"
                >
                  <div className="w-32 h-32 rounded-2xl overflow-hidden shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  </div>
                  <div className="flex-grow text-center sm:text-left">
                    <h3 className="text-xl font-serif font-bold text-[#2C1810] mb-1">{item.name}</h3>
                    <p className="text-[#4A2C1D] font-bold mb-4">${item.price.toFixed(2)}</p>
                    <div className="flex items-center justify-center sm:justify-start gap-4">
                      <div className="flex items-center bg-[#F5F1E9] rounded-xl p-1">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center text-[#2C1810] hover:bg-white rounded-lg transition-colors"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="w-10 text-center font-bold text-[#2C1810]">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center text-[#2C1810] hover:bg-white rounded-lg transition-colors"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                  <div className="text-right hidden sm:block">
                    <p className="text-sm text-[#6B4F3B] mb-1 uppercase tracking-widest font-bold">Subtotal</p>
                    <p className="text-xl font-serif font-bold text-[#2C1810]">${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white p-8 rounded-3xl border border-[#E5E1D8] shadow-xl sticky top-32">
              <h2 className="text-2xl font-serif font-bold text-[#2C1810] mb-8">Order Summary</h2>
              
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-[#6B4F3B]">
                  <span>Subtotal ({itemCount} items)</span>
                  <span className="font-bold text-[#2C1810]">${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#6B4F3B]">
                  <span>Shipping</span>
                  <span className="text-emerald-600 font-bold uppercase tracking-widest text-xs">Free</span>
                </div>
                <div className="flex justify-between text-[#6B4F3B]">
                  <span>Estimated Tax</span>
                  <span className="font-bold text-[#2C1810]">${(total * 0.08).toFixed(2)}</span>
                </div>
                <div className="pt-4 border-t border-[#E5E1D8] flex justify-between items-center">
                  <span className="text-lg font-bold text-[#2C1810]">Total</span>
                  <span className="text-3xl font-serif font-bold text-[#4A2C1D]">${(total * 1.08).toFixed(2)}</span>
                </div>
              </div>

              <Link
                to="/checkout"
                className="w-full py-4 bg-[#4A2C1D] text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#2C1810] transition-all shadow-lg hover:shadow-xl group"
              >
                Proceed to Checkout <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>

              <div className="mt-8 p-4 bg-[#F5F1E9] rounded-2xl flex items-start gap-3">
                <Coffee size={20} className="text-[#4A2C1D] shrink-0" />
                <p className="text-xs text-[#6B4F3B] leading-relaxed">
                  Every order is prepared fresh. Estimated preparation time: 15-20 minutes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
