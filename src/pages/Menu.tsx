import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Filter, ShoppingCart, ArrowRight, Loader2, Coffee, CupSoda, Croissant, Leaf } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  image: string;
  categoryId: string;
  status: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

export default function Menu() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const { addToCart } = useCart();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const catSnap = await getDocs(collection(db, 'categories'));
        const cats = catSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
        setCategories(cats);

        const prodSnap = await getDocs(query(collection(db, 'products'), where('status', '==', 'active')));
        const prods = prodSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        setProducts(prods);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'products');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategory === 'all' || product.categoryId === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         product.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  }).sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    return 0;
  });

  const getCategoryIcon = (slug: string) => {
    switch (slug) {
      case 'coffee': return <Coffee size={18} />;
      case 'cold-drinks': return <CupSoda size={18} />;
      case 'pastry': return <Croissant size={18} />;
      case 'tea': return <Leaf size={18} />;
      default: return <Coffee size={18} />;
    }
  };

  return (
    <div className="pt-32 pb-20 bg-[#FDFCF8]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="text-[#D4A373] font-bold tracking-widest uppercase text-xs mb-4 block">Our Menu</span>
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-[#2C1810] mb-6">Explore Our Artisanal <br /> Creations</h1>
          <p className="text-[#6B4F3B] max-w-2xl mx-auto">
            From perfectly roasted beans to freshly baked pastries, every item on our menu is crafted with precision and passion.
          </p>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col lg:flex-row gap-8 mb-12 items-center justify-between">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${selectedCategory === 'all' ? 'bg-[#4A2C1D] text-white shadow-lg' : 'bg-white text-[#2C1810] border border-[#E5E1D8] hover:bg-[#F5F1E9]'}`}
            >
              All Items
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-6 py-2 rounded-full text-sm font-bold transition-all ${selectedCategory === cat.id ? 'bg-[#4A2C1D] text-white shadow-lg' : 'bg-white text-[#2C1810] border border-[#E5E1D8] hover:bg-[#F5F1E9]'}`}
              >
                {getCategoryIcon(cat.slug)}
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 w-full lg:w-auto">
            <div className="relative flex-grow lg:w-64">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B4F3B]" size={18} />
              <input
                type="text"
                placeholder="Search menu..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border border-[#E5E1D8] rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] transition-colors"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-3 bg-white border border-[#E5E1D8] rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] transition-colors appearance-none cursor-pointer"
            >
              <option value="newest">Newest</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="h-96 flex flex-col items-center justify-center gap-4">
            <Loader2 className="animate-spin text-[#4A2C1D]" size={40} />
            <p className="text-[#6B4F3B] font-medium">Brewing your menu...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className="group bg-white rounded-3xl overflow-hidden border border-[#E5E1D8] hover:shadow-2xl transition-all duration-500 flex flex-col"
                >
                  <Link to={`/product/${product.slug}`} className="relative h-64 overflow-hidden block">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="px-6 py-2 bg-white text-[#2C1810] rounded-full text-xs font-bold uppercase tracking-widest shadow-xl">View Details</span>
                    </div>
                  </Link>
                  <div className="p-8 flex-grow flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-xl font-serif font-bold text-[#2C1810] group-hover:text-[#4A2C1D] transition-colors">{product.name}</h3>
                      <span className="text-lg font-bold text-[#4A2C1D]">${product.price.toFixed(2)}</span>
                    </div>
                    <p className="text-sm text-[#6B4F3B] line-clamp-2 mb-6 flex-grow leading-relaxed">
                      {product.description}
                    </p>
                    <button 
                      onClick={() => addToCart(product)}
                      className="w-full py-3 bg-[#F5F1E9] text-[#2C1810] rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#4A2C1D] hover:text-white transition-all group/btn"
                    >
                      <ShoppingCart size={18} /> Add to Cart
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {!loading && filteredProducts.length === 0 && (
          <div className="h-96 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 bg-[#F5F1E9] rounded-full flex items-center justify-center text-[#6B4F3B] mb-6">
              <Search size={32} />
            </div>
            <h3 className="text-2xl font-serif font-bold text-[#2C1810] mb-2">No items found</h3>
            <p className="text-[#6B4F3B]">Try adjusting your search or filters to find what you're looking for.</p>
            <button
              onClick={() => { setSelectedCategory('all'); setSearchQuery(''); }}
              className="mt-6 text-[#4A2C1D] font-bold hover:underline"
            >
              Clear all filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
