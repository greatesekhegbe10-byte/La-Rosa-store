
import React, { useState, useEffect } from 'react';
import { Product, Category } from '../types';
import { ShoppingBag, Star, Tag, Check, Eye, AlertCircle } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onViewDetails }) => {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const fallbackImage = "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80";

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsAdding(true);
    onAddToCart(product);
    setTimeout(() => setIsAdding(false), 2000);
  };

  return (
    <div 
      className="group relative flex flex-col h-full animate-fade-up cursor-pointer"
      onClick={() => onViewDetails(product)}
    >
      <div className="relative aspect-[3/4] overflow-hidden rounded-[2rem] md:rounded-[3rem] bg-[#f9f7f2] mb-6 md:mb-10 transition-all duration-700 group-hover:shadow-[0_40px_80px_-20px_rgba(92,10,27,0.3)] border border-[#5C0A1B]/5">
        {/* Shimmer Effect while loading */}
        {!imgLoaded && !imgError && (
          <div className="absolute inset-0 img-skeleton z-10" />
        )}
        
        {/* Lazy Loading with native loading="lazy" */}
        <img 
          src={imgError ? fallbackImage : product.image} 
          alt={product.name}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover transition-transform duration-[2000ms] group-hover:scale-110 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
        
        {imgError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100 text-slate-400 p-4 text-center">
            <AlertCircle size={24} className="mb-2 opacity-50" />
            <span className="text-[8px] font-black uppercase tracking-widest">Image unavailable</span>
          </div>
        )}
        
        <div className="absolute inset-0 bg-gradient-to-t from-[#5C0A1B]/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-700" />
        
        <div className="absolute top-4 left-4 md:top-8 md:left-8 flex flex-col gap-2">
          <span className="bg-white/95 backdrop-blur-3xl text-[#5C0A1B] text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.4em] px-3 md:px-5 py-1.5 md:py-2.5 rounded-full shadow-lg border border-[#D4AF37]/30">
            {product.category}
          </span>
          {product.stock !== undefined && product.stock < 10 && (
            <span className="bg-red-500 text-white text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1.5 rounded-full shadow-lg">
              Low Stock
            </span>
          )}
        </div>

        <div className="absolute bottom-6 left-6 right-6 md:bottom-10 md:left-10 md:right-10 translate-y-20 group-hover:translate-y-0 transition-all duration-700 ease-out z-20 flex flex-col gap-3">
          <button 
            className="w-full bg-white text-[#5C0A1B] py-4 rounded-full flex items-center justify-center space-x-3 text-[9px] font-black uppercase tracking-widest shadow-2xl transition-all hover:bg-[#D4AF37] hover:text-white"
          >
            <Eye size={16} />
            <span>Discover More</span>
          </button>
          <button 
            onClick={handleAdd}
            disabled={isAdding}
            className={`w-full ${isAdding ? 'bg-[#D4AF37]' : 'bg-[#5C0A1B]'} text-white py-4 rounded-full flex items-center justify-center space-x-3 text-[9px] font-black uppercase tracking-widest shadow-2xl transition-all duration-500 active:scale-95`}
          >
            {isAdding ? (
              <>
                <Check size={16} />
                <span>Bagged</span>
              </>
            ) : (
              <>
                <ShoppingBag size={16} />
                <span>Secure Product</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="space-y-4 px-2 flex-grow flex flex-col">
        <div className="flex flex-col md:flex-row justify-between items-baseline gap-1">
          <h3 className="text-2xl Cormorant Garamond font-black text-[#1A1A1A] group-hover:text-[#5C0A1B] transition-colors duration-500 leading-tight">{product.name}</h3>
          <span className="text-[#5C0A1B] font-black tracking-tight text-lg Cormorant Garamond whitespace-nowrap">{product.price}</span>
        </div>
        
        <p className="text-base text-[#5C0A1B]/60 line-clamp-2 font-light Cormorant Garamond italic leading-relaxed">{product.description}</p>
        
        <div className="flex flex-wrap gap-2 mt-auto">
          {product.category === Category.PERFUME ? (
            product.notes?.slice(0, 2).map((note, i) => (
              <span key={i} className="text-[8px] text-[#D4AF37] font-black uppercase tracking-[0.2em] flex items-center bg-[#5C0A1B]/5 px-4 py-1.5 rounded-full border border-[#D4AF37]/10">
                <Star size={10} className="mr-2 fill-[#D4AF37]" />
                {note}
              </span>
            ))
          ) : (
            product.benefits?.slice(0, 2).map((benefit, i) => (
              <span key={i} className="text-[8px] text-[#D4AF37] font-black uppercase tracking-[0.2em] flex items-center bg-[#5C0A1B]/5 px-4 py-1.5 rounded-full border border-[#D4AF37]/10">
                <Tag size={10} className="mr-2 fill-[#D4AF37]" />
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
