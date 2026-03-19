import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Star, ArrowLeft, Plus, Minus, Check, ChevronRight, Loader2, Package, Truck, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!slug) return;
      try {
        const q = query(
          collection(db, 'products'),
          where('slug', '==', slug),
          limit(1)
        );
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          setProduct({ id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, 'products');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [slug]);

  const handleAddToCart = () => {
    if (!product) return;
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) {
    return (
      <div className="pt-32 pb-20 bg-[#FDFCF8] min-h-screen flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-[#4A2C1D]" size={40} />
        <p className="text-[#6B4F3B] font-medium">Brewing details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="pt-32 pb-20 bg-[#FDFCF8] min-h-screen flex items-center justify-center">
        <div className="max-w-md w-full px-6 text-center">
          <h1 className="text-3xl font-serif font-bold text-[#2C1810] mb-4">Product not found</h1>
          <p className="text-[#6B4F3B] mb-10">The product you're looking for doesn't exist or has been removed.</p>
          <Link
            to="/menu"
            className="inline-flex items-center gap-2 px-10 py-4 bg-[#4A2C1D] text-white rounded-full font-bold hover:bg-[#2C1810] transition-all shadow-lg"
          >
            Back to Menu <ArrowLeft size={20} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20 bg-[#FDFCF8] min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <button
          onClick={() => navigate(-1)}
          className="group flex items-center gap-2 text-[#6B4F3B] hover:text-[#2C1810] transition-all mb-12 font-bold uppercase tracking-widest text-xs"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          Back to Menu
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Product Image */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative aspect-square rounded-[48px] overflow-hidden shadow-2xl bg-white border border-[#E5E1D8]"
          >
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute top-8 left-8">
              <span className={`px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                product.status === 'active' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'
              }`}>
                {product.status === 'active' ? 'In Stock' : 'Out of Stock'}
              </span>
            </div>
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col"
          >
            <div className="flex items-center gap-2 mb-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#D4A373]">{product.category}</span>
              <ChevronRight size={14} className="text-[#E5E1D8]" />
              <span className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">{product.name}</span>
            </div>

            <h1 className="text-5xl md:text-6xl font-serif font-bold text-[#2C1810] mb-6 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-6 mb-10">
              <div className="flex items-center gap-1 text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={18} fill={i < 4 ? 'currentColor' : 'none'} />
                ))}
                <span className="ml-2 text-sm font-bold text-[#6B4F3B]">(4.8/5)</span>
              </div>
              <div className="w-1 h-1 bg-[#E5E1D8] rounded-full" />
              <span className="text-sm font-bold text-[#6B4F3B]">120+ Reviews</span>
            </div>

            <p className="text-xl text-[#6B4F3B] leading-relaxed mb-12">
              {product.description}
            </p>

            <div className="flex items-center gap-8 mb-12">
              <span className="text-4xl font-serif font-bold text-[#4A2C1D]">
                ${product.price.toFixed(2)}
              </span>
              <div className="flex items-center bg-white border border-[#E5E1D8] rounded-2xl p-2 shadow-sm">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 flex items-center justify-center text-[#6B4F3B] hover:bg-[#F5F1E9] rounded-xl transition-all"
                >
                  <Minus size={18} />
                </button>
                <span className="w-12 text-center font-bold text-[#2C1810]">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 flex items-center justify-center text-[#6B4F3B] hover:bg-[#F5F1E9] rounded-xl transition-all"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mb-16">
              <button
                onClick={handleAddToCart}
                disabled={product.status !== 'active'}
                className={`flex-grow px-10 py-5 rounded-full font-bold flex items-center justify-center gap-3 transition-all shadow-xl ${
                  added
                    ? 'bg-emerald-500 text-white'
                    : 'bg-[#4A2C1D] text-white hover:bg-[#2C1810] active:scale-95'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {added ? (
                  <>
                    <Check size={22} /> Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag size={22} /> Add to Cart
                  </>
                )}
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-12 border-t border-[#E5E1D8]">
              <div className="flex flex-col gap-3">
                <div className="w-10 h-10 bg-[#F5F1E9] rounded-xl flex items-center justify-center text-[#4A2C1D]">
                  <Package size={20} />
                </div>
                <h4 className="font-bold text-[#2C1810] text-sm">Fresh Ingredients</h4>
                <p className="text-xs text-[#6B4F3B]">Sourced daily from local organic farms.</p>
              </div>
              <div className="flex flex-col gap-3">
                <div className="w-10 h-10 bg-[#F5F1E9] rounded-xl flex items-center justify-center text-[#4A2C1D]">
                  <Truck size={20} />
                </div>
                <h4 className="font-bold text-[#2C1810] text-sm">Fast Delivery</h4>
                <p className="text-xs text-[#6B4F3B]">Delivered to your door within 30 mins.</p>
              </div>
              <div className="flex flex-col gap-3">
                <div className="w-10 h-10 bg-[#F5F1E9] rounded-xl flex items-center justify-center text-[#4A2C1D]">
                  <ShieldCheck size={20} />
                </div>
                <h4 className="font-bold text-[#2C1810] text-sm">Quality Assured</h4>
                <p className="text-xs text-[#6B4F3B]">Handcrafted by our master baristas.</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
