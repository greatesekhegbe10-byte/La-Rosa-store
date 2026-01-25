
import React from 'react';
import { X, Trash2, Plus, Minus, MessageCircle, CreditCard, ShieldCheck } from 'lucide-react';
import { CartItem, Order } from '../types';
import { BRAND, getOrders } from '../constants';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
}

const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose, items, onUpdateQuantity, onRemove }) => {
  const total = items.reduce((sum, item) => sum + (item.priceValue * item.quantity), 0);

  const formatPrice = (val: number) => `₦${val.toLocaleString()}`;

  const createOrder = () => {
    const orders = getOrders();
    const user = JSON.parse(localStorage.getItem('lr_user') || '{}');
    const newOrder: Order = {
      id: "LR-" + Math.random().toString(36).substr(2, 9).toUpperCase(),
      customerName: user.name || "Guest Patron",
      customerEmail: user.email || "guest@example.com",
      date: new Date().toLocaleDateString(),
      total: total,
      status: 'Processing',
      items: [...items]
    };
    const updatedOrders = [newOrder, ...orders];
    localStorage.setItem('lr_orders', JSON.stringify(updatedOrders));
    return newOrder;
  };

  const handleWhatsAppCheckout = () => {
    const order = createOrder();
    const itemSummary = items.map(i => `- ${i.name} (x${i.quantity}): ${formatPrice(i.priceValue * i.quantity)}`).join('\n');
    const message = `Hello Rhoda! I would like to place an order at La Rose Store (Order ID: ${order.id}):\n\n${itemSummary}\n\nTotal: ${formatPrice(total)}\n\nPlease confirm my order.`;
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${BRAND.phone}?text=${encoded}`, '_blank');
  };

  const handleFlutterwaveCheckout = () => {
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
           createOrder();
           console.log("Payment successful", data);
           alert("Thank you! Rhoda will be notified of your payment.");
           onClose();
        },
        onclose: function() {
           console.log("Payment window closed");
        }
      });
    } else {
      alert("Payment system is loading. Please try again in 5 seconds.");
    }
  };

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-[101] shadow-2xl transition-transform duration-500 ease-in-out transform ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h2 className="text-xl serif font-bold text-rose-900">Your Selection</h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
              <X size={24} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
                <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center">
                  <Plus size={32} className="text-rose-900" />
                </div>
                <p className="serif text-lg">Your bag is empty.</p>
                <button onClick={onClose} className="text-rose-900 font-bold uppercase tracking-widest text-xs underline">Discover the Glow</button>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="flex space-x-4 border-b border-slate-50 pb-6">
                  <div className="w-20 h-24 bg-slate-100 rounded-lg overflow-hidden shrink-0 shadow-sm border border-slate-100">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-slate-800 text-sm">{item.name}</h3>
                      <button onClick={() => onRemove(item.id)} className="text-slate-300 hover:text-red-500">
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <p className="text-xs text-slate-400">{item.category}</p>
                    <div className="flex justify-between items-center pt-2">
                      <div className="flex items-center space-x-3 border border-slate-200 rounded-full px-2 py-1">
                        <button onClick={() => onUpdateQuantity(item.id, -1)} className="hover:text-rose-600"><Minus size={12} /></button>
                        <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                        <button onClick={() => onUpdateQuantity(item.id, 1)} className="hover:text-rose-600"><Plus size={12} /></button>
                      </div>
                      <span className="font-bold text-rose-900 text-sm">{formatPrice(item.priceValue * item.quantity)}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {items.length > 0 && (
            <div className="p-6 bg-slate-50 border-t border-slate-100 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium uppercase tracking-widest text-[10px]">Total</span>
                <span className="text-xl serif font-bold text-rose-900">{formatPrice(total)}</span>
              </div>
              
              <div className="grid grid-cols-1 gap-3">
                <button 
                  onClick={handleFlutterwaveCheckout}
                  className="w-full bg-slate-900 text-white py-4 rounded-full flex items-center justify-center space-x-2 hover:bg-slate-800 transition-all shadow-xl active:scale-95"
                >
                  <CreditCard size={18} />
                  <span className="font-bold uppercase tracking-widest text-[11px]">Pay via Card</span>
                </button>
                <button 
                  onClick={handleWhatsAppCheckout}
                  className="w-full bg-rose-900 text-white py-4 rounded-full flex items-center justify-center space-x-2 hover:bg-rose-800 transition-all shadow-xl active:scale-95"
                >
                  <MessageCircle size={18} />
                  <span className="font-bold uppercase tracking-widest text-[11px]">WhatsApp Order</span>
                </button>
              </div>

              <div className="flex items-center justify-center space-x-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest pt-2">
                <ShieldCheck size={14} className="text-green-500" />
                <span>Secure SSL Checkout</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CartDrawer;
