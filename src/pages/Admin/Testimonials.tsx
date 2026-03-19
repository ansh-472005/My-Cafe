import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Search, Edit2, Trash2, X, Loader2, Star, Quote, Check, User } from 'lucide-react';

export default function AdminTestimonials() {
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    content: '',
    rating: 5,
    status: 'active',
    image: ''
  });

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      const q = query(collection(db, 'testimonials'), orderBy('name', 'asc'));
      const querySnapshot = await getDocs(q);
      setTestimonials(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'testimonials');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (testimonial?: any) => {
    if (testimonial) {
      setFormData({
        name: testimonial.name,
        role: testimonial.role,
        content: testimonial.content,
        rating: testimonial.rating,
        status: testimonial.status,
        image: testimonial.image || ''
      });
      setEditingId(testimonial.id);
    } else {
      setFormData({
        name: '',
        role: '',
        content: '',
        rating: 5,
        status: 'active',
        image: ''
      });
      setEditingId(null);
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, 'testimonials', editingId), formData);
      } else {
        await addDoc(collection(db, 'testimonials'), formData);
      }
      setIsModalOpen(false);
      fetchTestimonials();
    } catch (error) {
      handleFirestoreError(error, editingId ? OperationType.UPDATE : OperationType.CREATE, 'testimonials');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this testimonial?')) return;
    setLoading(true);
    try {
      await deleteDoc(doc(db, 'testimonials', id));
      fetchTestimonials();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'testimonials');
    } finally {
      setLoading(false);
    }
  };

  const filteredTestimonials = testimonials.filter(t =>
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-serif font-bold text-[#2C1810] mb-2">Testimonials</h1>
          <p className="text-[#6B4F3B]">Manage customer feedback and reviews.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-8 py-4 bg-[#4A2C1D] text-white rounded-2xl font-bold hover:bg-[#2C1810] transition-all shadow-lg"
        >
          <Plus size={20} /> Add Testimonial
        </button>
      </div>

      <div className="bg-white p-8 rounded-[32px] border border-[#E5E1D8] shadow-sm">
        <div className="flex flex-col md:flex-row gap-6 mb-8">
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E5E1D8]" size={20} />
            <input
              type="text"
              placeholder="Search testimonials..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-6 py-4 bg-[#FDFCF8] border border-[#E5E1D8] rounded-2xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#E5E1D8]">
                <th className="pb-6 font-bold text-[#6B4F3B] uppercase tracking-widest text-xs">Customer</th>
                <th className="pb-6 font-bold text-[#6B4F3B] uppercase tracking-widest text-xs">Content</th>
                <th className="pb-6 font-bold text-[#6B4F3B] uppercase tracking-widest text-xs">Rating</th>
                <th className="pb-6 font-bold text-[#6B4F3B] uppercase tracking-widest text-xs">Status</th>
                <th className="pb-6 font-bold text-[#6B4F3B] uppercase tracking-widest text-xs text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E1D8]">
              {filteredTestimonials.map((testimonial) => (
                <tr key={testimonial.id} className="group hover:bg-[#FDFCF8] transition-colors">
                  <td className="py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-[#F5F1E9] rounded-xl overflow-hidden flex items-center justify-center text-[#4A2C1D]">
                        {testimonial.image ? (
                          <img src={testimonial.image} alt={testimonial.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <User size={24} />
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-[#2C1810]">{testimonial.name}</div>
                        <div className="text-xs text-[#6B4F3B]">{testimonial.role}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-6">
                    <div className="max-w-xs truncate text-sm text-[#6B4F3B]">
                      <Quote size={12} className="inline mr-1 opacity-50" />
                      {testimonial.content}
                    </div>
                  </td>
                  <td className="py-6">
                    <div className="flex items-center gap-1 text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={14} fill={i < testimonial.rating ? 'currentColor' : 'none'} />
                      ))}
                    </div>
                  </td>
                  <td className="py-6">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      testimonial.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
                    }`}>
                      {testimonial.status}
                    </span>
                  </td>
                  <td className="py-6 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleOpenModal(testimonial)}
                        className="p-3 bg-[#F5F1E9] text-[#2C1810] rounded-xl hover:bg-[#4A2C1D] hover:text-white transition-all"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(testimonial.id)}
                        className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all"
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

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-[#2C1810]/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[48px] shadow-2xl overflow-hidden"
            >
              <div className="p-10">
                <div className="flex justify-between items-center mb-10">
                  <h2 className="text-3xl font-serif font-bold text-[#2C1810]">
                    {editingId ? 'Edit Testimonial' : 'Add Testimonial'}
                  </h2>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="w-12 h-12 bg-[#F5F1E9] text-[#2C1810] rounded-2xl flex items-center justify-center hover:bg-[#4A2C1D] hover:text-white transition-all"
                  >
                    <X size={24} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Name</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-6 py-4 bg-[#FDFCF8] border border-[#E5E1D8] rounded-2xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Role</label>
                      <input
                        type="text"
                        required
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        className="w-full px-6 py-4 bg-[#FDFCF8] border border-[#E5E1D8] rounded-2xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Content</label>
                    <textarea
                      required
                      rows={4}
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      className="w-full px-6 py-4 bg-[#FDFCF8] border border-[#E5E1D8] rounded-2xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Rating (1-5)</label>
                      <input
                        type="number"
                        min="1"
                        max="5"
                        required
                        value={formData.rating}
                        onChange={(e) => setFormData({ ...formData, rating: parseInt(e.target.value) })}
                        className="w-full px-6 py-4 bg-[#FDFCF8] border border-[#E5E1D8] rounded-2xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Status</label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="w-full px-6 py-4 bg-[#FDFCF8] border border-[#E5E1D8] rounded-2xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Image URL</label>
                    <input
                      type="url"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                      className="w-full px-6 py-4 bg-[#FDFCF8] border border-[#E5E1D8] rounded-2xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-5 bg-[#4A2C1D] text-white rounded-full font-bold hover:bg-[#2C1810] transition-all shadow-xl flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="animate-spin" /> : <Check size={20} />}
                    {editingId ? 'Update Testimonial' : 'Add Testimonial'}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
