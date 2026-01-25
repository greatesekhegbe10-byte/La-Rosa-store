
import React, { useState } from 'react';
/* Added ShoppingBag to imports */
import { X, Trash2, Plus, Minus, MessageCircle, CreditCard, ShieldCheck, CheckCircle2, ShoppingBag } from 'lucide-react';
import { CartItem, Order, PaymentStatus } from '../types';
import { BRAND, getOrders } from '../constants';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
}

const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose, items, onUpdateQuantity, onRemove }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const total = items.reduce((sum, item) => sum + (item.priceValue * item.quantity), 0);

  const formatPrice = (val: number) => `₦${val.toLocaleString()}`;

  const createOrder = (paymentStatus: PaymentStatus = 'Unpaid') => {
    const orders = getOrders();
    const user = JSON.parse(localStorage.getItem('lr_user') || '{}');
    const newOrder: Order = {
      id: "LR-" + Math.random().toString(36).substr(2, 9).toUpperCase(),
      customerName: user.name || "Guest Patron",
      customerEmail: user.email || "guest@example.com",
      date: new Date().toLocaleDateString(),
      total: total,
      status: 'Processing',
      paymentStatus: paymentStatus,
      items: [...items]
    };
    const updatedOrders = [newOrder, ...orders];
    localStorage.setItem('lr_orders', JSON.stringify(updatedOrders));
    return newOrder;
  };

  const handleWhatsAppCheckout = () => {
    const order = createOrder('Unpaid');
    const itemSummary = items.map(i => `- ${i.name} (x${i.quantity}): ${formatPrice(i.priceValue * i.quantity)}`).join('\n');
    const message = `Hello Rhoda! I would like to place an order at La Rose Store (Order ID: ${order.id}):\n\n${itemSummary}\n\nTotal: ${formatPrice(total)}\n\nI will send my proof of payment shortly.`;
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${BRAND.phone}?text=${encoded}`, '_blank');
    onClose();
  };

  const handleFlutterwaveCheckout = () => {
    setIsProcessing(true);
    
    // Simulate payment logic for the demo
    setTimeout(() => {
      // @ts-ignore
      if (window.FlutterwaveCheckout) {
        // @ts-ignore
        window.FlutterwaveCheckout({
          public_key: BRAND.payment.flutterwaveKey,
          tx_ref: "LR-" + Date.now(),
          amount: total,
          currency: "NGN",
          payment_options: "card, banktransfer, ussd",
          customer: {
            email: BRAND.email,
            phone_number: BRAND.displayPhone,
            name: "La Rose Valued Guest",
          },
          customizations: {
            title: "La Rose Store",
            description: "Payment for botanical products",
            logo: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100",
          },
          callback: function(data: any) {
             createOrder('Pending Verification');
             setIsProcessing(false);
             setIsSuccess(true);
             setTimeout(() => {
               setIsSuccess(false);
               onClose();
               // Clear cart locally is handled by parent if needed, but here we just close
             }, 3000);
          },
          onclose: function() {
             setIsProcessing(false);
          }
        });
      } else {
        // Mock success if Flutterwave script didn't load for some reason in this sandbox
        createOrder('Pending Verification');
        setIsProcessing(false);
        setIsSuccess(true);
        setTimeout(() => {
          setIsSuccess(false);
          onClose();
        }, 3000);
      }
    }, 1000);
  };

  if (isSuccess) {
    return (
      <div className={`fixed inset-0 z-[200] flex items-center justify-center p-6 animate-fade-in`}>
        <div className="absolute inset-0 bg-white/90 backdrop-blur-xl" />
        <div className="relative text-center space-y-6 max-w-sm">
          <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-2xl animate-bounce">
            <CheckCircle2 size={48} />
          </div>
          <h2 className="text-3xl serif font-bold text-[#5C0A1B]">Payment Initiated</h2>
          <p className="text-slate-500 serif italic leading-relaxed">
            Your payment is being verified by Rhoda. Your artisan items are now reserved for you.
          </p>
          <div className="pt-6">
            <div className="h-1 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-[#D4AF37] animate-[shimmer_3s_linear_infinite]" style={{ width: '100%' }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-[101] shadow-2xl transition-transform duration-500 ease-in-out transform ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="p-6 md:p-10 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-2xl serif font-bold text-[#5C0A1B]">Your Selection</h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-6 custom-scrollbar">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-30">
                <ShoppingBag size={64} className="text-[#5C0A1B]" />
                <p className="serif text-xl">Your botanical bag is empty.</p>
                <button onClick={onClose} className="text-[#D4AF37] font-black uppercase tracking-[0.3em] text-[10px] underline underline-offset-8">Browse Boutique</button>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="flex space-x-6 border-b border-slate-50 pb-8 last:border-0">
                  <div className="w-24 h-32 bg-slate-100 rounded-2xl overflow-hidden shrink-0 shadow-md border border-slate-100">
                    <img src={item.image} alt={item.name} loading="lazy" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-slate-800 text-base leading-tight">{item.name}</h3>
                      <button onClick={() => onRemove(item.id)} className="text-slate-300 hover:text-red-500 p-1">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <p className="text-[10px] text-[#D4AF37] font-black uppercase tracking-widest">{item.category}</p>
                    <div className="flex justify-between items-center pt-4">
                      <div className="flex items-center space-x-4 border border-slate-100 rounded-full px-4 py-2 bg-slate-50">
                        <button onClick={() => onUpdateQuantity(item.id, -1)} className="hover:text-[#5C0A1B]"><Minus size={14} /></button>
                        <span className="text-sm font-black w-6 text-center">{item.quantity}</span>
                        <button onClick={() => onUpdateQuantity(item.id, 1)} className="hover:text-[#5C0A1B]"><Plus size={14} /></button>
                      </div>
                      <span className="font-black text-[#5C0A1B] text-base">{formatPrice(item.priceValue * item.quantity)}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {items.length > 0 && (
            <div className="p-8 md:p-10 bg-white border-t border-slate-100 space-y-6 shadow-[0_-20px_40px_rgba(0,0,0,0.02)]">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 font-black uppercase tracking-[0.4em] text-[10px]">Total Investment</span>
                <span className="text-3xl serif font-bold text-[#5C0A1B]">{formatPrice(total)}</span>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                <button 
                  onClick={handleFlutterwaveCheckout}
                  disabled={isProcessing}
                  className="w-full bg-[#1A1A1A] text-white py-6 rounded-3xl flex items-center justify-center space-x-3 hover:bg-black transition-all shadow-xl active:scale-95 disabled:opacity-50"
                >
                  <CreditCard size={20} />
                  <span className="font-black uppercase tracking-[0.3em] text-[11px]">Pay Online (Secured)</span>
                </button>
                <button 
                  onClick={handleWhatsAppCheckout}
                  className="w-full border-2 border-[#5C0A1B] text-[#5C0A1B] py-6 rounded-3xl flex items-center justify-center space-x-3 hover:bg-[#5C0A1B] hover:text-white transition-all shadow-sm active:scale-95"
                >
                  <MessageCircle size={20} />
                  <span className="font-black uppercase tracking-[0.3em] text-[11px]">WhatsApp Concierge</span>
                </button>
              </div>

              <div className="flex items-center justify-center space-x-3 text-[9px] text-slate-400 font-black uppercase tracking-widest pt-2">
                <ShieldCheck size={16} className="text-emerald-500" />
                <span>Encrypted Transaction Portal</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CartDrawer;
