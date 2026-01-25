
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { ChatMessage } from '../types';
import { BRAND, PRODUCTS } from '../constants';
import { Send, Sparkles, Bot, RefreshCw, MessageCircle } from 'lucide-react';

const AISkincareAdvisor: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const generateWhatsAppLink = (productName: string) => {
    const text = `Hello Rhoda! I'm speaking with your AI Concierge about the "${productName}" from the new Omaness catalog. I'd like to proceed with an order. Can you help me?`;
    return `https://wa.me/${BRAND.phone}?text=${encodeURIComponent(text)}`;
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
      
      const siteContext = `
        BRAND NAME: ${BRAND.name} (Exclusive distributor of Omaness Skinfood)
        FOUNDER: ${BRAND.founder}
        LOCATION: ${BRAND.location}
        PAYMENT: Opay ${BRAND.payment.accountNumber}
        OMANESS CATALOG:
        ${PRODUCTS.map(p => `- ${p.name}: ${p.description} (${p.price}). Use for: ${p.benefits?.join(', ') || 'General glow'}`).join('\n')}
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [...messages, { role: 'user', text: userMessage }].map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
        })),
        config: {
          systemInstruction: `You are the La Rose Store AI Curator.
          TONE: Elite, botanical, warm, West-African heritage focus.
          CONTEXT: You represent Rhoda. We offer both luxury perfumes and the complete Omaness Skinfood line.
          
          GUIDELINES:
          1. If users ask for a recommendation (e.g., for dry skin, oily skin), use the catalog to suggest specific items like "3-in-1 Body Batter" or "Neem Toner".
          2. Always mention Rhoda personally handles orders via WhatsApp.
          3. Mention shipping is available nationwide.
          4. When users mention a product, the system will offer them a WhatsApp link automatically.`,
        }
      });

      const aiText = response.text || "I apologize, my link to the boutique is momentarily faint. How else may I assist you?";
      setMessages(prev => [...prev, { role: 'model', text: aiText }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "Forgive me, an artisan error occurred. Please reach Rhoda directly on WhatsApp." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
      <div className="space-y-8 md:space-y-12 text-white text-center lg:text-left">
        <div className="inline-flex items-center space-x-3 bg-rose-500/20 text-rose-300 px-6 py-2 rounded-full text-[10px] md:text-xs font-black tracking-[0.3em] md:tracking-[0.4em] uppercase border border-rose-500/30">
          <Sparkles size={16} />
          <span>Rhoda's AI Curator</span>
        </div>
        <h2 className="text-5xl md:text-6xl lg:text-8xl serif leading-[1] md:leading-[0.9] font-medium">Ancient <br /><span className="text-rose-400 italic">Wisdom.</span></h2>
        <p className="text-slate-400 text-lg md:text-2xl leading-relaxed font-light serif italic">
          "Our AI curator is trained on West Africa's most potent botanicals. Discover the skinfood meant for your unique radiance."
        </p>
        <div className="bg-white/5 p-6 md:p-8 rounded-2xl md:rounded-3xl border border-white/10 flex items-center gap-4 md:gap-6 text-left">
           <Bot size={32} className="text-[#D4AF37] shrink-0 md:hidden" />
           <Bot size={40} className="text-[#D4AF37] shrink-0 hidden md:block" />
           <p className="text-base md:text-lg serif italic opacity-70">"Ask me about stretch mark remedies, the Mamaa & Mee pack, or skin type toners."</p>
        </div>
      </div>

      <div className="bg-[#1C1C1C] rounded-[2rem] md:rounded-[3.5rem] border border-white/5 overflow-hidden shadow-2xl flex flex-col h-[500px] md:h-[650px] lg:h-[750px] relative">
        <div className="p-6 md:p-10 bg-white/5 border-b border-white/5 flex justify-between items-center">
          <div className="flex items-center space-x-4 md:space-x-5">
            <Bot size={28} className="text-rose-300 md:hidden" />
            <Bot size={32} className="text-rose-300 hidden md:block" />
            <div>
              <p className="text-lg md:text-xl serif font-bold text-white tracking-wide">La Rose Advisor</p>
              <p className="text-[8px] md:text-[10px] text-emerald-400 uppercase tracking-widest font-black">Live & Botanical</p>
            </div>
          </div>
          <button onClick={() => setMessages([])} className="text-white/20 hover:text-white transition-colors p-2 md:p-3 bg-white/5 rounded-full">
             <RefreshCw size={18} />
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 md:p-12 space-y-6 md:space-y-10 custom-scrollbar">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-6 md:space-y-8 opacity-20">
              <Sparkles size={40} className="md:hidden" />
              <Sparkles size={48} className="hidden md:block" />
              <p className="text-xl md:text-2xl serif italic px-4">Inquire about your botanical journey...</p>
            </div>
          )}
          {messages.map((m, i) => {
            const detectedProduct = PRODUCTS.find(p => m.text.toLowerCase().includes(p.name.toLowerCase()));
            
            return (
              <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} space-y-3 md:space-y-5 animate-fade-up`}>
                <div className={`p-5 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] text-base md:text-lg serif italic leading-relaxed max-w-[90%] md:max-w-[85%] shadow-xl ${m.role === 'user' ? 'bg-[#5C0A1B] text-white rounded-tr-none' : 'bg-white/5 text-slate-200 rounded-tl-none border border-white/10'}`}>
                  {m.text}
                </div>
                {m.role === 'model' && detectedProduct && (
                  <div className="ml-2 md:ml-4">
                    <a 
                      href={generateWhatsAppLink(detectedProduct.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-2 md:space-x-3 bg-emerald-600/10 text-emerald-400 px-6 md:px-8 py-3 md:py-4 rounded-full border border-emerald-600/20 text-[9px] md:text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 hover:text-white transition-all shadow-xl"
                    >
                      <MessageCircle size={16} />
                      <span>Order {detectedProduct.name.split(' ').slice(0, 2).join(' ')}</span>
                    </a>
                  </div>
                )}
              </div>
            );
          })}
          {isLoading && (
            <div className="flex justify-start">
               <div className="bg-white/5 p-5 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] flex items-center space-x-3 md:space-x-4">
                  <span className="w-1.5 h-1.5 md:w-2 md:h-2 bg-rose-400 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 md:w-2 md:h-2 bg-rose-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 md:w-2 md:h-2 bg-rose-400 rounded-full animate-bounce [animation-delay:0.4s]" />
               </div>
            </div>
          )}
        </div>

        <div className="p-6 md:p-10 bg-black/40 border-t border-white/5">
          <div className="flex items-center space-x-3 md:space-x-5 bg-white/5 rounded-[1.5rem] md:rounded-[2.5rem] px-6 md:px-10 py-3 md:py-5 border border-white/10">
            <input 
              type="text" 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
              placeholder="Your inquiry..." 
              className="bg-transparent border-none focus:ring-0 flex-1 text-base md:text-lg serif italic py-2 text-white placeholder:text-white/20" 
            />
            <button onClick={handleSend} disabled={isLoading || !input.trim()} className="w-12 h-12 md:w-16 md:h-16 bg-[#5C0A1B] text-white rounded-xl md:rounded-2xl flex items-center justify-center hover:bg-rose-800 transition-all shadow-xl shrink-0">
              <Send size={24} className="md:hidden" />
              <Send size={28} className="hidden md:block" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AISkincareAdvisor;
