import React, { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Search, Edit2, Trash2, X, Loader2, Image as ImageIcon, Coffee, DollarSign, Package, Tag } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  categoryId: string;
  status: 'active' | 'inactive';
}

interface Category {
  id: string;
  name: string;
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    price: 0,
    stock: 0,
    image: '',
    categoryId: '',
    status: 'active' as 'active' | 'inactive',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const prodSnap = await getDocs(query(collection(db, 'products'), orderBy('name')));
      setProducts(prodSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));

      const catSnap = await getDocs(collection(db, 'categories'));
      setCategories(catSnap.docs.map(doc => ({ id: doc.id, name: doc.data().name })));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'products');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({ ...product });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        slug: '',
        description: '',
        price: 0,
        stock: 0,
        image: '',
        categoryId: '',
        status: 'active',
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingProduct) {
        await updateDoc(doc(db, 'products', editingProduct.id), formData);
      } else {
        await addDoc(collection(db, 'products'), formData);
      }
      await fetchData();
      setIsModalOpen(false);
    } catch (error) {
      handleFirestoreError(error, editingProduct ? OperationType.UPDATE : OperationType.CREATE, 'products');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    setLoading(true);
    try {
      await deleteDoc(doc(db, 'products', id));
      await fetchData();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'products');
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="pt-32 pb-20 bg-[#FDFCF8] min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-serif font-bold text-[#2C1810] mb-2">Product Management</h1>
            <p className="text-[#6B4F3B]">Add, edit, or remove items from your café menu.</p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="px-8 py-3 bg-[#4A2C1D] text-white rounded-2xl font-bold flex items-center gap-2 hover:bg-[#2C1810] transition-all shadow-lg"
          >
            <Plus size={20} /> Add New Product
          </button>
        </div>

        {/* Search & Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-12">
          <div className="lg:col-span-3 relative">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-[#6B4F3B]" size={20} />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-16 pr-6 py-4 bg-white border border-[#E5E1D8] rounded-3xl text-sm focus:outline-none focus:border-[#4A2C1D] shadow-sm transition-all"
            />
          </div>
          <div className="bg-white px-8 py-4 rounded-3xl border border-[#E5E1D8] flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Total Items</span>
            <span className="text-2xl font-serif font-bold text-[#2C1810]">{products.length}</span>
          </div>
        </div>

        {/* Product Table */}
        <div className="bg-white rounded-[40px] border border-[#E5E1D8] shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#FDFCF8] text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">
                  <th className="px-10 py-6">Product</th>
                  <th className="px-10 py-6">Category</th>
                  <th className="px-10 py-6">Price</th>
                  <th className="px-10 py-6">Stock</th>
                  <th className="px-10 py-6">Status</th>
                  <th className="px-10 py-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E1D8]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-10 py-20 text-center">
                      <Loader2 className="animate-spin text-[#4A2C1D] mx-auto mb-4" size={32} />
                      <p className="text-[#6B4F3B] font-medium">Loading products...</p>
                    </td>
                  </tr>
                ) : filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-[#FDFCF8] transition-colors group">
                    <td className="px-10 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-[#E5E1D8]">
                          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="font-bold text-[#2C1810] mb-1">{product.name}</p>
                          <p className="text-xs text-[#6B4F3B] font-mono">/{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-10 py-6">
                      <span className="text-sm text-[#2C1810] font-medium">
                        {categories.find(c => c.id === product.categoryId)?.name || 'Uncategorized'}
                      </span>
                    </td>
                    <td className="px-10 py-6 font-bold text-[#4A2C1D]">${product.price.toFixed(2)}</td>
                    <td className="px-10 py-6">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${product.stock > 10 ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                        <span className="text-sm text-[#2C1810] font-medium">{product.stock} in stock</span>
                      </div>
                    </td>
                    <td className="px-10 py-6">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        product.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                      }`}>
                        {product.status}
                      </span>
                    </td>
                    <td className="px-10 py-6 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleOpenModal(product)}
                          className="p-2 hover:bg-[#F5F1E9] text-[#2C1810] rounded-xl transition-colors"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-2 hover:bg-red-50 text-red-500 rounded-xl transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-[#2C1810]/60 backdrop-blur-sm"
            ></motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-[#E5E1D8] flex justify-between items-center bg-[#FDFCF8]">
                <h2 className="text-2xl font-serif font-bold text-[#2C1810]">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-[#E5E1D8] rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-10 space-y-8 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Product Name</label>
                    <div className="relative">
                      <Coffee className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D4A373]" size={18} />
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full pl-12 pr-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all"
                        placeholder="e.g. Artisan Latte"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Slug (URL)</label>
                    <div className="relative">
                      <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D4A373]" size={18} />
                      <input
                        type="text"
                        required
                        value={formData.slug}
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                        className="w-full pl-12 pr-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all"
                        placeholder="artisan-latte"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Description</label>
                    <textarea
                      required
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all resize-none"
                      placeholder="Describe your masterpiece..."
                    ></textarea>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Price ($)</label>
                    <div className="relative">
                      <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D4A373]" size={18} />
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                        className="w-full pl-12 pr-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Stock Quantity</label>
                    <div className="relative">
                      <Package className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D4A373]" size={18} />
                      <input
                        type="number"
                        required
                        value={formData.stock}
                        onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
                        className="w-full pl-12 pr-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Category</label>
                    <select
                      required
                      value={formData.categoryId}
                      onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                      className="w-full px-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all"
                    >
                      <option value="">Select Category</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Status</label>
                    <select
                      required
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
                      className="w-full px-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Image URL</label>
                    <div className="relative">
                      <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D4A373]" size={18} />
                      <input
                        type="url"
                        required
                        value={formData.image}
                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                        className="w-full pl-12 pr-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all"
                        placeholder="https://images.unsplash.com/..."
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-4 bg-[#F5F1E9] text-[#2C1810] rounded-2xl font-bold hover:bg-[#E5E1D8] transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-4 bg-[#4A2C1D] text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#2C1810] transition-all shadow-lg disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="animate-spin" size={20} /> : (editingProduct ? 'Update Product' : 'Create Product')}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
