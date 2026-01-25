
import React, { useState, useEffect, useCallback } from 'react';
import { BRAND, getGalleryImages, getProducts } from './constants';
import { Category, Product, CartItem, User as UserType } from './types';
import ProductCard from './components/ProductCard';
import AISkincareAdvisor from './components/AISkincareAdvisor';
import CartDrawer from './components/CartDrawer';
import Dashboard from './components/Dashboard';
import AdminPortal from './components/AdminPortal';
import AuthModal from './components/AuthModal';
import { 
  ShoppingBag, 
  Sparkles, 
  MapPin, 
  Mail, 
  Phone, 
  ArrowRight,
  ShieldCheck,
  Star,
  Menu,
  X,
  Instagram,
  Heart,
  LayoutDashboard,
  UserCheck,
  ChevronRight,
  Settings,
  ArrowUp,
  User as UserIcon,
  LogOut
} from 'lucide-react';

const App: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [user, setUser] = useState<UserType | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const loadData = useCallback(() => {
    setGalleryImages(getGalleryImages());
    setProducts(getProducts());
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
      setShowScrollTop(window.scrollY > 500);
    };
    window.addEventListener('scroll', handleScroll);
    
    loadData();
    
    const savedUser = localStorage.getItem('lr_user');
    if (savedUser) setUser(JSON.parse(savedUser));
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loadData]);

  // Sync data when admin portal closes
  useEffect(() => {
    if (!isAdminOpen) {
      loadData();
    }
  }, [isAdminOpen, loadData]);

  const addToCart = useCallback((product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  }, []);

  const updateQuantity = useCallback((id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  }, []);

  const handleAuthSuccess = (userData: UserType) => {
    setUser(userData);
    localStorage.setItem('lr_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('lr_user');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const filteredProducts = activeCategory === 'All' 
    ? products 
    : products.filter(p => p.category === activeCategory);

  return (
    <div className="min-h-screen text-[#1A1A1A] bg-[#FDF5E6]">
      {/* Navigation */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-700 ${isScrolled ? 'glass py-3 md:py-4 shadow-xl' : 'bg-transparent py-6 md:py-8'}`}>
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex justify-between items-center">
          <div className="flex flex-col cursor-pointer group" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            <span className="text-xl md:text-2xl font-bold tracking-[0.2em] md:tracking-[0.25em] uppercase Cormorant Garamond text-[#5C0A1B] group-hover:tracking-[0.3em] transition-all duration-500">{BRAND.name}</span>
            <span className="text-[7px] md:text-[9px] tracking-[0.3em] md:tracking-[0.45em] uppercase opacity-60 font-bold">Bespoke Artisan Botanicals</span>
          </div>
          
          <div className="hidden lg:flex space-x-8 xl:space-x-12 items-center text-[10px] font-bold tracking-[0.2em] xl:tracking-[0.25em] uppercase">
            <a href="#home" className="hover:text-[#5C0A1B] transition-all hover:scale-105">Home</a>
            <a href="#boutique" className="hover:text-[#5C0A1B] transition-all hover:scale-105">Boutique</a>
            <a href="#gallery" className="hover:text-[#5C0A1B] transition-all hover:scale-105">Gallery</a>
            <a href="#heritage" className="hover:text-[#5C0A1B] transition-all hover:scale-105">Legacy</a>
            <a href="#concierge" className="hover:text-[#D4AF37] transition-all font-black">AI Advisor</a>
            
            <div className="flex items-center space-x-4 xl:space-x-5 border-l border-[#5C0A1B]/10 pl-6 xl:pl-8">
              {user ? (
                <div className="flex items-center space-x-3 xl:space-x-5">
                   <button 
                    onClick={() => setIsDashboardOpen(true)}
                    className="flex items-center space-x-2 text-[#5C0A1B] hover:opacity-70 transition-all"
                  >
                    <LayoutDashboard size={14} />
                    <span>Portal</span>
                  </button>
                  <button onClick={handleLogout} className="text-rose-900/40 hover:text-rose-900 transition-colors">
                    <LogOut size={14} />
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => setIsAuthOpen(true)}
                  className="flex items-center space-x-2 text-[#5C0A1B] hover:scale-105 transition-all bg-white border border-[#5C0A1B]/10 px-4 xl:px-6 py-2 rounded-full shadow-sm"
                >
                  <UserIcon size={14} />
                  <span>Sign In</span>
                </button>
              )}
              
              <button 
                onClick={() => setIsAdminOpen(true)}
                className="flex items-center space-x-2 text-[#D4AF37] hover:opacity-70 transition-all bg-[#D4AF37]/5 px-3 xl:px-4 py-2 rounded-full border border-[#D4AF37]/20"
              >
                <Settings size={14} />
                <span>Admin</span>
              </button>
            </div>
            
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 bg-[#5C0A1B]/5 hover:bg-[#5C0A1B]/10 rounded-full transition-all"
            >
              <ShoppingBag size={18} className="text-[#5C0A1B]" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#D4AF37] text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-bounce shadow-lg">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex lg:hidden items-center space-x-3 md:space-x-5">
            <button onClick={() => setIsCartOpen(true)} className="relative p-2 bg-[#5C0A1B]/5 rounded-full">
              <ShoppingBag size={20} className="text-[#5C0A1B]" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-[#D4AF37] text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-black">
                  {cartCount}
                </span>
              )}
            </button>
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-1 text-[#5C0A1B]">
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden glass fixed top-0 left-0 w-full h-screen p-12 flex flex-col items-center justify-center space-y-8 text-center text-xl uppercase tracking-widest Cormorant Garamond animate-fade-in shadow-2xl z-[60]">
            <button onClick={() => setIsMenuOpen(false)} className="absolute top-8 right-8 p-2 text-[#5C0A1B]"><X size={32} /></button>
            <a href="#home" onClick={() => setIsMenuOpen(false)}>Home</a>
            <a href="#boutique" onClick={() => setIsMenuOpen(false)}>Digital Boutique</a>
            <a href="#gallery" onClick={() => setIsMenuOpen(false)}>The Gallery</a>
            <a href="#heritage" onClick={() => setIsMenuOpen(false)}>Rhoda's Vision</a>
            <a href="#concierge" onClick={() => setIsMenuOpen(false)}>AI Advisor</a>
            <div className="pt-8 space-y-4 flex flex-col items-center w-full max-w-xs">
              {user ? (
                 <button onClick={() => { setIsDashboardOpen(true); setIsMenuOpen(false); }} className="text-[#5C0A1B] font-black tracking-widest text-xs border-2 border-[#5C0A1B] px-8 py-3 rounded-full w-full">Customer Portal</button>
              ) : (
                <button onClick={() => { setIsAuthOpen(true); setIsMenuOpen(false); }} className="text-[#5C0A1B] font-black tracking-widest text-xs border-2 border-[#5C0A1B] px-8 py-3 rounded-full w-full">Sign In / Join</button>
              )}
              <button onClick={() => { setIsAdminOpen(true); setIsMenuOpen(false); }} className="text-[#D4AF37] font-black tracking-widest text-xs border-2 border-[#D4AF37] px-8 py-3 rounded-full w-full">Admin Desk</button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative min-h-screen flex items-center overflow-hidden bg-[#FDF5E6] py-20 lg:py-0">
        <div className="absolute inset-0 bg-gradient-to-r from-[#FDF5E6] via-[#FDF5E6]/60 to-transparent z-10 lg:z-10" />
        
        {/* Mobile Background Image - shows when hidden lg:block image is hidden */}
        <div className="absolute inset-0 lg:hidden opacity-10">
           <img src={BRAND.founderImage} className="w-full h-full object-cover" alt="Background" />
        </div>

        <div className="absolute right-0 top-0 w-1/2 h-full hidden lg:block">
          <div className="relative h-full w-full overflow-hidden">
             <img 
               src={BRAND.founderImage} 
               alt={BRAND.founder} 
               className="w-full h-full object-cover transition-all duration-[2500ms] scale-105 hover:scale-100"
             />
             <div className="absolute inset-0 bg-[#5C0A1B]/10 mix-blend-multiply" />
          </div>
          <div className="absolute bottom-20 left-10 bg-white/40 backdrop-blur-3xl p-8 xl:p-12 rounded-[2.5rem] xl:rounded-[3.5rem] border border-white/40 shadow-2xl animate-fade-up max-w-lg">
             <div className="flex items-center space-x-4 xl:space-x-5 mb-6 xl:mb-8">
                <div className="w-12 h-12 xl:w-16 xl:h-16 rounded-full bg-[#5C0A1B] flex items-center justify-center text-[#D4AF37] shadow-xl border-2 xl:border-4 border-white">
                   <UserCheck size={20} className="xl:hidden" />
                   <UserCheck size={28} className="hidden xl:block" />
                </div>
                <div>
                  <p className="text-[8px] xl:text-[10px] uppercase font-black tracking-[0.4em] xl:tracking-[0.5em] text-[#5C0A1B]/60">The Visionary</p>
                  <p className="serif text-2xl xl:text-3xl text-[#1A1A1A] font-bold">{BRAND.founder}</p>
                </div>
             </div>
             <p className="text-lg xl:text-xl italic text-[#5C0A1B] leading-relaxed serif font-medium">
               "We believe in the power of botanical purity. Every scent is a chapter of Nigerian heritage, refined for the modern soul."
             </p>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-20 w-full lg:w-3/5 xl:w-1/2">
          <div className="animate-fade-up space-y-6 md:space-y-10">
            <div className="inline-flex items-center space-x-2 md:space-x-3 bg-white px-4 md:px-8 py-2 md:py-2.5 rounded-full text-[8px] md:text-[10px] font-black tracking-[0.3em] md:tracking-[0.4em] uppercase shadow-lg border border-[#D4AF37]/20">
              <Sparkles size={12} className="text-[#D4AF37] animate-pulse" />
              <span className="shimmer-text">{BRAND.tagline}</span>
            </div>
            <h1 className="text-5xl sm:text-7xl md:text-8xl xl:text-[10rem] leading-[1] md:leading-[0.85] text-[#1A1A1A] Cormorant Garamond font-medium">
              Ancient <br />
              <span className="text-[#5C0A1B] italic">Radiance.</span>
            </h1>
            <p className="text-xl md:text-2xl xl:text-3xl text-[#5C0A1B]/80 max-w-xl font-light leading-relaxed Cormorant Garamond italic">
              Crafting Nigeria's finest artisan fragrances and high-performance botanicals. Personally formulated by Rhoda.
            </p>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6 xl:space-x-8 pt-6 md:pt-10">
              <a href="#boutique" className="bg-[#5C0A1B] text-white px-10 md:px-16 py-4 md:py-6 rounded-full flex items-center justify-center space-x-4 hover:bg-[#1A1A1A] transition-all shadow-lg hover:-translate-y-1 active:scale-95 group">
                <span className="uppercase tracking-[0.2em] md:tracking-[0.25em] text-[10px] md:text-xs font-black">Shop Boutique</span>
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </a>
              <button onClick={() => setIsCartOpen(true)} className="border-2 border-[#5C0A1B] text-[#5C0A1B] px-10 md:px-16 py-4 md:py-6 rounded-full flex items-center justify-center space-x-4 hover:bg-[#5C0A1B] hover:text-white transition-all font-black text-[10px] md:text-xs uppercase tracking-[0.2em] md:tracking-[0.25em]">
                <span>My Selection</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Boutique Section */}
      <section id="boutique" className="py-20 md:py-40 max-w-7xl mx-auto px-4 md:px-6">
        <div className="text-center mb-16 md:mb-32 space-y-4 md:space-y-8 animate-fade-up">
          <h2 className="text-5xl md:text-7xl lg:text-8xl Cormorant Garamond text-[#1A1A1A]">Curated Collections</h2>
          <div className="w-16 md:w-32 h-[1px] bg-[#D4AF37] mx-auto opacity-40"></div>
          <p className="text-[#5C0A1B] max-w-3xl mx-auto font-light Cormorant Garamond italic text-lg md:text-2xl">Discover formulations designed for the sophisticated skin and olfactory palate.</p>
          
          <div className="flex justify-center flex-wrap gap-3 md:gap-8 pt-10 md:pt-16">
            {['All', Category.PERFUME, Category.SKINCARE].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat as any)}
                className={`px-6 md:px-12 py-2.5 md:py-4 rounded-full text-[9px] md:text-[11px] font-black tracking-[0.2em] md:tracking-[0.35em] uppercase transition-all border-2 ${activeCategory === cat ? 'bg-[#5C0A1B] text-white border-[#5C0A1B] shadow-lg md:scale-110' : 'bg-white text-[#1A1A1A] border-[#1A1A1A]/5 hover:border-[#D4AF37] hover:shadow-md'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 md:gap-x-12 gap-y-16 md:gap-y-32">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
          ))}
          {filteredProducts.length === 0 && (
             <div className="col-span-full py-10 md:py-20 text-center opacity-20">
                <Sparkles size={40} className="mx-auto mb-4 md:mb-6" />
                <p className="text-xl md:text-3xl serif italic">The boutique is currently replenishing its artisan supplies.</p>
             </div>
          )}
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="py-20 md:py-40 bg-[#5C0A1B]/5 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
           <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 md:mb-24 gap-6 md:gap-10">
              <div className="space-y-4 md:space-y-6">
                 <span className="text-[#D4AF37] font-black uppercase tracking-[0.3em] md:tracking-[0.5em] text-[9px] md:text-[11px] underline underline-offset-[12px] decoration-1">L'esthétique de La Rose</span>
                 <h2 className="text-5xl md:text-7xl lg:text-8xl Cormorant Garamond text-[#1A1A1A]">The Glow Gallery</h2>
              </div>
           </div>

           <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-10">
              {galleryImages.map((img, idx) => (
                <div key={idx} className={`relative group overflow-hidden rounded-[1.5rem] md:rounded-[2.5rem] border-2 md:border-4 border-white shadow-xl md:shadow-2xl transition-all duration-700 hover:shadow-rose-900/10 ${idx % 2 === 0 ? 'h-[300px] md:h-[550px]' : 'h-[250px] md:h-[450px]'}`}>
                   <img src={img} className="w-full h-full object-cover transition-all duration-[2000ms] group-hover:scale-115" alt={`Glow Gallery ${idx}`} />
                   <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* Heritage Section */}
      <section id="heritage" className="py-20 md:py-40 bg-[#FDF5E6]">
        <div className="max-w-7xl mx-auto px-4 md:px-6 grid lg:grid-cols-2 gap-16 md:gap-32 items-center">
          <div className="relative group">
            <div className="absolute -inset-4 md:-inset-8 bg-[#D4AF37]/10 rounded-[2rem] md:rounded-[4rem] transition-all duration-1000 group-hover:-inset-6 md:group-hover:-inset-10" />
            <img 
              src={BRAND.founderImage} 
              alt="Rhoda Isimakhomen" 
              className="relative rounded-[2rem] md:rounded-[3.5rem] shadow-xl w-full h-[400px] md:h-[600px] lg:h-[850px] object-cover border-[6px] md:border-[12px] border-white group-hover:border-[#D4AF37]/10 transition-all duration-700"
            />
          </div>
          <div className="space-y-8 md:space-y-16">
            <div className="space-y-4 md:space-y-6">
              <span className="text-[#D4AF37] font-black uppercase tracking-[0.3em] md:tracking-[0.5em] text-[9px] md:text-[11px]">Notre Héritage</span>
              <h2 className="text-5xl md:text-7xl lg:text-9xl leading-none Cormorant Garamond text-[#1A1A1A]">Built on <br /> <span className="italic text-[#5C0A1B]">Integrity.</span></h2>
            </div>
            <p className="text-[#5C0A1B] leading-relaxed text-xl md:text-2xl lg:text-3xl font-light Cormorant Garamond italic">
              "La Rose Store is more than a boutique; it is my labor of love. We bottle the aromatic soul of Nigeria. Every formulation is approved by me personally for purity and performance."
            </p>
            <div className="grid grid-cols-2 gap-8 md:gap-16 pt-4 md:pt-8">
               <div className="space-y-2 md:space-y-4 border-l-2 md:border-l-4 border-[#D4AF37] pl-6 md:pl-10">
                  <p className="text-4xl md:text-6xl Cormorant Garamond font-bold text-[#5C0A1B]">{products.length}+</p>
                  <p className="text-[9px] md:text-[11px] uppercase tracking-[0.3em] md:tracking-[0.4em] font-black opacity-40">Artisan Items</p>
               </div>
               <div className="space-y-2 md:space-y-4 border-l-2 md:border-l-4 border-[#D4AF37] pl-6 md:pl-10">
                  <p className="text-4xl md:text-6xl Cormorant Garamond font-bold text-[#5C0A1B]">100%</p>
                  <p className="text-[9px] md:text-[11px] uppercase tracking-[0.3em] md:tracking-[0.4em] font-black opacity-40">Rhoda Tested</p>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Advisory */}
      <section id="concierge" className="py-20 md:py-40 bg-[#1A1A1A] text-white overflow-hidden scroll-mt-0">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <AISkincareAdvisor />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white pt-20 md:pt-40 pb-10 md:pb-20 border-t border-[#5C0A1B]/5">
        <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 md:gap-24 mb-16 md:mb-32">
          <div className="space-y-6 md:space-y-10">
            <div className="flex flex-col">
              <span className="text-3xl md:text-4xl font-bold tracking-[0.15em] md:tracking-[0.2em] uppercase Cormorant Garamond text-[#5C0A1B]">{BRAND.name}</span>
              <span className="text-[8px] md:text-[10px] tracking-[0.3em] md:tracking-[0.5em] uppercase opacity-40 font-black mt-1 md:mt-2">Bespoke Artisan Botanicals</span>
            </div>
            <p className="text-[#5C0A1B]/60 text-lg md:text-xl leading-relaxed Cormorant Garamond italic">
              Premium Nigerian luxury in skincare and perfumery. Hand-crafted with passion by Rhoda Isimakhomen.
            </p>
            <div className="flex space-x-6 text-[#5C0A1B]">
               <Instagram size={20} className="cursor-pointer hover:scale-110 transition-transform" />
               <Heart size={20} className="cursor-pointer hover:scale-110 transition-transform" />
            </div>
          </div>
          
          <div className="space-y-6 md:space-y-10">
            <h4 className="uppercase tracking-[0.3em] md:tracking-[0.5em] text-[9px] md:text-[11px] font-black text-[#D4AF37]">The Boutique</h4>
            <ul className="space-y-3 md:space-y-5 text-[10px] md:text-[12px] font-bold tracking-[0.2em] md:tracking-[0.25em] uppercase text-[#1A1A1A]/70">
              <li><button onClick={() => setIsDashboardOpen(true)} className="hover:text-[#5C0A1B] transition-colors">Customer Portal</button></li>
              <li><button onClick={() => setIsAdminOpen(true)} className="hover:text-[#D4AF37] transition-colors">Admin Desk</button></li>
              <li><a href="#boutique" className="hover:text-[#5C0A1B]">Digital Catalog</a></li>
              <li><a href="#gallery" className="hover:text-[#5C0A1B]">Visual Story</a></li>
            </ul>
          </div>

          <div className="space-y-6 md:space-y-10">
            <h4 className="uppercase tracking-[0.3em] md:tracking-[0.5em] text-[9px] md:text-[11px] font-black text-[#D4AF37]">Connect</h4>
            <ul className="space-y-6 md:space-y-8 text-base md:text-sm text-[#1A1A1A]/80 leading-loose">
              <li className="flex items-start space-x-4">
                <MapPin size={20} className="text-[#5C0A1B] shrink-0 mt-1" />
                <span className="font-bold Cormorant Garamond text-lg md:text-xl">{BRAND.location}</span>
              </li>
              <li className="flex items-center space-x-4">
                <Phone size={20} className="text-[#5C0A1B] shrink-0" />
                <span className="font-black Cormorant Garamond text-lg md:text-xl tracking-wide">{BRAND.displayPhone}</span>
              </li>
              <li className="flex items-center space-x-4">
                <Mail size={20} className="text-[#5C0A1B] shrink-0" />
                <span className="font-bold Cormorant Garamond text-lg md:text-xl underline underline-offset-4">{BRAND.email}</span>
              </li>
            </ul>
          </div>

          <div className="space-y-6 md:space-y-10">
            <h4 className="uppercase tracking-[0.3em] md:tracking-[0.5em] text-[9px] md:text-[11px] font-black text-[#D4AF37]">Payment Channels</h4>
            <div className="bg-[#FDF5E6] p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] space-y-6 md:space-y-8 border border-[#5C0A1B]/10 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[8px] md:text-[10px] uppercase tracking-[0.2em] md:tracking-[0.3em] font-black text-slate-500">Verified Secure SSL</span>
              </div>
              <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Flutterwave_Logo.png/640px-Flutterwave_Logo.png" className="h-4 md:h-6 object-contain grayscale hover:grayscale-0 transition-all cursor-help" alt="Flutterwave" />
              <div className="pt-4 md:pt-6 border-t border-slate-200">
                <p className="text-[8px] md:text-[10px] uppercase font-black text-slate-400 tracking-[0.2em] md:tracking-[0.3em] mb-1 md:mb-2">Primary Transfer</p>
                <p className="text-lg md:text-xl font-black text-[#1A1A1A] Cormorant Garamond">Opay: {BRAND.payment.accountNumber}</p>
                <p className="text-[9px] text-slate-400 mt-1">{BRAND.payment.accountName}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 md:px-6 pt-10 md:pt-16 border-t border-[#5C0A1B]/10 flex flex-col md:flex-row justify-between items-center text-[8px] md:text-[10px] uppercase tracking-[0.3em] md:tracking-[0.5em] opacity-40 font-black gap-4">
          <span>&copy; {new Date().getFullYear()} {BRAND.name}</span>
          <span className="italic Cormorant Garamond text-xl md:text-2xl lowercase tracking-normal font-bold">handcrafted by rhoda isimakhomen</span>
        </div>
      </footer>

      {/* Global Scroll Top */}
      {showScrollTop && (
        <button 
          onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
          className="fixed bottom-6 right-6 md:bottom-10 md:right-10 bg-[#5C0A1B] text-white p-4 md:p-5 rounded-full shadow-2xl z-[100] hover:bg-[#D4AF37] transition-all hover:-translate-y-1 active:scale-90"
        >
          <ArrowUp size={20} className="md:hidden" />
          <ArrowUp size={24} className="hidden md:block" />
        </button>
      )}

      {/* Overlays */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} items={cart} onUpdateQuantity={updateQuantity} onRemove={removeFromCart} />
      <Dashboard isOpen={isDashboardOpen} onClose={() => setIsDashboardOpen(false)} />
      <AdminPortal isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} />
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} onAuthSuccess={handleAuthSuccess} />
    </div>
  );
};

export default App;
