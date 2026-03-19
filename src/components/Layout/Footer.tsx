import React from 'react';
import { Link } from 'react-router-dom';
import { Coffee, Instagram, Twitter, Facebook, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#2C1810] text-[#FDFCF8] pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
        <div className="col-span-1 md:col-span-1">
          <Link to="/" className="flex items-center gap-2 mb-6 group">
            <div className="w-10 h-10 bg-[#FDFCF8] rounded-full flex items-center justify-center text-[#2C1810] group-hover:rotate-12 transition-transform">
              <Coffee size={24} />
            </div>
            <span className="text-2xl font-serif font-bold tracking-tight">L'Artiste</span>
          </Link>
          <p className="text-sm text-[#E5E1D8] leading-relaxed mb-8">
            Crafting artisanal coffee experiences since 2010. Every cup is a masterpiece, every visit an inspiration.
          </p>
          <div className="flex gap-4">
            <a href="#" className="p-2 bg-[#4A2C1D] rounded-full hover:bg-[#FDFCF8] hover:text-[#2C1810] transition-all">
              <Instagram size={18} />
            </a>
            <a href="#" className="p-2 bg-[#4A2C1D] rounded-full hover:bg-[#FDFCF8] hover:text-[#2C1810] transition-all">
              <Twitter size={18} />
            </a>
            <a href="#" className="p-2 bg-[#4A2C1D] rounded-full hover:bg-[#FDFCF8] hover:text-[#2C1810] transition-all">
              <Facebook size={18} />
            </a>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-serif font-bold mb-6">Quick Links</h4>
          <ul className="flex flex-col gap-4 text-sm text-[#E5E1D8]">
            <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
            <li><Link to="/menu" className="hover:text-white transition-colors">Our Menu</Link></li>
            <li><Link to="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
            <li><Link to="/cart" className="hover:text-white transition-colors">Shopping Cart</Link></li>
            <li><Link to="/my-orders" className="hover:text-white transition-colors">Track Order</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-lg font-serif font-bold mb-6">Contact Us</h4>
          <ul className="flex flex-col gap-4 text-sm text-[#E5E1D8]">
            <li className="flex items-start gap-3">
              <MapPin size={18} className="shrink-0 text-[#4A2C1D]" />
              <span>123 Artisan Way, Coffee District<br />San Francisco, CA 94103</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone size={18} className="shrink-0 text-[#4A2C1D]" />
              <span>+1 (555) 123-4567</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail size={18} className="shrink-0 text-[#4A2C1D]" />
              <span>hello@lartiste.cafe</span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-lg font-serif font-bold mb-6">Newsletter</h4>
          <p className="text-sm text-[#E5E1D8] mb-6">Subscribe to get special offers and coffee tips.</p>
          <form className="flex flex-col gap-3">
            <input
              type="email"
              placeholder="Your email address"
              className="px-4 py-3 bg-[#4A2C1D] border border-[#6B4F3B] rounded-xl text-sm focus:outline-none focus:border-[#FDFCF8] transition-colors"
            />
            <button className="px-6 py-3 bg-[#FDFCF8] text-[#2C1810] rounded-xl text-sm font-bold hover:bg-[#E5E1D8] transition-all">
              Subscribe
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-10 border-t border-[#4A2C1D] flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-[#6B4F3B]">
        <p>© 2026 L'Artiste Café. All rights reserved.</p>
        <div className="flex gap-6">
          <a href="#" className="hover:text-[#E5E1D8]">Privacy Policy</a>
          <a href="#" className="hover:text-[#E5E1D8]">Terms of Service</a>
          <a href="#" className="hover:text-[#E5E1D8]">Cookie Policy</a>
        </div>
      </div>
    </footer>
  );
}
