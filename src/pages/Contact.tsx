import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Phone, MapPin, Send, MessageSquare, Clock, Instagram, Facebook, Twitter, Loader2, CheckCircle2 } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await addDoc(collection(db, 'messages'), {
        ...formData,
        status: 'unread',
        createdAt: serverTimestamp()
      });
      setSuccess(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err: any) {
      setError('Failed to send message. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#FDFCF8] min-h-screen pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header Section */}
        <div className="text-center mb-20">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs font-bold uppercase tracking-[0.3em] text-[#D4A373] mb-4 block"
          >
            Get in Touch
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-serif font-bold text-[#2C1810] mb-6"
          >
            Let's Start a <br /> <span className="italic text-[#D4A373]">Conversation</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-[#6B4F3B] max-w-2xl mx-auto leading-relaxed"
          >
            Have a question, feedback, or just want to say hello? We'd love to hear from you.
            Our team is here to help and ensure your experience is exceptional.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Contact Info Cards */}
          <div className="lg:col-span-1 space-y-8">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white p-8 rounded-[40px] border border-[#E5E1D8] shadow-xl hover:shadow-2xl transition-all group"
            >
              <div className="w-14 h-14 bg-[#F5F1E9] rounded-2xl flex items-center justify-center text-[#4A2C1D] mb-6 group-hover:bg-[#4A2C1D] group-hover:text-white transition-all">
                <Mail size={24} />
              </div>
              <h3 className="text-xl font-serif font-bold text-[#2C1810] mb-2">Email Us</h3>
              <p className="text-[#6B4F3B] mb-4">Our friendly team is here to help.</p>
              <a href="mailto:hello@lartiste.cafe" className="text-[#4A2C1D] font-bold hover:underline">hello@lartiste.cafe</a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white p-8 rounded-[40px] border border-[#E5E1D8] shadow-xl hover:shadow-2xl transition-all group"
            >
              <div className="w-14 h-14 bg-[#F5F1E9] rounded-2xl flex items-center justify-center text-[#4A2C1D] mb-6 group-hover:bg-[#4A2C1D] group-hover:text-white transition-all">
                <Phone size={24} />
              </div>
              <h3 className="text-xl font-serif font-bold text-[#2C1810] mb-2">Call Us</h3>
              <p className="text-[#6B4F3B] mb-4">Mon-Fri from 8am to 5pm.</p>
              <a href="tel:+1234567890" className="text-[#4A2C1D] font-bold hover:underline">+1 (234) 567-890</a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white p-8 rounded-[40px] border border-[#E5E1D8] shadow-xl hover:shadow-2xl transition-all group"
            >
              <div className="w-14 h-14 bg-[#F5F1E9] rounded-2xl flex items-center justify-center text-[#4A2C1D] mb-6 group-hover:bg-[#4A2C1D] group-hover:text-white transition-all">
                <MapPin size={24} />
              </div>
              <h3 className="text-xl font-serif font-bold text-[#2C1810] mb-2">Visit Us</h3>
              <p className="text-[#6B4F3B] mb-4">Come say hello at our café.</p>
              <p className="text-[#4A2C1D] font-bold">123 Coffee Street, Artisan District</p>
            </motion.div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white p-10 md:p-16 rounded-[48px] border border-[#E5E1D8] shadow-2xl relative overflow-hidden"
            >
              {success ? (
                <div className="text-center py-20">
                  <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8">
                    <CheckCircle2 size={40} />
                  </div>
                  <h2 className="text-3xl font-serif font-bold text-[#2C1810] mb-4">Message Sent!</h2>
                  <p className="text-[#6B4F3B] mb-8 max-w-md mx-auto">
                    Thank you for reaching out. We've received your message and will get back to you as soon as possible.
                  </p>
                  <button
                    onClick={() => setSuccess(false)}
                    className="px-8 py-4 bg-[#4A2C1D] text-white rounded-full font-bold hover:bg-[#2C1810] transition-all"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <>
                  <div className="mb-12">
                    <h2 className="text-3xl font-serif font-bold text-[#2C1810] mb-4">Send us a Message</h2>
                    <p className="text-[#6B4F3B]">Fill out the form below and we'll get back to you within 24 hours.</p>
                  </div>

                  {error && (
                    <div className="mb-8 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-medium">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B] ml-2">Your Name</label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="John Doe"
                          className="w-full px-8 py-5 bg-[#FDFCF8] border border-[#E5E1D8] rounded-3xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all placeholder:text-[#E5E1D8]"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B] ml-2">Email Address</label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="john@example.com"
                          className="w-full px-8 py-5 bg-[#FDFCF8] border border-[#E5E1D8] rounded-3xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all placeholder:text-[#E5E1D8]"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B] ml-2">Subject</label>
                      <input
                        type="text"
                        required
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="How can we help?"
                        className="w-full px-8 py-5 bg-[#FDFCF8] border border-[#E5E1D8] rounded-3xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all placeholder:text-[#E5E1D8]"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B] ml-2">Message</label>
                      <textarea
                        required
                        rows={6}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Tell us more about your inquiry..."
                        className="w-full px-8 py-5 bg-[#FDFCF8] border border-[#E5E1D8] rounded-3xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all placeholder:text-[#E5E1D8] resize-none"
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-5 bg-[#4A2C1D] text-white rounded-full font-bold hover:bg-[#2C1810] transition-all shadow-xl flex items-center justify-center gap-3 disabled:opacity-50 group"
                    >
                      {loading ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        <>
                          Send Message <Send size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                        </>
                      )}
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        </div>

        {/* Map Section Placeholder */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20 h-[500px] bg-[#F5F1E9] rounded-[48px] border border-[#E5E1D8] overflow-hidden relative group"
        >
          <img 
            src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&q=80&w=1920" 
            alt="Map Location" 
            className="w-full h-full object-cover opacity-60 grayscale group-hover:grayscale-0 transition-all duration-700"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-white/90 backdrop-blur-md p-8 rounded-3xl border border-white/20 shadow-2xl text-center max-w-sm">
              <div className="w-12 h-12 bg-[#4A2C1D] rounded-xl flex items-center justify-center text-white mx-auto mb-4 shadow-lg">
                <MapPin size={24} />
              </div>
              <h3 className="text-xl font-serif font-bold text-[#2C1810] mb-2">Our Location</h3>
              <p className="text-[#6B4F3B] mb-6">123 Coffee Street, Artisan District, CA 90210</p>
              <button className="text-[#4A2C1D] font-bold hover:underline flex items-center gap-2 mx-auto">
                Get Directions <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function ArrowRight({ size, className }: { size: number, className?: string }) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}
