
import React, { useState } from 'react';
import { Product, Review } from '../types';
import { X, ShoppingBag, Star, ShieldCheck, Heart, MessageCircle, ArrowRight, StarHalf } from 'lucide-react';

interface ProductModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (p: Product) => void;
  allProducts: Product[];
}

const ProductModal: React.FC<ProductModalProps> = ({ product, isOpen, onClose, onAddToCart, allProducts }) => {
  const [activeImg, setActiveImg] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);

  if (!isOpen || !product) return null;

  const related = allProducts
    .filter(p => p.id !== product.id && p.category === product.category)
    .slice(0, 3);

  const averageRating = product.reviews?.length 
    ? product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length 
    : 0;

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    alert("Thank you! Rhoda will review your feedback shortly.");
    setReviewText('');
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 md:p-10 animate-fade-in">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xl" onClick={onClose} />
      
      <div className="relative bg-[#FDF5E6] w-full max-w-7xl h-full md:h-auto md:max-h-[90vh] rounded-[2rem] md:rounded-[4rem] overflow-hidden shadow-2xl flex flex-col md:flex-row border border-[#D4AF37]/20">
        <button onClick={onClose} className="absolute top-6 right-6 md:top-10 md:right-10 z-50 p-4 bg-white/20 hover:bg-white/40 text-white rounded-full transition-all">
           <X size={24} />
        </button>

        {/* Gallery Section */}
        <div className="w-full md:w-1/2 h-80 md:h-auto relative bg-slate-100 shrink-0">
           <img src={product.image} className="w-full h-full object-cover" alt={product.name} />
           <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
           <div className="absolute bottom-10 left-10 space-y-2">
              <span className="text-[10px] font-black text-white/60 uppercase tracking-[0.5em]">The Essence of</span>
              <h2 className="text-4xl md:text-6xl text-white Cormorant Garamond font-bold italic">{product.name}</h2>
           </div>
        </div>

        {/* Info Section */}
        <div className="flex-1 overflow-y-auto p-8 md:p-16 space-y-12 custom-scrollbar bg-white/50 backdrop-blur-md">
           <div className="space-y-6">
              <div className="flex justify-between items-start">
                 <div className="flex items-center space-x-4">
                    <span className="px-6 py-2 bg-[#5C0A1B] text-white text-[9px] font-black uppercase tracking-widest rounded-full">{product.category}</span>
                    <div className="flex text-[#D4AF37]">
                       {[...Array(5)].map((_, i) => (
                          <Star key={i} size={14} className={i < Math.floor(averageRating) ? 'fill-[#D4AF37]' : ''} />
                       ))}
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold">({product.reviews?.length || 0} reviews)</span>
                 </div>
                 <p className="text-4xl Cormorant Garamond font-black text-[#5C0A1B]">{product.price}</p>
              </div>

              <div className="space-y-4">
                 <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#D4AF37]">Philosophie du Produit</h4>
                 {/* Updated to dangerouslySetInnerHTML to support rich text from Admin Portal */}
                 <div 
                   className="text-xl serif italic text-[#5C0A1B]/80 leading-relaxed rich-text-content" 
                   dangerouslySetInnerHTML={{ __html: product.description }}
                 />
              </div>
           </div>

           <div className="grid md:grid-cols-2 gap-10">
              <div className="space-y-4">
                 <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#D4AF37]">Artisan Composition</h5>
                 <div className="flex flex-wrap gap-2">
                    {(product.notes || product.benefits)?.map((item, i) => (
                       <span key={i} className="px-5 py-2 bg-white rounded-xl text-xs font-bold text-[#5C0A1B] border border-[#5C0A1B]/5">{item}</span>
                    ))}
                 </div>
              </div>
              <div className="bg-[#5C0A1B]/5 p-6 rounded-[2rem] border border-[#5C0A1B]/10 flex flex-col justify-center">
                 <div className="flex items-center space-x-3 text-[#5C0A1B] mb-2">
                    <ShieldCheck size={18} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Purity Check</span>
                 </div>
                 <p className="text-sm italic serif opacity-60">"Formulated without sulfates, parabens, or synthetic dyes. 100% botanical."</p>
              </div>
           </div>

           <button 
              onClick={() => { onAddToCart(product); onClose(); }}
              className="w-full bg-[#5C0A1B] text-white py-6 rounded-[2.5rem] flex items-center justify-center space-x-4 shadow-2xl hover:bg-black hover:scale-[1.02] transition-all duration-500"
           >
              <ShoppingBag size={20} />
              <span className="text-[11px] font-black uppercase tracking-[0.4em]">Acquire This Piece</span>
           </button>

           {/* Feedback Section */}
           <div className="pt-12 border-t border-[#5C0A1B]/10 space-y-8">
              <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-[#5C0A1B]">The Glow Experience</h4>
              <div className="space-y-6">
                 {product.reviews?.length ? product.reviews.map(r => (
                    <div key={r.id} className="bg-white p-6 rounded-3xl border border-slate-50 space-y-2">
                       <div className="flex justify-between items-center">
                          <span className="font-bold text-sm text-[#1A1A1A]">{r.userName}</span>
                          <span className="text-[10px] text-slate-400">{r.date}</span>
                       </div>
                       <div className="flex text-[#D4AF37] scale-75 origin-left">
                          {[...Array(5)].map((_, i) => <Star key={i} size={14} className={i < r.rating ? 'fill-[#D4AF37]' : ''} />)}
                       </div>
                       <p className="text-sm serif italic opacity-70">"{r.comment}"</p>
                    </div>
                 )) : (
                    <p className="text-sm italic opacity-40">No reviews yet. Be the first to share your glow.</p>
                 )}
              </div>
              
              <form onSubmit={handleReviewSubmit} className="space-y-4 pt-4">
                 <div className="flex items-center space-x-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase">Your Rating:</span>
                    <div className="flex gap-1">
                       {[1,2,3,4,5].map(v => (
                          <button key={v} type="button" onClick={() => setRating(v)} className={`p-1 transition-colors ${rating >= v ? 'text-[#D4AF37]' : 'text-slate-200'}`}>
                             <Star size={20} className={rating >= v ? 'fill-[#D4AF37]' : ''} />
                          </button>
                       ))}
                    </div>
                 </div>
                 <textarea 
                    value={reviewText}
                    onChange={e => setReviewText(e.target.value)}
                    placeholder="Describe your botanical journey..."
                    className="w-full bg-white border border-slate-100 rounded-2xl p-6 text-sm italic serif focus:ring-2 focus:ring-[#D4AF37] outline-none"
                    rows={3}
                 />
                 <button className="text-[9px] font-black uppercase tracking-widest text-[#5C0A1B] flex items-center gap-2 hover:translate-x-2 transition-transform">
                    Submit Feedback <ArrowRight size={14} />
                 </button>
              </form>
           </div>

           {/* Related Products */}
           <div className="pt-12 border-t border-[#5C0A1B]/10 space-y-8 pb-10">
              <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-[#5C0A1B]">Complimentary Curations</h4>
              <div className="grid grid-cols-3 gap-6">
                 {related.map(r => (
                    <div key={r.id} className="group cursor-pointer" onClick={() => setActiveImg(0)}>
                       <div className="aspect-square rounded-2xl overflow-hidden mb-3 bg-slate-100 border border-slate-50">
                          <img src={r.image} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt={r.name} />
                       </div>
                       <h5 className="text-[10px] font-black uppercase tracking-widest line-clamp-1">{r.name}</h5>
                       <p className="text-[10px] text-[#D4AF37] font-bold">{r.price}</p>
                    </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;
