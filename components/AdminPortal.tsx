
import React, { useState, useEffect, useRef } from 'react';
import { 
  BarChart3, 
  Users, 
  Package, 
  CreditCard, 
  TrendingUp, 
  Search, 
  Bell, 
  RefreshCw,
  MoreVertical,
  Activity,
  Image as ImageIcon,
  Truck,
  Upload,
  Save,
  Trash2,
  X,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ChevronRight,
  Plus,
  Layout,
  Lock,
  Sparkles,
  Tag,
  FileText,
  DollarSign
} from 'lucide-react';
import { BRAND, GALLERY_DEFAULTS, getStoredImage, getProducts } from '../constants';
import { Category, Product } from '../types';

interface AdminPortalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AdminPortal: React.FC<AdminPortalProps> = ({ isOpen, onClose }) => {
  // HOOKS MUST BE AT THE TOP LEVEL
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);
  const [activeTab, setActiveTab] = useState('Overview');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [founderImg, setFounderImg] = useState<string>(BRAND.founderImage);
  const [galleryImgs, setGalleryImgs] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  
  // Product Form State
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: '₦0',
    priceValue: 0,
    category: Category.SKINCARE,
    benefits: [],
    notes: []
  });
  const [productImageBase64, setProductImageBase64] = useState<string | null>(null);

  const [targetGalleryIdx, setTargetGalleryIdx] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryFileRef = useRef<HTMLInputElement>(null);
  const productFormImageRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isUnlocked && isOpen) {
      const imgs = GALLERY_DEFAULTS.map((def, i) => getStoredImage(`gallery_image_${i}`, def + "?auto=format&fit=crop&q=80&w=800"));
      setGalleryImgs(imgs);
      setProducts(getProducts());
    }
  }, [isOpen, isUnlocked]);

  const ADMIN_PASSCODE = '12345678';

  if (!isOpen) return null;

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === ADMIN_PASSCODE) {
      setIsUnlocked(true);
      setPasscodeError(false);
    } else {
      setPasscodeError(true);
      setPasscode('');
    }
  };

  const handleFounderUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setFounderImg(base64);
        localStorage.setItem('brand_founder_image', base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && targetGalleryIdx !== null) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        localStorage.setItem(`gallery_image_${targetGalleryIdx}`, base64);
        setGalleryImgs(prev => {
          const next = [...prev];
          next[targetGalleryIdx] = base64;
          return next;
        });
        setTargetGalleryIdx(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProductFormImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setProductImageBase64(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const saveProduct = () => {
    if (!newProduct.name || !newProduct.priceValue) {
      alert("Product name and price are required.");
      return;
    }

    const productId = editingProduct?.id || `p-${Date.now()}`;
    const productToSave: Product = {
      ...newProduct as Product,
      id: productId,
      price: `₦${newProduct.priceValue.toLocaleString()}`,
      image: productImageBase64 || editingProduct?.image || "https://images.unsplash.com/photo-1594035910387-fea47794261f"
    };

    let updatedProducts: Product[];
    if (editingProduct) {
      updatedProducts = products.map(p => p.id === editingProduct.id ? productToSave : p);
    } else {
      updatedProducts = [...products, productToSave];
    }

    localStorage.setItem('lr_products', JSON.stringify(updatedProducts));
    if (productImageBase64) {
      localStorage.setItem(`product_image_${productId}`, productImageBase64);
    }

    setProducts(updatedProducts);
    setIsAddingProduct(false);
    setEditingProduct(null);
    setNewProduct({
      name: '',
      description: '',
      price: '₦0',
      priceValue: 0,
      category: Category.SKINCARE,
      benefits: [],
      notes: []
    });
    setProductImageBase64(null);
    alert("Product catalog updated successfully!");
  };

  const deleteProduct = (id: string) => {
    if (confirm("Are you sure you want to remove this botanical item?")) {
      const updated = products.filter(p => p.id !== id);
      localStorage.setItem('lr_products', JSON.stringify(updated));
      localStorage.removeItem(`product_image_${id}`);
      setProducts(updated);
    }
  };

  const sidebarItems = [
    { name: 'Overview', icon: BarChart3 },
    { name: 'Inventory Management', icon: Package },
    { name: 'Gallery Curation', icon: Layout },
    { name: 'Brand Settings', icon: ImageIcon },
  ];

  if (!isUnlocked) {
    return (
      <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 animate-fade-in">
        <div className="absolute inset-0 bg-[#1A1A1A]/95 backdrop-blur-xl" onClick={onClose} />
        <div className="relative bg-[#F9F7F2] w-full max-w-md rounded-[2.5rem] md:rounded-[3.5rem] p-8 md:p-12 shadow-2xl border border-[#D4AF37]/20 text-center space-y-6 md:space-y-10">
           <div className="w-16 h-16 md:w-20 md:h-20 bg-[#5C0A1B] rounded-2xl md:rounded-3xl flex items-center justify-center mx-auto shadow-2xl">
              <Lock size={28} className="text-[#D4AF37] md:hidden" />
              <Lock size={32} className="text-[#D4AF37] hidden md:block" />
           </div>
           <div className="space-y-2 md:space-y-3">
              <h2 className="text-2xl md:text-3xl serif font-bold text-[#5C0A1B]">Restricted Area</h2>
              <p className="text-[9px] md:text-[10px] uppercase font-black tracking-[0.2em] md:tracking-[0.3em] text-slate-400">Owner Authorization Required</p>
           </div>
           
           <form onSubmit={handlePasscodeSubmit} className="space-y-4 md:space-y-6">
              <div className="space-y-2">
                 <input 
                   type="password"
                   value={passcode}
                   onChange={e => setPasscode(e.target.value)}
                   placeholder="Enter Passcode"
                   className={`w-full bg-white border ${passcodeError ? 'border-red-500 ring-2 ring-red-100' : 'border-[#5C0A1B]/10'} rounded-xl md:rounded-2xl py-4 md:py-6 px-6 md:px-8 text-center text-xl md:text-2xl serif outline-none transition-all`}
                   autoFocus
                 />
              </div>
              <button 
                type="submit"
                className="w-full bg-[#5C0A1B] text-white py-4 md:py-6 rounded-xl md:rounded-2xl text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em] shadow-xl hover:bg-[#4A0815] transition-all"
              >
                Access Command Center
              </button>
           </form>
           <button onClick={onClose} className="text-[9px] uppercase font-black tracking-[0.3em] text-slate-400 hover:text-[#5C0A1B] transition-colors">
              Back to Store
           </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[300] flex animate-fade-in overflow-hidden">
      <div className="absolute inset-0 bg-[#1A1A1A]/90 backdrop-blur-xl" onClick={onClose} />
      
      <div className="relative bg-[#F9F7F2] w-full max-w-[1500px] mx-auto sm:mt-6 sm:mb-6 sm:rounded-[3rem] overflow-hidden shadow-2xl flex flex-col md:flex-row border border-[#D4AF37]/20">
        
        {/* Admin Sidebar - Desktop and Tablet */}
        <div className="hidden md:flex w-80 bg-[#1A1A1A] text-white p-12 flex-col shrink-0">
          <div className="mb-16">
             <div className="w-16 h-16 rounded-2xl bg-[#5C0A1B] flex items-center justify-center mb-6 shadow-xl border border-[#D4AF37]/20">
               <ShieldCheck size={32} className="text-[#D4AF37]" />
             </div>
             <h2 className="serif text-3xl font-bold">Rhoda's Desk</h2>
             <p className="text-[11px] uppercase tracking-[0.4em] text-[#D4AF37] mt-2 font-black opacity-60">Control Center</p>
          </div>
          
          <nav className="flex-1 space-y-3">
             {sidebarItems.map((item) => (
               <button 
                 key={item.name}
                 onClick={() => { setActiveTab(item.name); setIsAddingProduct(false); setEditingProduct(null); }}
                 className={`flex items-center space-x-5 w-full text-left font-black text-[11px] uppercase tracking-[0.25em] py-5 px-6 rounded-2xl transition-all duration-300 ${activeTab === item.name ? 'bg-[#5C0A1B] text-white shadow-2xl' : 'text-white/40 hover:text-white hover:bg-white/5'}`}
               >
                 <item.icon size={18} />
                 <span>{item.name}</span>
               </button>
             ))}
          </nav>
          
          <button onClick={onClose} className="mt-auto pt-6 flex items-center space-x-4 text-white/40 hover:text-red-400 font-black text-[11px] uppercase tracking-[0.25em] transition-colors">
             <X size={20} />
             <span>Exit Dashboard</span>
          </button>
        </div>

        {/* Mobile Sidebar - Horizontal Bar */}
        <div className="md:hidden bg-[#1A1A1A] text-white p-6 shrink-0 flex flex-col space-y-4">
           <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                 <ShieldCheck size={20} className="text-[#D4AF37]" />
                 <h2 className="serif text-xl font-bold">Admin Desk</h2>
              </div>
              <button onClick={onClose} className="text-white/40"><X size={24} /></button>
           </div>
           <div className="flex overflow-x-auto space-x-2 no-scrollbar pb-2">
              {sidebarItems.map((item) => (
                <button 
                  key={item.name}
                  onClick={() => { setActiveTab(item.name); setIsAddingProduct(false); setEditingProduct(null); }}
                  className={`flex items-center space-x-2 shrink-0 py-3 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${activeTab === item.name ? 'bg-[#5C0A1B] text-white shadow-lg' : 'bg-white/5 text-white/40'}`}
                >
                   <item.icon size={14} />
                   <span>{item.name.split(' ')[0]}</span>
                </button>
              ))}
           </div>
        </div>
        
        {/* Content Area */}
        <div className="flex-1 p-6 md:p-14 overflow-y-auto custom-scrollbar bg-white/40 relative">
           {/* Top Info Bar */}
           <div className="hidden sm:flex justify-between items-center mb-16">
              <h3 className="text-3xl serif font-bold text-slate-800">{activeTab}</h3>
              <div className="flex items-center space-x-8">
                 <button onClick={() => { setIsRefreshing(true); setTimeout(() => setIsRefreshing(false), 800); }} className={`p-3 bg-white rounded-full shadow-md text-[#5C0A1B] ${isRefreshing ? 'animate-spin' : ''}`}>
                    <RefreshCw size={24} />
                 </button>
                 <div className="flex items-center space-x-4 pl-8 border-l border-slate-200">
                    <img src={founderImg} className="w-12 h-12 rounded-xl object-cover" alt="Admin" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">{BRAND.founder}</p>
                      <p className="text-[9px] uppercase font-black text-[#D4AF37]">Boutique Owner</p>
                    </div>
                 </div>
              </div>
           </div>

           {(isAddingProduct || editingProduct) ? (
              <div className="animate-fade-up max-w-4xl bg-white p-6 md:p-12 rounded-[2rem] md:rounded-[3.5rem] shadow-2xl border border-slate-100">
                 <div className="flex justify-between items-center mb-8 md:mb-12">
                    <h4 className="text-2xl md:text-3xl serif font-bold text-[#5C0A1B]">{editingProduct ? 'Edit Artisan Item' : 'Add New Botanical'}</h4>
                    <button onClick={() => { setIsAddingProduct(false); setEditingProduct(null); }} className="p-2 md:p-3 hover:bg-slate-50 rounded-full transition-colors"><X size={24} /></button>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
                    <div className="space-y-6 md:space-y-8">
                       <div className="space-y-2">
                          <label className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">Product Image</label>
                          <div 
                            onClick={() => productFormImageRef.current?.click()}
                            className="aspect-[3/4] bg-slate-50 rounded-[1.5rem] md:rounded-[2.5rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer group hover:bg-slate-100 transition-all overflow-hidden"
                          >
                             {(productImageBase64 || editingProduct?.image) ? (
                                <img src={productImageBase64 || editingProduct?.image} className="w-full h-full object-cover" />
                             ) : (
                                <>
                                  <Upload size={32} className="text-slate-300 group-hover:text-[#5C0A1B] transition-colors mb-4" />
                                  <span className="text-[9px] md:text-[10px] font-black uppercase text-slate-400">Upload Visual</span>
                                </>
                             )}
                             <input type="file" ref={productFormImageRef} className="hidden" onChange={handleProductFormImage} />
                          </div>
                       </div>
                    </div>

                    <div className="space-y-6 md:space-y-8">
                       <div className="space-y-2">
                          <label className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">Botanical Name</label>
                          <input 
                            value={newProduct.name}
                            onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 py-4 md:py-5 px-6 md:px-8 rounded-xl md:rounded-2xl serif italic text-base md:text-lg outline-none focus:ring-2 focus:ring-[#D4AF37] transition-all"
                            placeholder="E.g. Jasmine Bloom Serum"
                          />
                       </div>

                       <div className="grid grid-cols-2 gap-4 md:gap-6">
                          <div className="space-y-2">
                             <label className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">Category</label>
                             <select 
                               value={newProduct.category}
                               onChange={e => setNewProduct({...newProduct, category: e.target.value as Category})}
                               className="w-full bg-slate-50 border border-slate-100 py-4 md:py-5 px-4 md:px-8 rounded-xl md:rounded-2xl text-[10px] font-black uppercase tracking-widest outline-none focus:ring-2 focus:ring-[#D4AF37] transition-all"
                             >
                                <option value={Category.SKINCARE}>Skincare</option>
                                <option value={Category.PERFUME}>Perfume</option>
                             </select>
                          </div>
                          <div className="space-y-2">
                             <label className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">Price (₦)</label>
                             <input 
                               type="number"
                               value={newProduct.priceValue}
                               onChange={e => setNewProduct({...newProduct, priceValue: Number(e.target.value)})}
                               className="w-full bg-slate-50 border border-slate-100 py-4 md:py-5 px-4 md:px-8 rounded-xl md:rounded-2xl font-bold text-sm outline-none focus:ring-2 focus:ring-[#D4AF37] transition-all"
                               placeholder="15000"
                             />
                          </div>
                       </div>

                       <div className="space-y-2">
                          <label className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">Full Description</label>
                          <textarea 
                            rows={3}
                            value={newProduct.description}
                            onChange={e => setNewProduct({...newProduct, description: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 py-4 md:py-5 px-6 md:px-8 rounded-xl md:rounded-2xl serif italic text-base md:text-lg outline-none focus:ring-2 focus:ring-[#D4AF37] transition-all resize-none"
                            placeholder="Describe properties..."
                          />
                       </div>

                       <div className="space-y-2">
                          <label className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">Key Tags</label>
                          <input 
                            value={(newProduct.benefits || []).join(', ')}
                            onChange={e => setNewProduct({...newProduct, benefits: e.target.value.split(',').map(s => s.trim())})}
                            className="w-full bg-slate-50 border border-slate-100 py-4 md:py-5 px-6 md:px-8 rounded-xl md:rounded-2xl text-[10px] font-black tracking-widest outline-none focus:ring-2 focus:ring-[#D4AF37] transition-all"
                            placeholder="Comma separated"
                          />
                       </div>
                       
                       <button 
                         onClick={saveProduct}
                         className="w-full bg-[#5C0A1B] text-white py-5 md:py-6 rounded-xl md:rounded-2xl text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em] shadow-xl hover:-translate-y-1 transition-all active:scale-95"
                       >
                          {editingProduct ? 'Commit Changes' : 'Add to Collection'}
                       </button>
                    </div>
                 </div>
              </div>
           ) : activeTab === 'Inventory Management' ? (
              <div className="animate-fade-up space-y-8 md:space-y-12">
                 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                    <p className="text-slate-400 text-[10px] md:text-sm serif italic">Active items in catalog: {products.length}</p>
                    <button 
                      onClick={() => {
                        setEditingProduct(null);
                        setNewProduct({
                          name: '',
                          description: '',
                          price: '₦0',
                          priceValue: 0,
                          category: Category.SKINCARE,
                          benefits: [],
                          notes: []
                        });
                        setProductImageBase64(null);
                        setIsAddingProduct(true);
                      }}
                      className="w-full sm:w-auto bg-[#D4AF37] text-white px-8 md:px-10 py-3 md:py-4 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em] flex items-center justify-center gap-3 shadow-xl hover:-translate-y-1 transition-all"
                    >
                       <Plus size={16} /> New Formulation
                    </button>
                 </div>

                 <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8">
                    {products.map(p => (
                       <div key={p.id} className="bg-white p-4 md:p-6 rounded-[1.5rem] md:rounded-[2.5rem] shadow-sm border border-slate-100 group hover:shadow-xl transition-all flex flex-col">
                          <div className="aspect-[3/4] rounded-xl md:rounded-2xl overflow-hidden mb-4 md:mb-6 relative">
                             <img src={p.image} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt={p.name} />
                             <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 md:gap-4">
                                <button 
                                  onClick={() => {
                                    setEditingProduct(p);
                                    setNewProduct({...p});
                                    setProductImageBase64(null);
                                  }}
                                  className="bg-white text-[#5C0A1B] px-4 md:px-6 py-1.5 md:py-2 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl"
                                >
                                   Modify
                                </button>
                                <button 
                                  onClick={() => deleteProduct(p.id)}
                                  className="bg-red-500 text-white px-4 md:px-6 py-1.5 md:py-2 rounded-full text-[8px] md:text-[10px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-xl"
                                >
                                   Archive
                                </button>
                             </div>
                          </div>
                          <div className="space-y-1 md:space-y-2 flex-grow">
                             <div className="flex flex-col md:flex-row justify-between items-start">
                                <h5 className="font-black text-slate-800 text-[10px] md:text-sm leading-tight group-hover:text-[#5C0A1B] transition-colors line-clamp-1">{p.name}</h5>
                                <span className="text-[9px] md:text-[10px] font-black text-[#5C0A1B] md:text-slate-400">{p.price}</span>
                             </div>
                             <p className="text-[8px] md:text-[10px] uppercase tracking-widest text-[#D4AF37] font-black">{p.category}</p>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>
           ) : activeTab === 'Gallery Curation' ? (
              <div className="animate-fade-up bg-white p-6 md:p-12 rounded-[2rem] md:rounded-[2.5rem] shadow-sm border border-slate-100">
                <h4 className="text-lg md:text-xl serif font-bold mb-6 md:mb-10 text-[#5C0A1B]">The Glow Gallery - Visual Curation</h4>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
                   {galleryImgs.map((img, i) => (
                     <div key={i} className="relative group aspect-square rounded-xl md:rounded-[2rem] overflow-hidden border border-slate-100 bg-slate-50 shadow-sm">
                        <img src={img} className="w-full h-full object-cover transition-transform group-hover:scale-105" alt={`Gallery ${i}`} />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center">
                           <p className="text-white text-[9px] md:text-[10px] font-black uppercase tracking-widest mb-2 md:mb-4">Slot {i + 1}</p>
                           <button 
                             onClick={() => { setTargetGalleryIdx(i); galleryFileRef.current?.click(); }}
                             className="bg-[#D4AF37] text-white p-3 md:p-4 rounded-full shadow-2xl hover:scale-110 transition-transform"
                           >
                              <Upload size={18} />
                           </button>
                        </div>
                     </div>
                   ))}
                </div>
                <input type="file" ref={galleryFileRef} onChange={handleGalleryUpload} className="hidden" accept="image/*" />
             </div>
           ) : activeTab === 'Brand Settings' ? (
              <div className="animate-fade-up space-y-8 md:space-y-12">
                 <div className="bg-white p-8 md:p-12 rounded-[2rem] md:rounded-[3.5rem] shadow-sm border border-slate-100">
                    <h4 className="text-lg md:text-xl serif font-bold mb-6 md:mb-8 text-[#5C0A1B]">Identity Visuals</h4>
                    <div className="flex flex-col lg:flex-row items-center gap-8 md:gap-12 text-center lg:text-left">
                       <div className="relative group shrink-0">
                          <img src={founderImg} className="w-48 h-60 md:w-56 md:h-72 rounded-2xl md:rounded-3xl object-cover border-4 md:border-8 border-slate-50 shadow-2xl" alt="Founder" />
                          <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute -bottom-2 -right-2 md:-bottom-4 md:-right-4 bg-[#5C0A1B] text-white p-3 md:p-4 rounded-xl md:rounded-2xl shadow-2xl hover:scale-110 transition-transform"
                          >
                             <Upload size={18} />
                          </button>
                       </div>
                       <div className="space-y-4 md:space-y-6">
                          <p className="text-slate-500 italic text-lg md:text-xl serif max-w-lg leading-relaxed">
                            "This visual represents the face of La Rose Store. Maintain high quality to preserve luxury appeal."
                          </p>
                          <input type="file" ref={fileInputRef} onChange={handleFounderUpload} className="hidden" accept="image/*" />
                          <button onClick={() => { localStorage.removeItem('brand_founder_image'); setFounderImg(BRAND.founderImage); alert("Reset to legacy portrait."); }} className="text-red-500 text-[9px] md:text-[10px] font-black uppercase tracking-widest flex items-center justify-center lg:justify-start gap-3 underline underline-offset-4">
                             <Trash2 size={16} /> Reset to Original
                          </button>
                       </div>
                    </div>
                 </div>
              </div>
           ) : (
              <div className="animate-fade-up space-y-6 md:space-y-12">
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-10">
                    {[
                      { label: 'Revenue', val: '₦0', icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                      { label: 'Active Items', val: products.length, icon: Package, color: 'text-[#5C0A1B]', bg: 'bg-[#5C0A1B]/5' },
                      { label: 'Status', val: 'Optimal', icon: ShieldCheck, color: 'text-[#D4AF37]', bg: 'bg-[#D4AF37]/5' },
                      { label: 'Waitlist', val: '0', icon: Users, color: 'text-blue-500', bg: 'bg-blue-50' },
                    ].map((stat, i) => (
                      <div key={i} className="bg-white p-6 md:p-10 rounded-2xl md:rounded-[2.5rem] shadow-sm border border-slate-100 group hover:shadow-xl transition-all">
                         <div className={`p-2.5 md:p-4 rounded-xl ${stat.bg} ${stat.color} w-fit mb-4 md:mb-8 group-hover:scale-110 transition-transform`}>
                            <stat.icon size={20} className="md:hidden" />
                            <stat.icon size={28} className="hidden md:block" />
                         </div>
                         <p className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 md:mb-2">{stat.label}</p>
                         <p className="text-xl md:text-4xl serif font-bold text-slate-900">{stat.val}</p>
                      </div>
                    ))}
                 </div>
                 
                 <div className="bg-white p-8 md:p-20 rounded-[2rem] md:rounded-[3.5rem] border border-slate-100 text-center space-y-6 md:space-y-8">
                    <div className="w-16 h-16 md:w-20 md:h-20 bg-[#5C0A1B]/5 rounded-full flex items-center justify-center mx-auto">
                       <Sparkles size={32} className="text-[#5C0A1B] md:hidden" />
                       <Sparkles size={40} className="text-[#5C0A1B] hidden md:block" />
                    </div>
                    <h4 className="text-2xl md:text-4xl serif font-bold text-slate-800">Operational Integrity</h4>
                    <p className="text-slate-500 max-w-2xl mx-auto serif italic text-lg md:text-xl leading-relaxed">
                       "Welcome to your Artisan Command Center. All additions and updates are instantly pushed to your storefront."
                    </p>
                    <div className="flex justify-center gap-4 md:gap-8 pt-4">
                       <button onClick={() => setActiveTab('Inventory Management')} className="px-8 md:px-12 py-3 md:py-5 bg-[#5C0A1B] text-white rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em] shadow-xl">Manage Collections</button>
                    </div>
                 </div>
              </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default AdminPortal;
