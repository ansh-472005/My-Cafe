import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { motion } from 'motion/react';
import { CreditCard, Truck, ShoppingBag, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';

export default function Checkout() {
  const { cart, total, clearCart, itemCount } = useCart();
  const { user, userData } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');

  const [formData, setFormData] = useState({
    name: userData?.name || '',
    email: userData?.email || '',
    phone: '',
    address: '',
    city: '',
    zip: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const generateTrackingNumber = () => {
    return 'ART-' + Math.random().toString(36).substring(2, 10).toUpperCase();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    const newTrackingNumber = generateTrackingNumber();
    const orderData = {
      userId: user.uid,
      trackingNumber: newTrackingNumber,
      customerName: formData.name,
      email: formData.email,
      phone: formData.phone,
      address: `${formData.address}, ${formData.city}, ${formData.zip}`,
      totalAmount: total * 1.08,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    try {
      const orderRef = await addDoc(collection(db, 'orders'), orderData);
      
      // Add order items
      const itemPromises = cart.map(item => 
        addDoc(collection(db, 'order_items'), {
          orderId: orderRef.id,
          productId: item.id,
          productName: item.name,
          quantity: item.quantity,
          price: item.price,
          subtotal: item.price * item.quantity,
        })
      );

      await Promise.all(itemPromises);
      
      setTrackingNumber(newTrackingNumber);
      setOrderSuccess(true);
      clearCart();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'orders');
    } finally {
      setLoading(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="pt-32 pb-20 bg-[#FDFCF8] min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full px-6 text-center"
        >
          <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 mx-auto mb-8">
            <CheckCircle2 size={48} />
          </div>
          <h1 className="text-3xl font-serif font-bold text-[#2C1810] mb-4">Order Placed Successfully!</h1>
          <p className="text-[#6B4F3B] mb-8">
            Thank you for your order. Your tracking number is: <br />
            <span className="font-mono font-bold text-[#4A2C1D] text-xl">{trackingNumber}</span>
          </p>
          <div className="flex flex-col gap-4">
            <button
              onClick={() => navigate(`/order/${trackingNumber}`)}
              className="w-full py-4 bg-[#4A2C1D] text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#2C1810] transition-all shadow-lg"
            >
              Track Your Order <ArrowRight size={20} />
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full py-4 bg-white border border-[#E5E1D8] text-[#2C1810] rounded-2xl font-bold hover:bg-[#F5F1E9] transition-all"
            >
              Back to Home
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 bg-[#FDFCF8] min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center gap-4 mb-12">
          <div className="w-12 h-12 bg-[#4A2C1D] rounded-2xl flex items-center justify-center text-white">
            <CreditCard size={24} />
          </div>
          <h1 className="text-4xl font-serif font-bold text-[#2C1810]">Checkout</h1>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Shipping Info */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white p-10 rounded-3xl border border-[#E5E1D8] shadow-sm">
              <div className="flex items-center gap-3 mb-8">
                <Truck size={24} className="text-[#D4A373]" />
                <h2 className="text-2xl font-serif font-bold text-[#2C1810]">Shipping Information</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#2C1810]">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all"
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#2C1810]">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all"
                    placeholder="hello@example.com"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#2C1810]">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#2C1810]">Shipping Address</label>
                  <input
                    type="text"
                    name="address"
                    required
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all"
                    placeholder="123 Street Name"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#2C1810]">City</label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all"
                    placeholder="San Francisco"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-[#2C1810]">ZIP Code</label>
                  <input
                    type="text"
                    name="zip"
                    required
                    value={formData.zip}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all"
                    placeholder="94103"
                  />
                </div>
              </div>
            </div>

            <div className="bg-white p-10 rounded-3xl border border-[#E5E1D8] shadow-sm">
              <div className="flex items-center gap-3 mb-8">
                <CreditCard size={24} className="text-[#D4A373]" />
                <h2 className="text-2xl font-serif font-bold text-[#2C1810]">Payment Method</h2>
              </div>
              <p className="text-sm text-[#6B4F3B] mb-6">Payment is processed securely. We accept all major credit cards.</p>
              <div className="p-6 bg-[#F5F1E9] rounded-2xl border-2 border-[#4A2C1D] flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-8 bg-white rounded-md border border-[#E5E1D8] flex items-center justify-center text-[8px] font-bold uppercase tracking-tighter">VISA</div>
                  <span className="font-bold text-[#2C1810]">Pay with Credit Card</span>
                </div>
                <div className="w-5 h-5 rounded-full border-4 border-[#4A2C1D] bg-white"></div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white p-8 rounded-3xl border border-[#E5E1D8] shadow-xl sticky top-32">
              <div className="flex items-center gap-3 mb-8">
                <ShoppingBag size={24} className="text-[#D4A373]" />
                <h2 className="text-2xl font-serif font-bold text-[#2C1810]">Your Order</h2>
              </div>
              
              <div className="space-y-4 mb-8 max-h-64 overflow-y-auto pr-2">
                {cart.map(item => (
                  <div key={item.id} className="flex justify-between items-center gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#2C1810] line-clamp-1">{item.name}</p>
                        <p className="text-xs text-[#6B4F3B]">Qty: {item.quantity}</p>
                      </div>
                    </div>
                    <span className="font-bold text-[#2C1810]">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-4 pt-6 border-t border-[#E5E1D8] mb-8">
                <div className="flex justify-between text-[#6B4F3B] text-sm">
                  <span>Subtotal</span>
                  <span className="font-bold text-[#2C1810]">${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#6B4F3B] text-sm">
                  <span>Shipping</span>
                  <span className="text-emerald-600 font-bold uppercase tracking-widest text-[10px]">Free</span>
                </div>
                <div className="flex justify-between text-[#6B4F3B] text-sm">
                  <span>Tax (8%)</span>
                  <span className="font-bold text-[#2C1810]">${(total * 0.08).toFixed(2)}</span>
                </div>
                <div className="pt-4 border-t border-[#E5E1D8] flex justify-between items-center">
                  <span className="text-lg font-bold text-[#2C1810]">Total</span>
                  <span className="text-3xl font-serif font-bold text-[#4A2C1D]">${(total * 1.08).toFixed(2)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-[#4A2C1D] text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#2C1810] transition-all shadow-lg hover:shadow-xl disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : 'Place Order'}
                {!loading && <ArrowRight size={20} />}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
