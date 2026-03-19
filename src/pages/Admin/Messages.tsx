import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Trash2, X, Loader2, Mail, User, Calendar, MessageSquare, Check, Eye } from 'lucide-react';

export default function AdminMessages() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMessage, setSelectedMessage] = useState<any | null>(null);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const q = query(collection(db, 'messages'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      setMessages(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'messages');
    } finally {
      setLoading(false);
    }
  };

  const handleViewMessage = async (message: any) => {
    setSelectedMessage(message);
    if (message.status === 'unread') {
      try {
        await updateDoc(doc(db, 'messages', message.id), { status: 'read' });
        fetchMessages();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, 'messages');
      }
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    setLoading(true);
    try {
      await deleteDoc(doc(db, 'messages', id));
      fetchMessages();
      if (selectedMessage?.id === id) setSelectedMessage(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'messages');
    } finally {
      setLoading(false);
    }
  };

  const filteredMessages = messages.filter(m =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-serif font-bold text-[#2C1810] mb-2">Messages</h1>
          <p className="text-[#6B4F3B]">View and manage customer inquiries.</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[32px] border border-[#E5E1D8] shadow-sm">
        <div className="flex flex-col md:flex-row gap-6 mb-8">
          <div className="relative flex-grow">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E5E1D8]" size={20} />
            <input
              type="text"
              placeholder="Search messages..."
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
                <th className="pb-6 font-bold text-[#6B4F3B] uppercase tracking-widest text-xs">Sender</th>
                <th className="pb-6 font-bold text-[#6B4F3B] uppercase tracking-widest text-xs">Subject</th>
                <th className="pb-6 font-bold text-[#6B4F3B] uppercase tracking-widest text-xs">Date</th>
                <th className="pb-6 font-bold text-[#6B4F3B] uppercase tracking-widest text-xs">Status</th>
                <th className="pb-6 font-bold text-[#6B4F3B] uppercase tracking-widest text-xs text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E1D8]">
              {filteredMessages.map((message) => (
                <tr key={message.id} className={`group hover:bg-[#FDFCF8] transition-colors ${message.status === 'unread' ? 'bg-[#FDFCF8]/50' : ''}`}>
                  <td className="py-6">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${message.status === 'unread' ? 'bg-[#4A2C1D] text-white' : 'bg-[#F5F1E9] text-[#2C1810]'}`}>
                        <User size={20} />
                      </div>
                      <div>
                        <div className={`font-bold text-[#2C1810] ${message.status === 'unread' ? 'font-black' : ''}`}>{message.name}</div>
                        <div className="text-xs text-[#6B4F3B]">{message.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-6">
                    <div className={`text-sm text-[#2C1810] ${message.status === 'unread' ? 'font-bold' : ''}`}>
                      {message.subject}
                    </div>
                  </td>
                  <td className="py-6">
                    <div className="flex items-center gap-2 text-xs text-[#6B4F3B]">
                      <Calendar size={14} />
                      {new Date(message.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="py-6">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      message.status === 'unread' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'
                    }`}>
                      {message.status}
                    </span>
                  </td>
                  <td className="py-6 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleViewMessage(message)}
                        className="p-3 bg-[#F5F1E9] text-[#2C1810] rounded-xl hover:bg-[#4A2C1D] hover:text-white transition-all"
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(message.id)}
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
        {selectedMessage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedMessage(null)}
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
                  <h2 className="text-3xl font-serif font-bold text-[#2C1810]">Message Details</h2>
                  <button
                    onClick={() => setSelectedMessage(null)}
                    className="w-12 h-12 bg-[#F5F1E9] text-[#2C1810] rounded-2xl flex items-center justify-center hover:bg-[#4A2C1D] hover:text-white transition-all"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 text-[#6B4F3B]">
                        <User size={18} />
                        <span className="text-xs font-bold uppercase tracking-widest">From</span>
                      </div>
                      <div className="font-bold text-[#2C1810] text-xl">{selectedMessage.name}</div>
                      <div className="text-[#6B4F3B]">{selectedMessage.email}</div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3 text-[#6B4F3B]">
                        <Calendar size={18} />
                        <span className="text-xs font-bold uppercase tracking-widest">Date</span>
                      </div>
                      <div className="font-bold text-[#2C1810] text-xl">
                        {new Date(selectedMessage.createdAt).toLocaleDateString()}
                      </div>
                      <div className="text-[#6B4F3B]">
                        {new Date(selectedMessage.createdAt).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-[#6B4F3B]">
                      <MessageSquare size={18} />
                      <span className="text-xs font-bold uppercase tracking-widest">Subject</span>
                    </div>
                    <div className="font-bold text-[#2C1810] text-2xl">{selectedMessage.subject}</div>
                  </div>

                  <div className="space-y-4 p-8 bg-[#FDFCF8] border border-[#E5E1D8] rounded-[32px]">
                    <div className="flex items-center gap-3 text-[#6B4F3B]">
                      <Mail size={18} />
                      <span className="text-xs font-bold uppercase tracking-widest">Message</span>
                    </div>
                    <div className="text-[#2C1810] leading-relaxed whitespace-pre-wrap">
                      {selectedMessage.message}
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <a
                      href={`mailto:${selectedMessage.email}?subject=Re: ${selectedMessage.subject}`}
                      className="flex-grow py-5 bg-[#4A2C1D] text-white rounded-full font-bold hover:bg-[#2C1810] transition-all shadow-xl flex items-center justify-center gap-3"
                    >
                      <Mail size={20} /> Reply via Email
                    </a>
                    <button
                      onClick={() => handleDelete(selectedMessage.id)}
                      className="px-8 py-5 bg-red-50 text-red-600 rounded-full font-bold hover:bg-red-600 hover:text-white transition-all"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
