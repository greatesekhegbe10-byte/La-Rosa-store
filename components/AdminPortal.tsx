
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
  User,
  ExternalLink,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  /* Added Sparkles and Activity to imports */
  Sparkles,
  Activity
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
      notes: [],
      stock: 0
    });
    setProductImageBase64(null);
  };

  const deleteProduct = (id: string) => {
    if (confirm("Are you sure you want to remove this botanical item from the catalog?")) {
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
                    <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 space-y-8 group hover:shadow-2xl transition-all duration-700 hover:-translate-y-2">
                       <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                          <DollarSign size={28} />
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Confirmed Revenue</p>
                          <p className="text-4xl serif font-bold text-slate-900">₦{analytics.totalRevenue.toLocaleString()}</p>
                       </div>
                       <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                          <span className="text-[9px] font-bold text-emerald-600 flex items-center gap-1"><ArrowUpRight size={14} /> +12% growth</span>
                          <span className="text-[9px] text-slate-300">Last 30 days</span>
                       </div>
                    </div>

                    <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 space-y-8 group hover:shadow-2xl transition-all duration-700 hover:-translate-y-2">
                       <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 group-hover:scale-110 transition-transform">
                          <Clock size={28} />
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Pending Verification</p>
                          <p className="text-4xl serif font-bold text-slate-900">₦{analytics.pendingRevenue.toLocaleString()}</p>
                       </div>
                       <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                          <span className="text-[9px] font-bold text-amber-600">Action Required</span>
                          <ChevronRight size={14} className="text-slate-300" />
                       </div>
                    </div>

                    <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 space-y-8 group hover:shadow-2xl transition-all duration-700 hover:-translate-y-2">
                       <div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center text-[#5C0A1B] group-hover:scale-110 transition-transform">
                          <Package size={28} />
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Artisan Sales</p>
                          <p className="text-4xl serif font-bold text-slate-900">{analytics.totalOrders}</p>
                       </div>
                       <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                          <span className="text-[9px] font-bold text-[#5C0A1B]">{analytics.paidOrdersCount} Paid Orders</span>
                          <span className="text-[9px] text-slate-300">Historical</span>
                       </div>
                    </div>

                    <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 space-y-8 group hover:shadow-2xl transition-all duration-700 hover:-translate-y-2">
                       <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                          <AlertTriangle size={28} />
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Low Stock Warnings</p>
                          <p className="text-4xl serif font-bold text-slate-900">{analytics.lowStockItems}</p>
                       </div>
                       <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                          <span className="text-[9px] font-bold text-blue-600">Inventory Alert</span>
                          <ArrowDownRight size={14} className="text-slate-300" />
                       </div>
                    </div>
                 </div>

                 <div className="grid lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-sm space-y-8">
                       <div className="flex justify-between items-center">
                          <h4 className="text-2xl serif font-bold text-[#5C0A1B]">Recent Performance</h4>
                          <button className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-[#D4AF37] transition-colors">Download Ledger</button>
                       </div>
                       <div className="h-64 w-full bg-slate-50 rounded-3xl flex items-end p-8 gap-4">
                          {[40, 70, 45, 90, 65, 85, 100, 55, 75, 95].map((h, i) => (
                             <div key={i} className="flex-1 bg-[#5C0A1B]/10 rounded-t-xl group relative hover:bg-[#5C0A1B] transition-all cursor-help" style={{ height: `${h}%` }}>
                                <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[8px] font-black py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">Day {i+1}</div>
                             </div>
                          ))}
                       </div>
                    </div>
                    
                    <div className="bg-[#5C0A1B] p-12 rounded-[3.5rem] text-white space-y-8 relative overflow-hidden group">
                       <Sparkles size={120} className="absolute -bottom-10 -right-10 opacity-5 group-hover:scale-125 transition-transform duration-1000" />
                       <h4 className="text-2xl serif font-bold">Rhoda's Vision</h4>
                       <p className="serif italic text-xl leading-relaxed opacity-70">"Purity is not an option, it is our heritage. Manage the collection with the same grace we put into every bottle."</p>
                       <div className="pt-8 border-t border-white/10 flex items-center justify-between">
                          <div>
                             <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Founder Sign-off</p>
                             <p className="font-bold text-lg mt-1">R. Isimakhomen</p>
                          </div>
                          <ShieldCheck size={40} className="text-[#D4AF37]" />
                       </div>
                    </div>
                 </div>
              </div>
           )}

           {/* Orders & Logistics Tab */}
           {activeTab === 'Orders & Logistics' && !editingOrder && (
             <div className="animate-fade-up space-y-12">
                <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden overflow-x-auto">
                   <table className="w-full text-left min-w-[1000px]">
                      <thead className="bg-slate-50 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 border-b border-slate-100">
                         <tr>
                            <th className="px-12 py-8">Order ID</th>
                            <th className="px-12 py-8">Customer Detail</th>
                            <th className="px-12 py-8">Status</th>
                            <th className="px-12 py-8">Payment</th>
                            <th className="px-12 py-8">Revenue</th>
                            <th className="px-12 py-8">Actions</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                         {orders.length === 0 ? (
                            <tr><td colSpan={6} className="px-12 py-32 text-center">
                               <div className="flex flex-col items-center opacity-20">
                                  <Clock size={48} className="mb-4" />
                                  <p className="serif text-2xl italic">No artisan orders recorded yet.</p>
                               </div>
                            </td></tr>
                         ) : orders.map(o => (
                            <tr key={o.id} className="hover:bg-slate-50/50 transition-all duration-300">
                               <td className="px-12 py-8">
                                  <span className="font-black text-slate-900 text-sm tracking-widest">{o.id}</span>
                                  <p className="text-[9px] text-slate-400 mt-1 uppercase tracking-widest">{o.date}</p>
                               </td>
                               <td className="px-12 py-8">
                                  <div className="flex flex-col">
                                     <span className="font-bold text-slate-800 text-base">{o.customerName}</span>
                                     <span className="text-xs text-slate-400 font-medium">{o.customerEmail}</span>
                                  </div>
                               </td>
                               <td className="px-12 py-8">
                                  <span className={`px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                    o.status === 'Processing' ? 'bg-amber-50 text-amber-600' : 
                                    o.status === 'Shipped' ? 'bg-blue-50 text-blue-600' : 
                                    o.status === 'Cancelled' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
                                  }`}>
                                     {o.status}
                                  </span>
                               </td>
                               <td className="px-12 py-8">
                                  <div className="flex items-center gap-3">
                                     <span className={`px-5 py-2 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                       o.paymentStatus === 'Paid' ? 'bg-green-50 text-green-600' : 
                                       o.paymentStatus === 'Pending Verification' ? 'bg-amber-50 text-amber-600 animate-pulse' : 
                                       'bg-slate-100 text-slate-400'
                                     }`}>
                                        {o.paymentStatus}
                                     </span>
                                     {o.paymentStatus === 'Pending Verification' && (
                                       <button 
                                         onClick={() => handleConfirmPayment(o.id)}
                                         className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-xl transition-all"
                                         title="Confirm Receipt of Funds"
                                       >
                                          <CheckCircle2 size={18} />
                                       </button>
                                     )}
                                  </div>
                               </td>
                               <td className="px-12 py-8 font-black text-[#5C0A1B] text-lg">₦{o.total.toLocaleString()}</td>
                               <td className="px-12 py-8">
                                  <button 
                                    onClick={() => openLogisticsEditor(o)} 
                                    className="p-3 bg-slate-100 text-[#5C0A1B] hover:bg-[#5C0A1B] hover:text-white rounded-2xl transition-all"
                                  >
                                     <ExternalLink size={18} />
                                  </button>
                               </td>
                            </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </div>
           )}

           {/* Logistics Modal */}
           {editingOrder && (
             <div className="animate-fade-up max-w-4xl bg-white p-12 rounded-[4rem] shadow-2xl border border-[#D4AF37]/20 mx-auto">
                <div className="flex justify-between items-center mb-12">
                   <div>
                      <h4 className="text-3xl serif font-bold text-[#5C0A1B]">Logistics Centre</h4>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">Manifest for Order {editingOrder.id}</p>
                   </div>
                   <button onClick={() => setEditingOrder(null)} className="p-4 bg-slate-50 rounded-full hover:bg-slate-100"><X size={24} /></button>
                </div>
                
                <div className="grid md:grid-cols-2 gap-12">
                   <div className="space-y-8">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Shipment Progress</label>
                         <select 
                           value={logisticsForm.status} 
                           onChange={e => setLogisticsForm({...logisticsForm, status: e.target.value as Order['status']})}
                           className="w-full bg-slate-50 border border-slate-100 py-6 px-10 rounded-[2rem] font-bold text-[#5C0A1B] text-lg outline-none focus:ring-4 focus:ring-[#5C0A1B]/5 transition-all appearance-none"
                         >
                            <option value="Processing">⏳ In Processing</option>
                            <option value="Shipped">🚢 Handed to Carrier</option>
                            <option value="Delivered">✅ Delivered to Patron</option>
                            <option value="Cancelled">❌ Order Voided</option>
                         </select>
                      </div>

                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Financial Status</label>
                         <select 
                           value={logisticsForm.paymentStatus} 
                           onChange={e => setLogisticsForm({...logisticsForm, paymentStatus: e.target.value as PaymentStatus})}
                           className="w-full bg-slate-50 border border-slate-100 py-6 px-10 rounded-[2rem] font-bold text-[#5C0A1B] text-lg outline-none focus:ring-4 focus:ring-[#5C0A1B]/5 transition-all appearance-none"
                         >
                            <option value="Unpaid">Unpaid</option>
                            <option value="Pending Verification">Verification Pending</option>
                            <option value="Paid">Confirmed Paid</option>
                            <option value="Refunded">Refunded</option>
                         </select>
                      </div>
                   </div>

                   <div className="space-y-8">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Tracking Information</label>
                         <div className="space-y-4">
                            <input 
                              value={logisticsForm.carrier} 
                              onChange={e => setLogisticsForm({...logisticsForm, carrier: e.target.value})}
                              placeholder="Carrier (e.g. DHL Express)" 
                              className="w-full bg-slate-50 border border-slate-100 py-6 px-10 rounded-[2.5rem] font-bold text-[#5C0A1B] outline-none" 
                            />
                            <input 
                              value={logisticsForm.tracking} 
                              onChange={e => setLogisticsForm({...logisticsForm, tracking: e.target.value})}
                              placeholder="Waybill Tracking Number" 
                              className="w-full bg-slate-50 border border-slate-100 py-6 px-10 rounded-[2.5rem] font-bold text-[#5C0A1B] outline-none" 
                            />
                         </div>
                      </div>
                      
                      <button 
                        onClick={saveOrderLogistics}
                        className="w-full bg-[#5C0A1B] text-white py-8 rounded-[2.5rem] text-[11px] font-black uppercase tracking-[0.4em] shadow-2xl hover:bg-black transition-all hover:scale-[1.02]"
                      >
                         Apply Manifest Updates
                      </button>
                   </div>
                </div>
                
                <div className="mt-12 pt-12 border-t border-slate-50">
                   <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6">Manifested Items</h5>
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {editingOrder.items.map(item => (
                        <div key={item.id} className="flex items-center space-x-4 bg-slate-50 p-4 rounded-3xl border border-slate-100">
                           <img src={item.image} className="w-16 h-16 rounded-2xl object-cover" alt={item.name} />
                           <div>
                              <p className="font-bold text-slate-800 leading-tight">{item.name}</p>
                              <p className="text-[10px] text-[#D4AF37] font-black uppercase tracking-widest">{item.quantity} Unit(s)</p>
                           </div>
                        </div>
                      ))}
                   </div>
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
                      <p className="text-slate-400 text-sm italic serif">Curating {products.length} distinct botanical formulations.</p>
                   </div>
                   <button 
                     onClick={() => setIsAddingProduct(true)}
                     className="bg-[#D4AF37] text-white px-12 py-5 rounded-full text-[10px] font-black uppercase tracking-[0.4em] flex items-center gap-4 shadow-2xl hover:scale-105 transition-all hover:bg-[#C19E33]"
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
                               <button onClick={() => { setEditingProduct(p); setNewProduct({...p}); setProductImageBase64(null); }} className="w-full bg-white text-[#5C0A1B] py-3 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all">Refine Formulation</button>
                               <button onClick={() => deleteProduct(p.id)} className="w-full bg-red-500/90 text-white py-3 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl hover:scale-105 transition-all">Decommission</button>
                            </div>
                         </div>
                         <h5 className="font-black text-slate-900 text-base leading-tight mb-2 group-hover:text-[#5C0A1B] transition-colors line-clamp-1">{p.name}</h5>
                         <div className="flex justify-between items-center mt-auto">
                            <p className="text-lg font-black text-[#D4AF37]">{p.price}</p>
                            <span className={`text-[9px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full border ${p.stock && p.stock < 5 ? 'bg-red-50 text-red-500 border-red-100' : 'bg-slate-50 text-slate-400 border-slate-100'}`}>
                               Stock: {p.stock || 0}
                            </span>
                         </div>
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
                       <label className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 ml-6">Artisan Visual</label>
                       <div 
                         onClick={() => productFormImageRef.current?.click()} 
                         className="aspect-[3/4] bg-slate-50 rounded-[3rem] border-4 border-dashed border-slate-100 flex flex-col items-center justify-center cursor-pointer group hover:bg-slate-100 transition-all overflow-hidden relative shadow-inner"
                       >
                          {(productImageBase64 || editingProduct?.image) ? (
                            <img src={productImageBase64 || editingProduct?.image} className="w-full h-full object-cover transition-transform group-hover:scale-105" alt="Product Preview" />
                          ) : (
                            <div className="text-center p-12 space-y-4">
                               <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto shadow-xl group-hover:scale-110 transition-transform">
                                  <Upload size={32} className="text-slate-300" />
                               </div>
                               <p className="text-sm serif italic text-slate-400">Upload Studio Image</p>
                            </div>
                          )}
                          <input type="file" ref={productFormImageRef} className="hidden" onChange={handleProductFormImage} accept="image/*" />
                       </div>
                    </div>

                    <div className="space-y-8">
                       <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Patron Title</label>
                          <input 
                            value={newProduct.name} 
                            onChange={e => setNewProduct({...newProduct, name: e.target.value})} 
                            className="w-full bg-slate-50 border border-slate-100 py-6 px-10 rounded-3xl font-bold text-xl outline-none focus:ring-4 focus:ring-[#5C0A1B]/5 transition-all text-[#1A1A1A]" 
                            placeholder="e.g. Savannah Rose"
                          />
                       </div>

                       <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-2">
                             <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Essence Class</label>
                             <select 
                               value={newProduct.category} 
                               onChange={e => setNewProduct({...newProduct, category: e.target.value as Category})} 
                               className="w-full bg-slate-50 border border-slate-100 py-6 px-10 rounded-3xl font-bold outline-none appearance-none"
                             >
                                <option value={Category.SKINCARE}>Botanical Skincare</option>
                                <option value={Category.PERFUME}>Artisan Scent</option>
                             </select>
                          </div>
                          <div className="space-y-2">
                             <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Patron Investment (₦)</label>
                             <input 
                               type="number" 
                               value={newProduct.priceValue} 
                               onChange={e => setNewProduct({...newProduct, priceValue: Number(e.target.value)})} 
                               className="w-full bg-slate-50 border border-slate-100 py-6 px-10 rounded-3xl font-bold outline-none" 
                             />
                          </div>
                       </div>

                       <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Stock Availability</label>
                          <input 
                            type="number" 
                            value={newProduct.stock} 
                            onChange={e => setNewProduct({...newProduct, stock: Number(e.target.value)})} 
                            className="w-full bg-slate-50 border border-slate-100 py-6 px-10 rounded-3xl font-bold outline-none" 
                          />
                       </div>

                       <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Narrative Description</label>
                          <textarea 
                            rows={5} 
                            value={newProduct.description} 
                            onChange={e => setNewProduct({...newProduct, description: e.target.value})} 
                            className="w-full bg-slate-50 border border-slate-100 py-8 px-10 rounded-[2.5rem] font-medium serif italic text-lg outline-none resize-none leading-relaxed" 
                            placeholder="Whisper the story of this creation..."
                          />
                       </div>

                       <button 
                         onClick={saveProduct} 
                         className="w-full bg-[#5C0A1B] text-white py-8 rounded-[3rem] text-[11px] font-black uppercase tracking-[0.4em] shadow-2xl hover:bg-black transition-all hover:scale-[1.02]"
                       >
                          Update Digital Catalog
                       </button>
                    </div>
                 </div>
              </div>
           )}

           {/* Design Curation Tab */}
           {activeTab === 'Store Design' && (
              <div className="animate-fade-up space-y-16">
                 <div className="bg-white p-12 md:p-16 rounded-[4rem] shadow-sm border border-slate-100">
                    <div className="flex justify-between items-center mb-12">
                       <h4 className="text-3xl serif font-bold text-[#5C0A1B]">The Glow Gallery</h4>
                       <p className="text-slate-400 serif italic text-lg">Curating the boutique's aesthetic soul.</p>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-10">
                       {galleryImgs.map((img, i) => (
                         <div key={i} className="relative group aspect-square rounded-[3rem] overflow-hidden border-8 border-slate-50 bg-slate-50 shadow-lg group">
                            <img src={img} loading="lazy" className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-1000" alt={`Gallery ${i}`} />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col items-center justify-center">
                               <button 
                                 onClick={() => { setTargetGalleryIdx(i); galleryFileRef.current?.click(); }} 
                                 className="bg-[#D4AF37] text-white p-6 rounded-3xl shadow-2xl hover:scale-110 transition-transform"
                               >
                                  <Upload size={24} />
                               </button>
                            </div>
                         </div>
                       ))}
                    </div>
                    <input type="file" ref={galleryFileRef} onChange={handleGalleryUpload} className="hidden" accept="image/*" />
                 </div>

                 <div className="bg-white p-12 md:p-16 rounded-[4rem] shadow-sm border border-slate-100">
                    <h4 className="text-3xl serif font-bold mb-12 text-[#5C0A1B]">Founder Identity</h4>
                    <div className="flex flex-col lg:flex-row items-center gap-16 text-center lg:text-left">
                       <div className="relative group shrink-0">
                          <img src={founderImg} className="w-64 h-80 rounded-[3rem] object-cover border-[12px] border-white shadow-2xl transition-transform group-hover:scale-105 duration-700" alt="Founder" />
                          <button 
                            onClick={() => fileInputRef.current?.click()} 
                            className="absolute -bottom-6 -right-6 bg-[#5C0A1B] text-white p-6 rounded-[2.5rem] shadow-2xl hover:scale-110 transition-transform"
                          >
                             <Upload size={24} />
                          </button>
                       </div>
                       <div className="space-y-8 flex-1">
                          <h5 className="text-4xl serif italic text-slate-800 leading-tight">"This image is the heartbeat of the heritage section."</h5>
                          <p className="text-slate-500 serif text-xl leading-relaxed max-w-2xl">Ensure the visual represents the poise and botanical integrity of the brand.</p>
                          <input type="file" ref={fileInputRef} onChange={handleFounderUpload} className="hidden" accept="image/*" />
                          <div className="flex gap-6">
                             <button onClick={() => { localStorage.removeItem('brand_founder_image'); setFounderImg(BRAND.founderImage); alert("Reset to default profile."); }} className="text-red-500 text-[10px] font-black uppercase tracking-widest flex items-center gap-3 hover:opacity-70 transition-opacity">
                                <Trash2 size={16} /> Reset to Original
                             </button>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
           )}

           {/* Administration Tab */}
           {activeTab === 'Administration' && (
              <div className="animate-fade-up max-w-4xl space-y-12">
                 <div className="bg-white p-16 rounded-[4rem] shadow-sm border border-slate-100 text-center space-y-10">
                    <div className="w-24 h-24 bg-[#5C0A1B]/5 rounded-3xl flex items-center justify-center mx-auto text-[#5C0A1B]">
                       <ShieldCheck size={48} />
                    </div>
                    <div>
                       <h4 className="text-3xl serif font-bold text-slate-900">Elite Authorization Management</h4>
                       <p className="text-slate-500 serif italic text-xl mt-4">Security protocols for the La Rose Store command vault.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                       <div className="bg-slate-50 p-10 rounded-[3rem] border border-slate-100">
                          <Lock size={24} className="text-[#D4AF37] mb-4" />
                          <h6 className="font-bold text-lg text-slate-900 mb-2">Security Passcode</h6>
                          <p className="text-slate-400 text-sm italic serif">Update the 8-digit access key for this terminal.</p>
                          <button className="mt-6 text-[10px] font-black uppercase tracking-widest text-[#5C0A1B] flex items-center gap-2">Update Key <ChevronRight size={14} /></button>
                       </div>
                       <div className="bg-slate-50 p-10 rounded-[3rem] border border-slate-100">
                          {/* Fixed Activity icon usage */}
                          <Activity size={24} className="text-[#D4AF37] mb-4" />
                          <h6 className="font-bold text-lg text-slate-900 mb-2">Audit Session</h6>
                          <p className="text-slate-400 text-sm italic serif">Review administrative actions and boutique edits.</p>
                          <button className="mt-6 text-[10px] font-black uppercase tracking-widest text-[#5C0A1B] flex items-center gap-2">View Audit <ChevronRight size={14} /></button>
                       </div>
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
