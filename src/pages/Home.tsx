import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Coffee, ArrowRight, Star, Clock, MapPin, ChevronRight, Quote, User } from 'lucide-react';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '../firebase';

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const [testimonials, setTestimonials] = useState<any[]>([]);

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const q = query(collection(db, 'testimonials'), where('status', '==', 'active'), limit(3));
        const querySnapshot = await getDocs(q);
        setTestimonials(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error('Error fetching testimonials:', error);
      }
    };
    fetchTestimonials();

    if (!heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-title', {
        y: 100,
        opacity: 0,
        duration: 1.2,
        ease: 'power4.out',
        stagger: 0.2
      });

      gsap.from('.hero-image', {
        scale: 1.2,
        opacity: 0,
        duration: 2,
        ease: 'power2.out'
      });

      gsap.to('.parallax-bg', {
        yPercent: -20,
        ease: 'none',
        scrollTrigger: {
          trigger: '.parallax-section',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  const featuredProducts = [
    { id: 1, name: 'Artisan Latte', price: 5.50, image: 'https://images.unsplash.com/photo-1541167760496-162955ed8a9f?auto=format&fit=crop&q=80&w=800', category: 'Coffee' },
    { id: 2, name: 'Cold Brew', price: 4.75, image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=800', category: 'Cold Drinks' },
    { id: 3, name: 'Almond Croissant', price: 4.25, image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=800', category: 'Pastry' },
    { id: 4, name: 'Matcha Latte', price: 6.00, image: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&q=80&w=800', category: 'Tea' },
  ];

  return (
    <div ref={heroRef} className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden bg-[#2C1810]">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=2000"
            alt="Hero Background"
            className="hero-image w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#2C1810]/60 via-transparent to-[#2C1810]"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-white text-xs font-bold tracking-widest uppercase mb-8"
          >
            <Coffee size={14} /> The Ultimate Coffee Experience
          </motion.div>
          
          <h1 className="hero-title text-5xl md:text-8xl font-serif font-bold text-white leading-tight mb-8">
            Crafting <span className="italic text-[#D4A373]">Art</span> <br />
            in Every Cup
          </h1>
          
          <p className="hero-title text-lg md:text-xl text-[#E5E1D8] max-w-2xl mx-auto mb-12 leading-relaxed">
            Welcome to L'Artiste, where artisanal coffee meets modern design. Experience the perfect blend of tradition and innovation.
          </p>
          
          <div className="hero-title flex flex-col md:flex-row items-center justify-center gap-6">
            <Link
              to="/menu"
              className="group px-10 py-4 bg-[#D4A373] text-[#2C1810] rounded-full font-bold flex items-center gap-2 hover:bg-white transition-all shadow-xl hover:shadow-2xl"
            >
              Explore Menu <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/order-tracking"
              className="px-10 py-4 bg-white/10 backdrop-blur-md text-white border border-white/20 rounded-full font-bold hover:bg-white/20 transition-all"
            >
              Track Your Order
            </Link>
          </div>
        </div>

        <motion.div
          style={{ y: y1 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/40 flex flex-col items-center gap-2"
        >
          <span className="text-[10px] uppercase tracking-widest font-bold">Scroll to explore</span>
          <div className="w-px h-12 bg-gradient-to-b from-white/40 to-transparent"></div>
        </motion.div>
      </section>

      {/* Featured Products */}
      <section className="py-32 bg-[#FDFCF8]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-20">
            <div className="max-w-xl">
              <span className="text-[#D4A373] font-bold tracking-widest uppercase text-xs mb-4 block">Our Favorites</span>
              <h2 className="text-4xl md:text-5xl font-serif font-bold text-[#2C1810] leading-tight">
                Discover Our <br /> Signature Selections
              </h2>
            </div>
            <Link to="/menu" className="flex items-center gap-2 text-[#4A2C1D] font-bold hover:gap-4 transition-all">
              View Full Menu <ChevronRight size={20} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="group bg-white rounded-3xl overflow-hidden border border-[#E5E1D8] hover:shadow-2xl transition-all duration-500"
              >
                <div className="relative h-72 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-bold uppercase tracking-wider text-[#2C1810]">
                    {product.category}
                  </div>
                </div>
                <div className="p-8">
                  <h3 className="text-xl font-serif font-bold text-[#2C1810] mb-2">{product.name}</h3>
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-[#4A2C1D]">${product.price.toFixed(2)}</span>
                    <button className="w-10 h-10 bg-[#F5F1E9] rounded-full flex items-center justify-center text-[#2C1810] hover:bg-[#4A2C1D] hover:text-white transition-all">
                      <ArrowRight size={18} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Parallax Section */}
      <section className="parallax-section relative h-[60vh] overflow-hidden flex items-center justify-center">
        <div className="parallax-bg absolute inset-0 z-0 scale-110">
          <img
            src="https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&q=80&w=2000"
            alt="Parallax"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#2C1810]/60"></div>
        </div>
        <div className="relative z-10 text-center px-6">
          <h2 className="text-4xl md:text-6xl font-serif font-bold text-white mb-8">
            The Art of Perfect Brewing
          </h2>
          <p className="text-[#E5E1D8] max-w-xl mx-auto mb-12">
            Every bean is selected with care, every roast is monitored with precision, and every cup is poured with love.
          </p>
          <button className="px-10 py-4 bg-white text-[#2C1810] rounded-full font-bold hover:bg-[#D4A373] transition-all">
            Learn Our Story
          </button>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-32 bg-[#FDFCF8]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <span className="text-[#D4A373] font-bold tracking-widest uppercase text-xs mb-4 block">Testimonials</span>
            <h2 className="text-4xl md:text-5xl font-serif font-bold text-[#2C1810]">What Our Guests Say</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.length > 0 ? (
              testimonials.map((testimonial, idx) => (
                <motion.div
                  key={testimonial.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="p-10 bg-white rounded-[48px] border border-[#E5E1D8] hover:border-[#D4A373] hover:shadow-2xl transition-all group relative overflow-hidden"
                >
                  <Quote className="absolute -top-4 -left-4 w-24 h-24 text-[#F5F1E9] -rotate-12 group-hover:text-[#D4A373]/10 transition-colors" />
                  <div className="relative z-10">
                    <div className="flex gap-1 text-[#D4A373] mb-8">
                      {[...Array(5)].map((_, s) => (
                        <Star key={s} size={16} fill={s < testimonial.rating ? 'currentColor' : 'none'} />
                      ))}
                    </div>
                    <p className="text-[#6B4F3B] italic mb-10 leading-relaxed text-lg">
                      "{testimonial.content}"
                    </p>
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-[#F5F1E9] rounded-2xl overflow-hidden flex items-center justify-center text-[#4A2C1D]">
                        {testimonial.image ? (
                          <img src={testimonial.image} alt={testimonial.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <User size={24} />
                        )}
                      </div>
                      <div>
                        <h4 className="font-bold text-[#2C1810]">{testimonial.name}</h4>
                        <span className="text-xs font-bold uppercase tracking-widest text-[#D4A373]">{testimonial.role}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              // Fallback placeholders if no testimonials in DB
              [1, 2, 3].map((i) => (
                <div key={i} className="p-10 bg-white rounded-[48px] border border-[#E5E1D8] animate-pulse">
                  <div className="w-24 h-4 bg-[#F5F1E9] rounded mb-6"></div>
                  <div className="w-full h-24 bg-[#F5F1E9] rounded mb-8"></div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-[#F5F1E9] rounded-2xl"></div>
                    <div className="space-y-2">
                      <div className="w-24 h-4 bg-[#F5F1E9] rounded"></div>
                      <div className="w-16 h-3 bg-[#F5F1E9] rounded"></div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Visit Us */}
      <section className="py-32 bg-[#2C1810] text-white">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div>
            <span className="text-[#D4A373] font-bold tracking-widest uppercase text-xs mb-4 block">Visit Us</span>
            <h2 className="text-4xl md:text-6xl font-serif font-bold mb-12 leading-tight">
              Come and Experience <br /> the Magic in Person
            </h2>
            
            <div className="space-y-8">
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 bg-[#4A2C1D] rounded-2xl flex items-center justify-center shrink-0">
                  <MapPin size={24} className="text-[#D4A373]" />
                </div>
                <div>
                  <h4 className="text-xl font-bold mb-2">Location</h4>
                  <p className="text-[#E5E1D8]">123 Artisan Way, Coffee District, San Francisco, CA 94103</p>
                </div>
              </div>
              
              <div className="flex items-start gap-6">
                <div className="w-12 h-12 bg-[#4A2C1D] rounded-2xl flex items-center justify-center shrink-0">
                  <Clock size={24} className="text-[#D4A373]" />
                </div>
                <div>
                  <h4 className="text-xl font-bold mb-2">Opening Hours</h4>
                  <p className="text-[#E5E1D8]">Mon - Fri: 7:00 AM - 8:00 PM</p>
                  <p className="text-[#E5E1D8]">Sat - Sun: 8:00 AM - 9:00 PM</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="relative rounded-3xl overflow-hidden h-[500px] shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=1000"
              alt="Café Interior"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2C1810]/80 to-transparent"></div>
          </div>
        </div>
      </section>
    </div>
  );
}
