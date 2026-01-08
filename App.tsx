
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
      <nav className={`fixed top-0 w-full z-50 transition-all duration-700 ${isScrolled ? 'glass py-4 shadow-xl' : 'bg-transparent py-8'}`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <div className="flex flex-col cursor-pointer group" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            <span className="text-2xl font-bold tracking-[0.25em] uppercase Cormorant Garamond text-[#5C0A1B] group-hover:tracking-[0.3em] transition-all duration-500">{BRAND.name}</span>
            <span className="text-[9px] tracking-[0.45em] uppercase opacity-60 font-bold">Bespoke Artisan Botanicals</span>
          </div>
          
          <div className="hidden md:flex space-x-12 items-center text-[10px] font-bold tracking-[0.25em] uppercase">
            <a href="#home" className="hover:text-[#5C0A1B] transition-all hover:scale-105">Home</a>
            <a href="#boutique" className="hover:text-[#5C0A1B] transition-all hover:scale-105">Boutique</a>
            <a href="#gallery" className="hover:text-[#5C0A1B] transition-all hover:scale-105">Gallery</a>
            <a href="#heritage" className="hover:text-[#5C0A1B] transition-all hover:scale-105">Legacy</a>
            <a href="#concierge" className="hover:text-[#D4AF37] transition-all font-black">AI Advisor</a>
            
            <div className="flex items-center space-x-5 border-l border-[#5C0A1B]/10 pl-8">
              {user ? (
                <div className="flex items-center space-x-5">
                   <button 
                    onClick={() => setIsDashboardOpen(true)}
                    className="flex items-center space-x-2 text-[#5C0A1B] hover:opacity-70 transition-all"
                  >
                    <LayoutDashboard size={15} />
                    <span>Portal</span>
                  </button>
                  <button onClick={handleLogout} className="text-rose-900/40 hover:text-rose-900 transition-colors">
                    <LogOut size={15} />
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => setIsAuthOpen(true)}
                  className="flex items-center space-x-2 text-[#5C0A1B] hover:scale-105 transition-all bg-white border border-[#5C0A1B]/10 px-6 py-2 rounded-full shadow-sm"
                >
                  <UserIcon size={14} />
                  <span>Sign In</span>
                </button>
              )}
              
              <button 
                onClick={() => setIsAdminOpen(true)}
                className="flex items-center space-x-2 text-[#D4AF37] hover:opacity-70 transition-all bg-[#D4AF37]/5 px-4 py-2 rounded-full border border-[#D4AF37]/20"
              >
                <Settings size={15} />
                <span>Admin</span>
              </button>
            </div>
            
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 bg-[#5C0A1B]/5 hover:bg-[#5C0A1B]/10 rounded-full transition-all"
            >
              <ShoppingBag size={20} className="text-[#5C0A1B]" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#D4AF37] text-white text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center animate-bounce shadow-lg">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          <div className="flex md:hidden items-center space-x-5">
            <button onClick={() => setIsCartOpen(true)} className="relative p-2.5 bg-[#5C0A1B]/5 rounded-full">
              <ShoppingBag size={22} className="text-[#5C0A1B]" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-[#D4AF37] text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-black">
                  {cartCount}
                </span>
              )}
            </button>
            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-[#5C0A1B]">
              {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden glass fixed top-[88px] left-0 w-full h-[calc(100vh-88px)] p-12 flex flex-col space-y-10 text-center text-2xl uppercase tracking-widest Cormorant Garamond animate-fade-in shadow-2xl z-[60]">
            <a href="#home" onClick={() => setIsMenuOpen(false)}>Home</a>
            <a href="#boutique" onClick={() => setIsMenuOpen(false)}>Digital Boutique</a>
            <a href="#gallery" onClick={() => setIsMenuOpen(false)}>The Gallery</a>
            <a href="#heritage" onClick={() => setIsMenuOpen(false)}>Rhoda's Vision</a>
            <a href="#concierge" onClick={() => setIsMenuOpen(false)}>AI Advisor</a>
            <div className="pt-10 space-y-6 flex flex-col items-center">
              {user ? (
                 <button onClick={() => { setIsDashboardOpen(true); setIsMenuOpen(false); }} className="text-[#5C0A1B] font-black tracking-widest text-sm border-2 border-[#5C0A1B] px-8 py-3 rounded-full w-full max-w-xs">Customer Portal</button>
              ) : (
                <button onClick={() => { setIsAuthOpen(true); setIsMenuOpen(false); }} className="text-[#5C0A1B] font-black tracking-widest text-sm border-2 border-[#5C0A1B] px-8 py-3 rounded-full w-full max-w-xs">Sign In / Join</button>
              )}
              <button onClick={() => { setIsAdminOpen(true); setIsMenuOpen(false); }} className="text-[#D4AF37] font-black tracking-widest text-sm border-2 border-[#D4AF37] px-8 py-3 rounded-full w-full max-w-xs">Admin Desk</button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative h-screen flex items-center overflow-hidden bg-[#FDF5E6]">
        <div className="absolute inset-0 bg-gradient-to-r from-[#FDF5E6] via-[#FDF5E6]/40 to-transparent z-10" />
        <div className="absolute right-0 top-0 w-1/2 h-full hidden lg:block">
          <div className="relative h-full w-full overflow-hidden">
             <img 
               src={BRAND.founderImage} 
               alt={BRAND.founder} 
               className="w-full h-full object-cover transition-all duration-[2500ms] scale-105 hover:scale-100"
             />
             <div className="absolute inset-0 bg-[#5C0A1B]/10 mix-blend-multiply" />
          </div>
          <div className="absolute bottom-20 left-10 bg-white/40 backdrop-blur-3xl p-12 rounded-[3.5rem] border border-white/40 shadow-2xl animate-fade-up max-w-lg">
             <div className="flex items-center space-x-5 mb-8">
                <div className="w-16 h-16 rounded-full bg-[#5C0A1B] flex items-center justify-center text-[#D4AF37] shadow-xl border-4 border-white">
                   <UserCheck size={28} />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-black tracking-[0.5em] text-[#5C0A1B]/60">The Visionary</p>
                  <p className="serif text-3xl text-[#1A1A1A] font-bold">{BRAND.founder}</p>
                </div>
             </div>
             <p className="text-xl italic text-[#5C0A1B] leading-relaxed serif font-medium">
               "We believe in the power of botanical purity. Every scent is a chapter of Nigerian heritage, refined for the modern soul."
             </p>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-6 relative z-20 w-full lg:w-1/2">
          <div className="animate-fade-up space-y-10">
            <div className="inline-flex items-center space-x-3 bg-white px-8 py-2.5 rounded-full text-[10px] font-black tracking-[0.4em] uppercase shadow-lg border border-[#D4AF37]/20">
              <Sparkles size={14} className="text-[#D4AF37] animate-pulse" />
              <span className="shimmer-text">{BRAND.tagline}</span>
            </div>
            <h1 className="text-8xl md:text-[10rem] leading-[0.85] text-[#1A1A1A] Cormorant Garamond font-medium">
              Ancient <br />
              <span className="text-[#5C0A1B] italic">Radiance.</span>
            </h1>
            <p className="text-2xl md:text-3xl text-[#5C0A1B]/80 max-w-xl font-light leading-relaxed Cormorant Garamond italic">
              Crafting Nigeria's finest artisan fragrances and high-performance botanicals. Personally formulated by Rhoda.
            </p>
            <div className="flex flex-col sm:flex-row space-y-6 sm:space-y-0 sm:space-x-8 pt-10">
              <a href="#boutique" className="bg-[#5C0A1B] text-white px-16 py-6 rounded-full flex items-center justify-center space-x-4 hover:bg-[#1A1A1A] transition-all shadow-[0_25px_50px_-12px_rgba(92,10,27,0.4)] hover:-translate-y-2 active:scale-95 group">
                <span className="uppercase tracking-[0.25em] text-xs font-black">Shop Boutique</span>
                <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform" />
              </a>
              <button onClick={() => setIsCartOpen(true)} className="border-2 border-[#5C0A1B] text-[#5C0A1B] px-16 py-6 rounded-full flex items-center justify-center space-x-4 hover:bg-[#5C0A1B] hover:text-white transition-all font-black text-xs uppercase tracking-[0.25em]">
                <span>My Selection</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Boutique Section */}
      <section id="boutique" className="py-40 max-w-7xl mx-auto px-6">
        <div className="text-center mb-32 space-y-8 animate-fade-up">
          <h2 className="text-7xl md:text-8xl Cormorant Garamond text-[#1A1A1A]">Curated Collections</h2>
          <div className="w-32 h-[1px] bg-[#D4AF37] mx-auto opacity-40"></div>
          <p className="text-[#5C0A1B] max-w-3xl mx-auto font-light Cormorant Garamond italic text-2xl">Discover formulations designed for the sophisticated skin and olfactory palate.</p>
          
          <div className="flex justify-center flex-wrap gap-8 pt-16">
            {['All', Category.PERFUME, Category.SKINCARE].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat as any)}
                className={`px-12 py-4 rounded-full text-[11px] font-black tracking-[0.35em] uppercase transition-all border-2 ${activeCategory === cat ? 'bg-[#5C0A1B] text-white border-[#5C0A1B] shadow-2xl scale-110' : 'bg-white text-[#1A1A1A] border-[#1A1A1A]/5 hover:border-[#D4AF37] hover:shadow-lg'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-12 gap-y-32">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onAddToCart={addToCart} />
          ))}
          {filteredProducts.length === 0 && (
             <div className="col-span-full py-20 text-center opacity-20">
                <Sparkles size={48} className="mx-auto mb-6" />
                <p className="text-3xl serif italic">The boutique is currently replenishing its artisan supplies.</p>
             </div>
          )}
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="py-40 bg-[#5C0A1B]/5 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
           <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-10">
              <div className="space-y-6">
                 <span className="text-[#D4AF37] font-black uppercase tracking-[0.5em] text-[11px] underline underline-offset-[12px] decoration-1">L'esthétique de La Rose</span>
                 <h2 className="text-7xl md:text-8xl Cormorant Garamond text-[#1A1A1A]">The Glow Gallery</h2>
              </div>
           </div>

           <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
              {galleryImages.map((img, idx) => (
                <div key={idx} className={`relative group overflow-hidden rounded-[2.5rem] border-4 border-white shadow-2xl transition-all duration-700 hover:shadow-rose-900/10 ${idx === 0 || idx === 7 ? 'h-[550px]' : 'h-[450px]'}`}>
                   <img src={img} className="w-full h-full object-cover transition-all duration-[2000ms] group-hover:scale-115" alt={`Glow Gallery ${idx}`} />
                   <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                </div>
              ))}
           </div>
        </div>
      </section>

      {/* Heritage Section */}
      <section id="heritage" className="py-40 bg-[#FDF5E6]">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-32 items-center">
          <div className="relative group">
            <div className="absolute -inset-8 bg-[#D4AF37]/10 rounded-[4rem] transition-all duration-1000 group-hover:-inset-10" />
            <img 
              src={BRAND.founderImage} 
              alt="Rhoda Isimakhomen" 
              className="relative rounded-[3.5rem] shadow-[0_60px_100px_-25px_rgba(92,10,27,0.3)] w-full h-[850px] object-cover border-[12px] border-white group-hover:border-[#D4AF37]/10 transition-all duration-700"
            />
          </div>
          <div className="space-y-16">
            <div className="space-y-6">
              <span className="text-[#D4AF37] font-black uppercase tracking-[0.5em] text-[11px]">Notre Héritage</span>
              <h2 className="text-7xl md:text-9xl leading-none Cormorant Garamond text-[#1A1A1A]">Built on <br /> <span className="italic text-[#5C0A1B]">Integrity.</span></h2>
            </div>
            <p className="text-[#5C0A1B] leading-relaxed text-3xl font-light Cormorant Garamond italic">
              "La Rose Store is more than a boutique; it is my labor of love. We bottle the aromatic soul of Nigeria. Every formulation is approved by me personally for purity and performance."
            </p>
            <div className="grid grid-cols-2 gap-16 pt-8">
               <div className="space-y-4 border-l-4 border-[#D4AF37] pl-10">
                  <p className="text-6xl Cormorant Garamond font-bold text-[#5C0A1B]">{products.length}+</p>
                  <p className="text-[11px] uppercase tracking-[0.4em] font-black opacity-40">Artisan Items</p>
               </div>
               <div className="space-y-4 border-l-4 border-[#D4AF37] pl-10">
                  <p className="text-6xl Cormorant Garamond font-bold text-[#5C0A1B]">100%</p>
                  <p className="text-[11px] uppercase tracking-[0.4em] font-black opacity-40">Rhoda Tested</p>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Advisory */}
      <section id="concierge" className="py-40 bg-[#1A1A1A] text-white overflow-hidden scroll-mt-0">
        <div className="max-w-7xl mx-auto px-6">
          <AISkincareAdvisor />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white pt-40 pb-20 border-t border-[#5C0A1B]/5">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-24 mb-32">
          <div className="space-y-10">
            <div className="flex flex-col">
              <span className="text-4xl font-bold tracking-[0.2em] uppercase Cormorant Garamond text-[#5C0A1B]">{BRAND.name}</span>
              <span className="text-[10px] tracking-[0.5em] uppercase opacity-40 font-black mt-2">Bespoke Artisan Botanicals</span>
            </div>
            <p className="text-[#5C0A1B]/60 text-xl leading-relaxed Cormorant Garamond italic">
              Premium Nigerian luxury in skincare and perfumery. Hand-crafted with passion by Rhoda Isimakhomen.
            </p>
            <div className="flex space-x-6 text-[#5C0A1B]">
               <Instagram size={22} className="cursor-pointer hover:scale-110 transition-transform" />
               <Heart size={22} className="cursor-pointer hover:scale-110 transition-transform" />
            </div>
          </div>
          
          <div className="space-y-10">
            <h4 className="uppercase tracking-[0.5em] text-[11px] font-black text-[#D4AF37]">The Boutique</h4>
            <ul className="space-y-5 text-[12px] font-bold tracking-[0.25em] uppercase text-[#1A1A1A]/70">
              <li><button onClick={() => setIsDashboardOpen(true)} className="hover:text-[#5C0A1B] transition-colors">Customer Portal</button></li>
              <li><button onClick={() => setIsAdminOpen(true)} className="hover:text-[#D4AF37] transition-colors">Admin Desk</button></li>
              <li><a href="#boutique" className="hover:text-[#5C0A1B]">Digital Catalog</a></li>
              <li><a href="#gallery" className="hover:text-[#5C0A1B]">Visual Story</a></li>
            </ul>
          </div>

          <div className="space-y-10">
            <h4 className="uppercase tracking-[0.5em] text-[11px] font-black text-[#D4AF37]">Connect</h4>
            <ul className="space-y-8 text-sm text-[#1A1A1A]/80 leading-loose">
              <li className="flex items-start space-x-5">
                <MapPin size={22} className="text-[#5C0A1B] shrink-0 mt-1" />
                <span className="font-bold Cormorant Garamond text-xl">{BRAND.location}</span>
              </li>
              <li className="flex items-center space-x-5">
                <Phone size={22} className="text-[#5C0A1B] shrink-0" />
                <span className="font-black Cormorant Garamond text-xl tracking-wide">{BRAND.displayPhone}</span>
              </li>
              <li className="flex items-center space-x-5">
                <Mail size={22} className="text-[#5C0A1B] shrink-0" />
                <span className="font-bold Cormorant Garamond text-xl underline underline-offset-4">{BRAND.email}</span>
              </li>
            </ul>
          </div>

          <div className="space-y-10">
            <h4 className="uppercase tracking-[0.5em] text-[11px] font-black text-[#D4AF37]">Payment Channels</h4>
            <div className="bg-[#FDF5E6] p-10 rounded-[3rem] space-y-8 border border-[#5C0A1B]/10 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[10px] uppercase tracking-[0.3em] font-black text-slate-500">Verified Secure SSL</span>
              </div>
              <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Flutterwave_Logo.png/640px-Flutterwave_Logo.png" className="h-6 object-contain grayscale hover:grayscale-0 transition-all cursor-help" alt="Flutterwave" />
              <div className="pt-6 border-t border-slate-200">
                <p className="text-[10px] uppercase font-black text-slate-400 tracking-[0.3em] mb-2">Primary Transfer</p>
                <p className="text-xl font-black text-[#1A1A1A] Cormorant Garamond">Opay: {BRAND.payment.accountNumber}</p>
                <p className="text-[10px] text-slate-400 mt-1">{BRAND.payment.accountName}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 pt-16 border-t border-[#5C0A1B]/10 flex flex-col md:flex-row justify-between items-center text-[10px] uppercase tracking-[0.5em] opacity-40 font-black">
          <span>&copy; {new Date().getFullYear()} {BRAND.name}</span>
          <span className="mt-6 md:mt-0 italic Cormorant Garamond text-2xl lowercase tracking-normal font-bold">handcrafted by rhoda isimakhomen</span>
        </div>
      </footer>

      {/* Global Scroll Top */}
      {showScrollTop && (
        <button 
          onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}
          className="fixed bottom-10 right-10 bg-[#5C0A1B] text-white p-5 rounded-full shadow-2xl z-[100] hover:bg-[#D4AF37] transition-all hover:-translate-y-2 active:scale-90"
        >
          <ArrowUp size={24} />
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
