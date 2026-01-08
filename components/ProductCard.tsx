
import React, { useState } from 'react';
import { Product, Category } from '../types';
import { ShoppingBag, Star, Tag, Check, Loader2 } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const fallbackImage = "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80";

  const handleAdd = () => {
    setIsAdding(true);
    onAddToCart(product);
    setTimeout(() => setIsAdding(false), 2000);
  };

  return (
    <div className="group relative flex flex-col h-full animate-fade-up">
      <div className="relative aspect-[3/4] overflow-hidden rounded-[3rem] bg-[#f9f7f2] mb-10 transition-all duration-700 group-hover:shadow-[0_50px_100px_-25px_rgba(92,10,27,0.35)] border border-[#5C0A1B]/5">
        {!imgLoaded && !imgError && (
          <div className="absolute inset-0 img-skeleton z-10" />
        )}
        
        <img 
          src={imgError ? fallbackImage : product.image} 
          alt={product.name}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover transition-transform duration-[2000ms] group-hover:scale-115 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-[#5C0A1B]/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-700" />
        
        <div className="absolute top-8 left-8">
          <span className="bg-white/95 backdrop-blur-3xl text-[#5C0A1B] text-[10px] font-black uppercase tracking-[0.4em] px-5 py-2.5 rounded-full shadow-2xl border border-[#D4AF37]/30">
            {product.category}
          </span>
        </div>

        <div className="absolute bottom-10 left-10 right-10 translate-y-16 group-hover:translate-y-0 transition-all duration-700 ease-out z-20">
          <button 
            onClick={handleAdd}
            disabled={isAdding}
            className={`w-full ${isAdding ? 'bg-[#D4AF37]' : 'bg-white'} text-[#5C0A1B] py-6 rounded-full flex items-center justify-center space-x-4 text-[11px] font-black uppercase tracking-[0.3em] shadow-2xl transition-all duration-500 active:scale-95 hover:scale-105`}
          >
            {isAdding ? (
              <>
                <Check size={20} className="animate-in zoom-in" />
                <span className="animate-in slide-in-from-bottom">Bagged</span>
              </>
            ) : (
              <>
                <ShoppingBag size={20} />
                <span>Secure Product</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="space-y-6 px-4 flex-grow flex flex-col">
        <div className="flex justify-between items-baseline gap-4">
          <h3 className="text-3xl Cormorant Garamond font-black text-[#1A1A1A] group-hover:text-[#5C0A1B] transition-colors duration-500 leading-tight">{product.name}</h3>
          <span className="text-[#5C0A1B] font-black tracking-tight text-xl Cormorant Garamond whitespace-nowrap shrink-0">{product.price}</span>
        </div>
        
        <p className="text-lg text-[#5C0A1B]/60 line-clamp-2 font-light Cormorant Garamond italic leading-relaxed">{product.description}</p>
        
        <div className="flex flex-wrap gap-4 pt-4 mt-auto">
          {product.category === Category.PERFUME ? (
            product.notes?.slice(0, 3).map((note, i) => (
              <span key={i} className="text-[10px] text-[#D4AF37] font-black uppercase tracking-[0.3em] flex items-center bg-[#5C0A1B]/5 px-5 py-2 rounded-full border border-[#D4AF37]/10">
                <Star size={11} className="mr-2.5 fill-[#D4AF37]" />
                {note}
              </span>
            ))
          ) : (
            product.benefits?.slice(0, 3).map((benefit, i) => (
              <span key={i} className="text-[10px] text-[#D4AF37] font-black uppercase tracking-[0.3em] flex items-center bg-[#5C0A1B]/5 px-5 py-2 rounded-full border border-[#D4AF37]/10">
                <Tag size={11} className="mr-2.5 fill-[#D4AF37]" />
                {benefit}
              </span>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
