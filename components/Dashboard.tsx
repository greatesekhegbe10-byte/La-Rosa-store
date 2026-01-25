
import React, { useState, useEffect } from 'react';
import { Package, Heart, Star, Settings, LogOut, Clock, CheckCircle, Gift, Truck, CreditCard, ShoppingBag, ChevronRight, MapPin } from 'lucide-react';
import { BRAND, getOrders } from '../constants';
import { Order, User } from '../types';

interface DashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ isOpen, onClose }) => {
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    if (isOpen) {
      const user = JSON.parse(localStorage.getItem('lr_user') || 'null');
      setCurrentUser(user);
      if (user) {
        const allOrders = getOrders();
        setUserOrders(allOrders.filter(o => o.customerEmail === user.email));
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8 animate-fade-in">
      <div className="absolute inset-0 bg-[#5C0A1B]/40 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative bg-[#F9F7F2] w-full max-w-6xl h-[85vh] rounded-[3rem] overflow-hidden shadow-2xl flex flex-col md:flex-row border border-[#D4AF37]/10">
        {/* Sidebar */}
        <div className="w-full md:w-80 bg-[#1A1A1A] text-white p-8 md:p-12 flex flex-col shrink-0">
          <div className="mb-12">
             <h2 className="serif text-3xl font-bold tracking-tight text-[#D4AF37]">{BRAND.name}</h2>
             <p className="text-[10px] uppercase tracking-[0.4em] opacity-40 mt-1 font-black">Patron Sanctuary</p>
          </div>
          
          <nav className="flex-1 space-y-4">
             <button className="flex items-center space-x-4 text-[#D4AF37] w-full text-left font-black text-[11px] uppercase tracking-widest py-4 px-6 bg-white/5 rounded-2xl">
               <Package size={20} />
               <span>My Orders</span>
             </button>
             <button className="flex items-center space-x-4 text-white/40 hover:text-white w-full text-left font-black text-[11px] uppercase tracking-widest py-4 px-6 rounded-2xl transition-all">
               <MapPin size={20} />
               <span>Addresses</span>
             </button>
             <button className="flex items-center space-x-4 text-white/40 hover:text-white w-full text-left font-black text-[11px] uppercase tracking-widest py-4 px-6 rounded-2xl transition-all">
               <Settings size={20} />
               <span>Account</span>
             </button>
          </nav>
          
          <button onClick={onClose} className="mt-auto flex items-center space-x-4 text-white/20 hover:text-red-400 font-black text-[11px] uppercase tracking-widest transition-colors">
             <LogOut size={20} />
             <span>Exit Portal</span>
          </button>
        </div>
        
        {/* Main Panel */}
        <div className="flex-1 bg-white/40 p-6 md:p-12 overflow-y-auto custom-scrollbar">
           <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
              <div>
                <h1 className="text-4xl serif font-bold text-slate-900">Bienvenue, {currentUser?.name?.split(' ')[0] || 'Patron'}.</h1>
                <p className="text-slate-500 text-lg serif italic">Review your artisan history and track your glow.</p>
              </div>
              <div className="bg-[#5C0A1B]/5 px-8 py-3 rounded-2xl flex items-center space-x-4 border border-[#5C0A1B]/10">
                 <Star size={20} className="text-[#D4AF37] fill-[#D4AF37]" />
                 <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#5C0A1B]">Verified Guest</span>
              </div>
           </div>
           
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Selection Value</p>
                 <p className="text-3xl serif font-bold text-slate-900">₦{userOrders.reduce((s,o)=>s+o.total, 0).toLocaleString()}</p>
              </div>
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Active Shipments</p>
                 <p className="text-3xl serif font-bold text-slate-900">{userOrders.filter(o=>o.status==='Shipped').length}</p>
              </div>
           </div>
           
           <div className="space-y-6">
              <h3 className="font-black text-slate-800 text-[11px] uppercase tracking-[0.3em] ml-2">Recent Botanical Orders</h3>
              
              {userOrders.length === 0 ? (
                <div className="bg-white rounded-[2.5rem] p-16 flex flex-col items-center justify-center text-center space-y-6 border border-slate-100">
                   <ShoppingBag size={48} className="text-slate-100" />
                   <p className="serif text-xl text-slate-400 italic">You haven't added any botanicals to your legacy yet.</p>
                   <button onClick={onClose} className="bg-[#5C0A1B] text-white px-10 py-4 rounded-full text-[10px] font-black uppercase tracking-widest">Shop Boutique</button>
                </div>
              ) : (
                userOrders.map(order => (
                  <div key={order.id} className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 space-y-6">
                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                       <div className="space-y-1">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Order ID</p>
                          <h4 className="text-xl serif font-bold text-slate-900">{order.id}</h4>
                       </div>
                       <div className="flex gap-4">
                          <span className={`px-6 py-2 rounded-full text-[9px] font-black uppercase tracking-widest ${order.status === 'Processing' ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'}`}>
                             {order.status}
                          </span>
                       </div>
                    </div>
                    
                    <div className="pt-6 border-t border-slate-50 flex flex-col md:flex-row justify-between gap-8">
                       <div className="flex-1 space-y-4">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Items</p>
                          <div className="flex flex-wrap gap-3">
                             {order.items.map(item => (
                               <div key={item.id} className="flex items-center space-x-3 bg-slate-50 px-4 py-2 rounded-xl">
                                  <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0">
                                     <img src={item.image} className="w-full h-full object-cover" />
                                  </div>
                                  <span className="text-[10px] font-bold text-slate-800">{item.name} x{item.quantity}</span>
                               </div>
                             ))}
                          </div>
                       </div>
                       
                       {order.status === 'Shipped' && order.trackingNumber && (
                         <div className="w-full md:w-1/3 bg-[#5C0A1B]/5 p-6 rounded-3xl space-y-3">
                            <div className="flex items-center space-x-3 text-[#5C0A1B]">
                               <Truck size={18} />
                               <span className="text-[10px] font-black uppercase tracking-widest">Live Tracking</span>
                            </div>
                            <p className="text-sm font-bold text-slate-900">Carrier: {order.carrier}</p>
                            <p className="text-xs text-slate-500 font-bold">ID: {order.trackingNumber}</p>
                            <button className="text-[9px] font-black uppercase text-[#5C0A1B] underline underline-offset-4">Track Delivery</button>
                         </div>
                       )}
                    </div>
                  </div>
                ))
              )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
