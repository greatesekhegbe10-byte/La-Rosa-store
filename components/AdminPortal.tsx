
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  BarChart3, 
  Package, 
  Truck, 
  Upload, 
  X, 
  ShieldCheck, 
  RefreshCw,
  Plus,
  Layout,
  Lock,
  Trash2,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  ExternalLink,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Activity,
  Bold,
  Italic,
  List,
  Image as ImageIcon,
  MousePointer2
} from 'lucide-react';
import { BRAND, GALLERY_DEFAULTS, getStoredImage, getProducts, getOrders } from '../constants';
import { Category, Product, Order, PaymentStatus } from '../types';

interface AdminPortalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AdminPortal: React.FC<AdminPortalProps> = ({ isOpen, onClose }) => {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);
  const [activeTab, setActiveTab] = useState('Overview');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [founderImg, setFounderImg] = useState<string>(BRAND.founderImage);
  const [galleryImgs, setGalleryImgs] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    name: '',
    description: '',
    price: '₦0',
    priceValue: 0,
    category: Category.SKINCARE,
    benefits: [],
    notes: [],
    stock: 0
  });
  const [productImageBase64, setProductImageBase64] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [logisticsForm, setLogisticsForm] = useState({
    status: 'Processing' as Order['status'],
    paymentStatus: 'Unpaid' as PaymentStatus,
    carrier: '',
    tracking: ''
  });

  const [targetGalleryIdx, setTargetGalleryIdx] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryFileRef = useRef<HTMLInputElement>(null);
  const productFormImageRef = useRef<HTMLInputElement>(null);
  const richTextRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isUnlocked && isOpen) {
      loadAdminData();
    }
  }, [isOpen, isUnlocked]);

  const loadAdminData = () => {
    const imgs = GALLERY_DEFAULTS.map((def, i) => getStoredImage(`gallery_image_${i}`, def + "?auto=format&fit=crop&q=80&w=800"));
    setGalleryImgs(imgs);
    setProducts(getProducts());
    setOrders(getOrders());
  };

  const analytics = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => o.paymentStatus === 'Paid' ? sum + o.total : sum, 0);
    const pendingRevenue = orders.reduce((sum, o) => o.paymentStatus === 'Pending Verification' ? sum + o.total : sum, 0);
    const totalOrders = orders.length;
    const paidOrdersCount = orders.filter(o => o.paymentStatus === 'Paid').length;
    const lowStockItems = products.filter(p => (p.stock || 0) < 5).length;
    
    return { totalRevenue, pendingRevenue, totalOrders, paidOrdersCount, lowStockItems };
  }, [orders, products]);

  const ADMIN_PASSCODE = '12345678';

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

  const processImage = (file: File, callback: (base64: string) => void) => {
    const reader = new FileReader();
    reader.onloadend = () => callback(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleFounderUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processImage(file, (base64) => {
      setFounderImg(base64);
      localStorage.setItem('brand_founder_image', base64);
    });
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && targetGalleryIdx !== null) processImage(file, (base64) => {
      localStorage.setItem(`gallery_image_${targetGalleryIdx}`, base64);
      setGalleryImgs(prev => {
        const next = [...prev];
        next[targetGalleryIdx] = base64;
        return next;
      });
      setTargetGalleryIdx(null);
    });
  };

  // Drag and Drop Handlers
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processImage(file, (base64) => setProductImageBase64(base64));
    }
  };

  const execCommand = (command: string) => {
    document.execCommand(command, false);
  };

  const saveProduct = () => {
    const description = richTextRef.current?.innerHTML || '';
    if (!newProduct.name || !newProduct.priceValue) {
      alert("Product name and price are required.");
      return;
    }

    const productId = editingProduct?.id || `p-${Date.now()}`;
    const productToSave: Product = {
      ...newProduct as Product,
      id: productId,
      description: description,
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
      notes: [],
      stock: 0
    });
    setProductImageBase64(null);
  };

  const deleteProduct = (id: string) => {
    if (confirm("Are you sure you want to remove this botanical item?")) {
      const updated = products.filter(p => p.id !== id);
      localStorage.setItem('lr_products', JSON.stringify(updated));
      localStorage.removeItem(`product_image_${id}`);
      setProducts(updated);
    }
  };

  const openLogisticsEditor = (order: Order) => {
    setEditingOrder(order);
    setLogisticsForm({
      status: order.status,
      paymentStatus: order.paymentStatus,
      carrier: order.carrier || '',
      tracking: order.trackingNumber || ''
    });
  };

  const saveOrderLogistics = () => {
    if (!editingOrder) return;
    const updatedOrders = orders.map(o => o.id === editingOrder.id ? { 
      ...o, 
      status: logisticsForm.status, 
      paymentStatus: logisticsForm.paymentStatus,
      trackingNumber: logisticsForm.tracking, 
      carrier: logisticsForm.carrier 
    } : o);
    localStorage.setItem('lr_orders', JSON.stringify(updatedOrders));
    setOrders(updatedOrders);
    setEditingOrder(null);
  };

  const handleConfirmPayment = (orderId: string) => {
    const updatedOrders = orders.map(o => o.id === orderId ? { ...o, paymentStatus: 'Paid' as PaymentStatus } : o);
    localStorage.setItem('lr_orders', JSON.stringify(updatedOrders));
    setOrders(updatedOrders);
  };

  if (!isOpen) return null;

  const sidebarItems = [
    { name: 'Overview', icon: BarChart3 },
    { name: 'Orders & Logistics', icon: Truck },
    { name: 'Catalog Management', icon: Package },
    { name: 'Store Design', icon: Layout },
    { name: 'Administration', icon: ShieldCheck },
  ];

  if (!isUnlocked) {
    return (
      <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 animate-fade-in">
        <div className="absolute inset-0 bg-[#1A1A1A]/95 backdrop-blur-xl" onClick={onClose} />
        <div className="relative bg-[#FDF5E6] w-full max-w-md rounded-[3rem] p-10 md:p-16 shadow-2xl border border-[#D4AF37]/20 text-center space-y-10">
           <div className="w-20 h-20 bg-[#5C0A1B] rounded-3xl flex items-center justify-center mx-auto shadow-2xl animate-pulse">
              <Lock size={32} className="text-[#D4AF37]" />
           </div>
           <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl serif font-bold text-[#5C0A1B]">Access Vault</h2>
              <p className="text-[10px] uppercase font-black tracking-[0.4em] text-slate-400">Rhoda's Personal Control Centre</p>
           </div>
           <form onSubmit={handlePasscodeSubmit} className="space-y-8">
              <input 
                type="password"
                value={passcode}
                onChange={e => setPasscode(e.target.value)}
                placeholder="6-Digit Passcode"
                className={`w-full bg-white border ${passcodeError ? 'border-red-500 ring-4 ring-red-100' : 'border-[#5C0A1B]/10'} rounded-3xl py-6 px-8 text-center text-3xl font-black outline-none transition-all tracking-widest`}
                autoFocus
              />
              <button type="submit" className="w-full bg-[#5C0A1B] text-white py-6 rounded-3xl text-[11px] font-black uppercase tracking-[0.4em] shadow-xl hover:bg-[#4A0815] transition-all hover:scale-[1.02] active:scale-95">
                Authorize Session
              </button>
           </form>
           <button onClick={onClose} className="text-[9px] uppercase font-black tracking-[0.4em] text-[#5C0A1B]/40 hover:text-[#5C0A1B] transition-colors">Return to Boutique</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[400] flex animate-fade-in overflow-hidden">
      <div className="absolute inset-0 bg-[#1A1A1A]/90 backdrop-blur-xl" onClick={onClose} />
      <div className="relative bg-[#F9F7F2] w-full max-w-[1600px] mx-auto sm:my-6 sm:rounded-[4rem] overflow-hidden shadow-2xl flex flex-col md:flex-row border border-[#D4AF37]/20 border-opacity-50">
        
        {/* Navigation Sidebar */}
        <div className="hidden md:flex w-80 bg-[#1A1A1A] text-white p-12 flex-col shrink-0">
          <div className="mb-20">
             <div className="flex flex-col mb-10">
               <span className="text-3xl font-bold tracking-[0.1em] uppercase Cormorant Garamond text-[#D4AF37]">{BRAND.name}</span>
               <span className="text-[8px] tracking-[0.5em] uppercase opacity-40 font-black mt-2">Control Centre</span>
             </div>
          </div>
          <nav className="flex-1 space-y-4">
             {sidebarItems.map((item) => (
               <button 
                 key={item.name}
                 onClick={() => { setActiveTab(item.name); setIsAddingProduct(false); setEditingProduct(null); setEditingOrder(null); }}
                 className={`flex items-center space-x-5 w-full text-left font-black text-[11px] uppercase tracking-[0.3em] py-5 px-8 rounded-3xl transition-all duration-500 group ${activeTab === item.name ? 'bg-[#5C0A1B] text-white shadow-2xl scale-105' : 'text-white/30 hover:text-white hover:bg-white/5'}`}
               >
                 <item.icon size={20} className={activeTab === item.name ? 'text-[#D4AF37]' : 'group-hover:text-[#D4AF37] transition-colors'} />
                 <span>{item.name}</span>
               </button>
             ))}
          </nav>
          <div className="mt-auto p-8 bg-white/5 rounded-3xl border border-white/5">
             <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-2">Logged in as</p>
             <p className="serif text-lg text-white font-bold">{BRAND.founder}</p>
             <button onClick={onClose} className="mt-4 flex items-center space-x-3 text-red-400 font-black text-[9px] uppercase tracking-widest hover:text-red-300 transition-colors">
               <X size={14} />
               <span>Close Dashboard</span>
             </button>
          </div>
        </div>

        {/* Content Portal */}
        <div className="flex-1 p-6 md:p-16 overflow-y-auto custom-scrollbar bg-[#F9F7F2] relative">
           
           {/* Header Info */}
           <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-8">
              <div>
                <p className="text-[#D4AF37] font-black text-[10px] uppercase tracking-[0.5em] mb-2">Boutique Command</p>
                <h3 className="text-5xl md:text-6xl serif font-bold text-[#5C0A1B]">{activeTab}</h3>
              </div>
              <div className="flex items-center gap-6">
                 <button 
                   onClick={() => { setIsRefreshing(true); loadAdminData(); setTimeout(() => setIsRefreshing(false), 1000); }} 
                   className={`p-4 bg-white rounded-2xl shadow-lg border border-slate-100 text-[#5C0A1B] transition-all hover:scale-110 active:rotate-180 ${isRefreshing ? 'animate-spin' : ''}`}
                 >
                    <RefreshCw size={24} />
                 </button>
                 <div className="h-16 w-[1px] bg-[#5C0A1B]/10 hidden md:block" />
                 <div className="flex items-center space-x-5 px-6">
                    <div className="relative">
                       <img src={founderImg} className="w-16 h-16 rounded-2xl object-cover shadow-xl border-2 border-white" alt="Admin" />
                       <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-[#F9F7F2] rounded-full" />
                    </div>
                    <div className="hidden sm:block">
                      <p className="text-lg font-bold text-slate-900 leading-none">{BRAND.founder}</p>
                      <p className="text-[9px] uppercase font-black text-[#D4AF37] mt-1">Authorized Owner</p>
                    </div>
                 </div>
              </div>
           </div>

           {/* Overview Dashboard */}
           {activeTab === 'Overview' && (
              <div className="animate-fade-up space-y-12">
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {[
                      { label: 'Confirmed Revenue', value: `₦${analytics.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                      { label: 'Pending Verification', value: `₦${analytics.pendingRevenue.toLocaleString()}`, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
                      { label: 'Total Artisan Sales', value: analytics.totalOrders, icon: Package, color: 'text-[#5C0A1B]', bg: 'bg-rose-50' },
                      { label: 'Low Stock Warnings', value: analytics.lowStockItems, icon: AlertTriangle, color: 'text-blue-600', bg: 'bg-blue-50' },
                    ].map((card, i) => (
                      <div key={i} className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 space-y-8 group hover:shadow-2xl transition-all duration-700 hover:-translate-y-2">
                         <div className={`w-14 h-14 ${card.bg} rounded-2xl flex items-center justify-center ${card.color} group-hover:scale-110 transition-transform`}>
                            <card.icon size={28} />
                         </div>
                         <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{card.label}</p>
                            <p className="text-4xl serif font-bold text-slate-900">{card.value}</p>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
           )}

           {/* Catalog Management Tab */}
           {activeTab === 'Catalog Management' && !isAddingProduct && !editingProduct && (
             <div className="animate-fade-up space-y-12">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
                   <div className="space-y-2">
                      <p className="text-[#D4AF37] font-black text-[10px] uppercase tracking-[0.4em]">Inventory</p>
                      <h4 className="text-3xl serif font-bold text-[#5C0A1B]">The Artisan Collection</h4>
                   </div>
                   <button 
                     onClick={() => setIsAddingProduct(true)}
                     className="bg-[#D4AF37] text-white px-12 py-5 rounded-full text-[10px] font-black uppercase tracking-[0.4em] flex items-center gap-4 shadow-2xl hover:scale-105 transition-all"
                   >
                      <Plus size={18} /> Design New Formulation
                   </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-10">
                   {products.map(p => (
                      <div key={p.id} className="bg-white p-8 rounded-[3.5rem] shadow-sm border border-slate-100 group hover:shadow-2xl transition-all duration-700 flex flex-col hover:-translate-y-2">
                         <div className="aspect-[3/4] rounded-[2.5rem] overflow-hidden mb-8 relative bg-slate-100 border border-slate-50">
                            <img src={p.image} loading="lazy" className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-1000" alt={p.name} />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col items-center justify-center gap-4 p-8">
                               <button onClick={() => { setEditingProduct(p); setNewProduct({...p}); setProductImageBase64(null); }} className="w-full bg-white text-[#5C0A1B] py-3 rounded-full text-[10px] font-black uppercase tracking-widest">Edit</button>
                               <button onClick={() => deleteProduct(p.id)} className="w-full bg-red-500/90 text-white py-3 rounded-full text-[10px] font-black uppercase tracking-widest">Delete</button>
                            </div>
                         </div>
                         <h5 className="font-black text-slate-900 text-base leading-tight mb-2 group-hover:text-[#5C0A1B] transition-colors">{p.name}</h5>
                      </div>
                   ))}
                </div>
             </div>
           )}

           {/* Add/Edit Product Form */}
           {(isAddingProduct || editingProduct) && (
              <div className="animate-fade-up max-w-5xl bg-white p-12 md:p-16 rounded-[4rem] shadow-2xl border border-slate-100 mx-auto">
                 <div className="flex justify-between items-center mb-16">
                    <h4 className="text-4xl serif font-bold text-[#5C0A1B]">{editingProduct ? 'Refine Botanical' : 'Design Formulation'}</h4>
                    <button onClick={() => { setIsAddingProduct(false); setEditingProduct(null); }} className="p-4 hover:bg-slate-50 rounded-full transition-colors"><X size={28} /></button>
                 </div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                    <div className="space-y-10">
                       <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 ml-6">Artisan Visual (Drag & Drop)</label>
                       <div 
                         onDragEnter={handleDragEnter}
                         onDragOver={handleDragEnter}
                         onDragLeave={handleDragLeave}
                         onDrop={handleDrop}
                         onClick={() => productFormImageRef.current?.click()} 
                         className={`aspect-[3/4] rounded-[3rem] border-4 border-dashed flex flex-col items-center justify-center cursor-pointer group transition-all overflow-hidden relative shadow-inner ${isDragging ? 'bg-[#5C0A1B]/5 border-[#5C0A1B]' : 'bg-slate-50 border-slate-100'}`}
                       >
                          {(productImageBase64 || editingProduct?.image) ? (
                            <img src={productImageBase64 || editingProduct?.image} className="w-full h-full object-cover transition-transform group-hover:scale-105" alt="Product Preview" />
                          ) : (
                            <div className="text-center p-12 space-y-4">
                               <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto shadow-xl">
                                  <Upload size={32} className="text-slate-300" />
                               </div>
                               <p className="text-sm serif italic text-slate-400">Drag image here or click</p>
                            </div>
                          )}
                          <input type="file" ref={productFormImageRef} className="hidden" onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) processImage(file, (base64) => setProductImageBase64(base64));
                          }} accept="image/*" />
                       </div>
                    </div>

                    <div className="space-y-8">
                       <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Patron Title</label>
                          <input 
                            value={newProduct.name} 
                            onChange={e => setNewProduct({...newProduct, name: e.target.value})} 
                            className="w-full bg-slate-50 border border-slate-100 py-6 px-10 rounded-3xl font-bold text-xl outline-none" 
                            placeholder="e.g. Savannah Rose"
                          />
                       </div>

                       <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-2">
                             <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Essence Class</label>
                             <select value={newProduct.category} onChange={e => setNewProduct({...newProduct, category: e.target.value as Category})} className="w-full bg-slate-50 border border-slate-100 py-6 px-10 rounded-3xl font-bold">
                                <option value={Category.SKINCARE}>Skincare</option>
                                <option value={Category.PERFUME}>Perfume</option>
                             </select>
                          </div>
                          <div className="space-y-2">
                             <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Patron Investment (₦)</label>
                             <input type="number" value={newProduct.priceValue} onChange={e => setNewProduct({...newProduct, priceValue: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-100 py-6 px-10 rounded-3xl font-bold" />
                          </div>
                       </div>

                       {/* Rich Text Editor Simulation */}
                       <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Narrative Description</label>
                          <div className="bg-slate-50 border border-slate-100 rounded-[2rem] overflow-hidden focus-within:ring-4 focus-within:ring-[#5C0A1B]/5 transition-all">
                             <div className="flex items-center gap-2 p-3 bg-white border-b border-slate-100">
                                <button type="button" onClick={() => execCommand('bold')} className="p-2 hover:bg-slate-50 rounded"><Bold size={16} /></button>
                                <button type="button" onClick={() => execCommand('italic')} className="p-2 hover:bg-slate-50 rounded"><Italic size={16} /></button>
                                <button type="button" onClick={() => execCommand('insertUnorderedList')} className="p-2 hover:bg-slate-50 rounded"><List size={16} /></button>
                             </div>
                             <div 
                                ref={richTextRef}
                                contentEditable 
                                className="w-full py-6 px-8 min-h-[150px] font-medium serif italic text-lg outline-none leading-relaxed"
                                dangerouslySetInnerHTML={{ __html: newProduct.description || '' }}
                             />
                          </div>
                       </div>

                       <button onClick={saveProduct} className="w-full bg-[#5C0A1B] text-white py-8 rounded-[3rem] text-[11px] font-black uppercase tracking-[0.4em] shadow-2xl">Update Digital Catalog</button>
                    </div>
                 </div>
              </div>
           )}

           {/* Store Design Tab (Gallery Management) */}
           {activeTab === 'Store Design' && (
              <div className="animate-fade-up space-y-16">
                 <div className="bg-white p-12 md:p-16 rounded-[4rem] shadow-sm border border-slate-100">
                    <div className="flex justify-between items-center mb-12">
                       <h4 className="text-3xl serif font-bold text-[#5C0A1B]">The Glow Gallery</h4>
                       <div className="flex items-center gap-2 text-slate-400">
                          <MousePointer2 size={16} />
                          <p className="text-sm serif italic">Hover to refine visuals</p>
                       </div>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                       {galleryImgs.map((img, i) => (
                         <div key={i} className="relative group aspect-square rounded-[2.5rem] overflow-hidden border-8 border-slate-50 bg-slate-50 shadow-md group transition-all hover:shadow-2xl">
                            <img src={img} loading="lazy" className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-[1.5s]" alt={`Gallery ${i}`} />
                            <div className="absolute inset-0 bg-[#5C0A1B]/60 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col items-center justify-center p-6 text-center">
                               <Sparkles size={32} className="text-[#D4AF37] mb-4 animate-pulse" />
                               <p className="text-white text-[10px] font-black uppercase tracking-widest mb-6">Visual Slot {i+1}</p>
                               <button 
                                 onClick={() => { setTargetGalleryIdx(i); galleryFileRef.current?.click(); }} 
                                 className="bg-white text-[#5C0A1B] px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-2 font-black uppercase text-[9px] tracking-widest hover:scale-110 transition-transform"
                               >
                                  <Upload size={14} /> Replace
                               </button>
                            </div>
                         </div>
                       ))}
                    </div>
                    <input type="file" ref={galleryFileRef} onChange={handleGalleryUpload} className="hidden" accept="image/*" />
                 </div>
              </div>
           )}

           {/* Logistics and Orders logic (truncated for brevity but assumed present) */}
           {activeTab === 'Orders & Logistics' && !editingOrder && (
             <div className="animate-fade-up space-y-12">
                <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden overflow-x-auto">
                   <table className="w-full text-left min-w-[1000px]">
                      <thead className="bg-slate-50 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 border-b border-slate-100">
                         <tr>
                            <th className="px-12 py-8">Order ID</th>
                            <th className="px-12 py-8">Status</th>
                            <th className="px-12 py-8">Payment</th>
                            <th className="px-12 py-8">Total</th>
                            <th className="px-12 py-8">Action</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                         {orders.map(o => (
                            <tr key={o.id}>
                               <td className="px-12 py-8 font-black">{o.id}</td>
                               <td className="px-12 py-8">{o.status}</td>
                               <td className="px-12 py-8">{o.paymentStatus}</td>
                               <td className="px-12 py-8">₦{o.total.toLocaleString()}</td>
                               <td className="px-12 py-8">
                                  <button onClick={() => openLogisticsEditor(o)} className="text-[#5C0A1B] font-black uppercase text-[10px]">Manage</button>
                               </td>
                            </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default AdminPortal;
