import React, { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Edit2, Trash2, X, Loader2, Image as ImageIcon, Tag, Coffee, CupSoda, Croissant, Leaf } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
  status: 'active' | 'inactive';
}

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    image: '',
    status: 'active' as 'active' | 'inactive',
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const q = query(collection(db, 'categories'), orderBy('name'));
      const querySnapshot = await getDocs(q);
      setCategories(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category)));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'categories');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setFormData({ ...category });
    } else {
      setEditingCategory(null);
      setFormData({
        name: '',
        slug: '',
        image: '',
        status: 'active',
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingCategory) {
        await updateDoc(doc(db, 'categories', editingCategory.id), formData);
      } else {
        await addDoc(collection(db, 'categories'), formData);
      }
      await fetchCategories();
      setIsModalOpen(false);
    } catch (error) {
      handleFirestoreError(error, editingCategory ? OperationType.UPDATE : OperationType.CREATE, 'categories');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    setLoading(true);
    try {
      await deleteDoc(doc(db, 'categories', id));
      await fetchCategories();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'categories');
    } finally {
      setLoading(false);
    }
  };

  const getCategoryIcon = (slug: string) => {
    switch (slug) {
      case 'coffee': return <Coffee size={24} />;
      case 'cold-drinks': return <CupSoda size={24} />;
      case 'pastry': return <Croissant size={24} />;
      case 'tea': return <Leaf size={24} />;
      default: return <Tag size={24} />;
    }
  };

  return (
    <div className="pt-32 pb-20 bg-[#FDFCF8] min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-3xl font-serif font-bold text-[#2C1810] mb-2">Category Management</h1>
            <p className="text-[#6B4F3B]">Organize your menu by creating and managing product categories.</p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="px-8 py-3 bg-[#4A2C1D] text-white rounded-2xl font-bold flex items-center gap-2 hover:bg-[#2C1810] transition-all shadow-lg"
          >
            <Plus size={20} /> Add New Category
          </button>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {loading ? (
            <div className="col-span-full py-20 text-center">
              <Loader2 className="animate-spin text-[#4A2C1D] mx-auto mb-4" size={32} />
              <p className="text-[#6B4F3B] font-medium">Loading categories...</p>
            </div>
          ) : categories.map((category) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl border border-[#E5E1D8] overflow-hidden group hover:shadow-xl transition-all duration-500"
            >
              <div className="relative h-48 overflow-hidden">
                <img src={category.image} alt={category.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                <div className="absolute inset-0 bg-[#2C1810]/40 flex items-center justify-center text-white">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
                    {getCategoryIcon(category.slug)}
                  </div>
                </div>
                <div className="absolute top-4 right-4 flex gap-2">
                  <button
                    onClick={() => handleOpenModal(category)}
                    className="p-2 bg-white/90 backdrop-blur-md text-[#2C1810] rounded-xl hover:bg-white transition-all shadow-lg"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(category.id)}
                    className="p-2 bg-white/90 backdrop-blur-md text-red-500 rounded-xl hover:bg-white transition-all shadow-lg"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="p-8">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xl font-serif font-bold text-[#2C1810]">{category.name}</h3>
                  <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-widest ${
                    category.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                  }`}>
                    {category.status}
                  </span>
                </div>
                <p className="text-xs text-[#6B4F3B] font-mono">/{category.slug}</p>
              </div>
            </motion.div>
          ))}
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
              className="relative w-full max-w-lg bg-white rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-[#E5E1D8] flex justify-between items-center bg-[#FDFCF8]">
                <h2 className="text-2xl font-serif font-bold text-[#2C1810]">
                  {editingCategory ? 'Edit Category' : 'Add New Category'}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-[#E5E1D8] rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-10 space-y-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Category Name</label>
                    <div className="relative">
                      <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D4A373]" size={18} />
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full pl-12 pr-4 py-3 bg-[#F5F1E9] border border-transparent rounded-2xl text-sm focus:outline-none focus:border-[#4A2C1D] focus:bg-white transition-all"
                        placeholder="e.g. Cold Drinks"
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
                        placeholder="cold-drinks"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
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
                    {loading ? <Loader2 className="animate-spin" size={20} /> : (editingCategory ? 'Update' : 'Create')}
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
