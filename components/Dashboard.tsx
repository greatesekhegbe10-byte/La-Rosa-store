
import React from 'react';
import { Package, Heart, Star, Settings, LogOut, Clock, CheckCircle, Gift, Truck, CreditCard } from 'lucide-react';
import { BRAND } from '../constants';

interface DashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  // Reset to empty as requested
  const mockOrders = [];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8 animate-fade-in">
      <div className="absolute inset-0 bg-[#5C0A1B]/40 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative bg-[#F9F7F2] w-full max-w-6xl h-[85vh] rounded-[3rem] overflow-hidden shadow-2xl flex flex-col md:flex-row border border-[#D4AF37]/10">
        {/* Sidebar */}
        <div className="w-full md:w-80 bg-[#1A1A1A] text-white p-12 flex flex-col">
          <div className="mb-16">
             <h2 className="serif text-3xl font-bold tracking-tight text-[#D4AF37]">{BRAND.name}</h2>
             <p className="text-[10px] uppercase tracking-[0.4em] opacity-40 mt-1 font-black">Customer Sanctuary</p>
          </div>
          
          <nav className="flex-1 space-y-4">
             <button className="flex items-center space-x-4 text-[#D4AF37] w-full text-left font-black text-[11px] uppercase tracking-widest py-4 px-6 bg-white/5 rounded-2xl">
               <Package size={20} />
               <span>Tracking</span>
             </button>
             <button className="flex items-center space-x-4 text-white/40 hover:text-white w-full text-left font-black text-[11px] uppercase tracking-widest py-4 px-6 rounded-2xl transition-all">
               <Heart size={20} />
               <span>Wishlist</span>
             </button>
             <button className="flex items-center space-x-4 text-white/40 hover:text-white w-full text-left font-black text-[11px] uppercase tracking-widest py-4 px-6 rounded-2xl transition-all">
               <Gift size={20} />
               <span>Rewards</span>
             </button>
             <button className="flex items-center space-x-4 text-white/40 hover:text-white w-full text-left font-black text-[11px] uppercase tracking-widest py-4 px-6 rounded-2xl transition-all">
               <Settings size={20} />
               <span>Profile</span>
             </button>
          </nav>
          
          <button onClick={onClose} className="mt-auto flex items-center space-x-4 text-white/20 hover:text-red-400 font-black text-[11px] uppercase tracking-widest transition-colors">
             <LogOut size={20} />
             <span>Exit Portal</span>
          </button>
        </div>
        
        {/* Main Panel */}
        <div className="flex-1 bg-white/40 p-12 overflow-y-auto custom-scrollbar">
           <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-6">
              <div>
                <h1 className="text-4xl serif font-bold text-slate-900">Bienvenue.</h1>
                <p className="text-slate-500 text-lg serif italic">Your botanical legacy is tracked here.</p>
              </div>
              <div className="bg-[#5C0A1B]/5 px-8 py-3 rounded-2xl flex items-center space-x-4 border border-[#5C0A1B]/10 shadow-sm">
                 <Star size={20} className="text-[#D4AF37] fill-[#D4AF37]" />
                 <span className="text-[10px] font-black uppercase tracking-[0.3em] text-[#5C0A1B]">Platinum Patron</span>
              </div>
           </div>
           
           <div className="grid md:grid-cols-3 gap-10 mb-16">
              {[
                { label: 'Invested', val: '₦0', icon: CreditCard },
                { label: 'Active Shipments', val: '0', icon: Truck },
                { label: 'Scent Points', val: '0', icon: Star },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 group hover:shadow-xl transition-all">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{stat.label}</p>
                   <p className="text-4xl serif font-bold text-slate-900">{stat.val}</p>
                </div>
              ))}
           </div>
           
           <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-10 border-b border-slate-50 bg-slate-50/20">
                 <h3 className="font-black text-slate-800 text-[11px] uppercase tracking-[0.3em]">Live Shipment Tracking</h3>
              </div>
              <div className="p-20 flex flex-col items-center justify-center text-center opacity-30">
                 <Clock size={48} className="mb-4" />
                 <p className="serif text-xl">No active shipments at this time.</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
