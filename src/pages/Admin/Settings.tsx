import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { motion } from 'motion/react';
import { Save, Loader2, Globe, Mail, Phone, MapPin, Instagram, Facebook, Twitter, Clock, Shield, Check } from 'lucide-react';

export default function AdminSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    siteName: 'L\'Artiste Café',
    siteDescription: 'Premium coffee and artisanal pastries in the heart of the city.',
    contactEmail: 'hello@lartistecafe.com',
    contactPhone: '+1 (555) 123-4567',
    address: '123 Coffee Lane, Espresso City, EC 54321',
    instagram: 'https://instagram.com/lartistecafe',
    facebook: 'https://facebook.com/lartistecafe',
    twitter: 'https://twitter.com/lartistecafe',
    openingHours: 'Mon-Fri: 7am - 8pm, Sat-Sun: 8am - 9pm',
    maintenanceMode: false,
    orderNotifications: true
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const docRef = doc(db, 'settings', 'general');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setFormData({ ...formData, ...docSnap.data() });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'settings', 'general'), formData);
      alert('Settings updated successfully!');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <Loader2 className="animate-spin text-[#4A2C1D]" size={40} />
        <p className="text-[#6B4F3B] font-medium">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-serif font-bold text-[#2C1810] mb-2">Site Settings</h1>
          <p className="text-[#6B4F3B]">Global configuration for your café platform.</p>
        </div>
        <button
          onClick={handleSubmit}
          disabled={saving}
          className="flex items-center gap-2 px-10 py-4 bg-[#4A2C1D] text-white rounded-2xl font-bold hover:bg-[#2C1810] transition-all shadow-lg disabled:opacity-50"
        >
          {saving ? <Loader2 className="animate-spin" /> : <Save size={20} />}
          Save Changes
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* General Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-10 rounded-[48px] border border-[#E5E1D8] shadow-sm space-y-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-[#F5F1E9] rounded-2xl flex items-center justify-center text-[#4A2C1D]">
              <Globe size={24} />
            </div>
            <h2 className="text-2xl font-serif font-bold text-[#2C1810]">General Info</h2>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Site Name</label>
              <input
                type="text"
                value={formData.siteName}
                onChange={(e) => setFormData({ ...formData, siteName: e.target.value })}
                className="w-full px-6 py-4 bg-[#FDFCF8] border border-[#E5E1D8] rounded-2xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all"
              />
            </div>
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Site Description</label>
              <textarea
                rows={3}
                value={formData.siteDescription}
                onChange={(e) => setFormData({ ...formData, siteDescription: e.target.value })}
                className="w-full px-6 py-4 bg-[#FDFCF8] border border-[#E5E1D8] rounded-2xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all resize-none"
              />
            </div>
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Opening Hours</label>
              <div className="relative">
                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E5E1D8]" size={20} />
                <input
                  type="text"
                  value={formData.openingHours}
                  onChange={(e) => setFormData({ ...formData, openingHours: e.target.value })}
                  className="w-full pl-12 pr-6 py-4 bg-[#FDFCF8] border border-[#E5E1D8] rounded-2xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Contact Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white p-10 rounded-[48px] border border-[#E5E1D8] shadow-sm space-y-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-[#F5F1E9] rounded-2xl flex items-center justify-center text-[#4A2C1D]">
              <Mail size={24} />
            </div>
            <h2 className="text-2xl font-serif font-bold text-[#2C1810]">Contact Details</h2>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E5E1D8]" size={20} />
                <input
                  type="email"
                  value={formData.contactEmail}
                  onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                  className="w-full pl-12 pr-6 py-4 bg-[#FDFCF8] border border-[#E5E1D8] rounded-2xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all"
                />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Phone Number</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E5E1D8]" size={20} />
                <input
                  type="text"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  className="w-full pl-12 pr-6 py-4 bg-[#FDFCF8] border border-[#E5E1D8] rounded-2xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all"
                />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Physical Address</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-4 text-[#E5E1D8]" size={20} />
                <textarea
                  rows={2}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full pl-12 pr-6 py-4 bg-[#FDFCF8] border border-[#E5E1D8] rounded-2xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all resize-none"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Social Media */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white p-10 rounded-[48px] border border-[#E5E1D8] shadow-sm space-y-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-[#F5F1E9] rounded-2xl flex items-center justify-center text-[#4A2C1D]">
              <Instagram size={24} />
            </div>
            <h2 className="text-2xl font-serif font-bold text-[#2C1810]">Social Media</h2>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Instagram</label>
              <div className="relative">
                <Instagram className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E5E1D8]" size={20} />
                <input
                  type="url"
                  value={formData.instagram}
                  onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                  className="w-full pl-12 pr-6 py-4 bg-[#FDFCF8] border border-[#E5E1D8] rounded-2xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all"
                />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Facebook</label>
              <div className="relative">
                <Facebook className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E5E1D8]" size={20} />
                <input
                  type="url"
                  value={formData.facebook}
                  onChange={(e) => setFormData({ ...formData, facebook: e.target.value })}
                  className="w-full pl-12 pr-6 py-4 bg-[#FDFCF8] border border-[#E5E1D8] rounded-2xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all"
                />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-widest text-[#6B4F3B]">Twitter</label>
              <div className="relative">
                <Twitter className="absolute left-4 top-1/2 -translate-y-1/2 text-[#E5E1D8]" size={20} />
                <input
                  type="url"
                  value={formData.twitter}
                  onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                  className="w-full pl-12 pr-6 py-4 bg-[#FDFCF8] border border-[#E5E1D8] rounded-2xl text-[#2C1810] focus:outline-none focus:ring-2 focus:ring-[#4A2C1D]/20 transition-all"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* System Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-10 rounded-[48px] border border-[#E5E1D8] shadow-sm space-y-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-[#F5F1E9] rounded-2xl flex items-center justify-center text-[#4A2C1D]">
              <Shield size={24} />
            </div>
            <h2 className="text-2xl font-serif font-bold text-[#2C1810]">System Controls</h2>
          </div>

          <div className="space-y-8">
            <div className="flex items-center justify-between p-6 bg-[#FDFCF8] border border-[#E5E1D8] rounded-[32px]">
              <div>
                <div className="font-bold text-[#2C1810]">Maintenance Mode</div>
                <div className="text-xs text-[#6B4F3B]">Take the site offline for updates.</div>
              </div>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, maintenanceMode: !formData.maintenanceMode })}
                className={`w-14 h-8 rounded-full transition-all relative ${formData.maintenanceMode ? 'bg-red-500' : 'bg-[#E5E1D8]'}`}
              >
                <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${formData.maintenanceMode ? 'left-7' : 'left-1'}`} />
              </button>
            </div>

            <div className="flex items-center justify-between p-6 bg-[#FDFCF8] border border-[#E5E1D8] rounded-[32px]">
              <div>
                <div className="font-bold text-[#2C1810]">Order Notifications</div>
                <div className="text-xs text-[#6B4F3B]">Receive email alerts for new orders.</div>
              </div>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, orderNotifications: !formData.orderNotifications })}
                className={`w-14 h-8 rounded-full transition-all relative ${formData.orderNotifications ? 'bg-emerald-500' : 'bg-[#E5E1D8]'}`}
              >
                <div className={`absolute top-1 w-6 h-6 bg-white rounded-full transition-all ${formData.orderNotifications ? 'left-7' : 'left-1'}`} />
              </button>
            </div>
          </div>
        </motion.div>
      </form>
    </div>
  );
}
