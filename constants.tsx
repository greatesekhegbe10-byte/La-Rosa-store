
import { Category, Product, Order } from './types';

// Helper to get items from localStorage or fallback
export const getStoredData = (key: string, fallback: any) => {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(key);
      if (stored) return JSON.parse(stored);
      return fallback;
    } catch (e) {
      return fallback;
    }
  }
  return fallback;
};

export const getStoredImage = (key: string, fallback: string) => {
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(key);
      return stored || fallback;
    } catch (e) {
      return fallback;
    }
  }
  return fallback;
};

export const BRAND = {
  name: 'La Rose Store',
  founder: 'Rhoda Isimakhomen',
  tagline: 'The Essence of Poise & Purity',
  email: 'isimakhomenrhoda@gmail.com',
  phone: '2349114379296', 
  displayPhone: '0911 437 9296',
  location: 'No 27, Irowa Obazee Street, Off Technical Road, Ugbowo, Benin City, Edo State',
  get founderImage() {
    return getStoredImage('brand_founder_image', 'https://images.unsplash.com/photo-1523824921871-d6f1a15151f1?auto=format&fit=crop&q=80&w=1200');
  },
  payment: {
    bank: 'Opay',
    accountNumber: '9114379296',
    accountName: 'Isimakhomen Joseph',
    flutterwaveKey: 'FLWPUBK_TEST-SANDBOX-KEY' 
  }
};

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'c1',
    name: 'Herbal Rich Black Soap Mask',
    description: 'Traditional West African recipe with plant ashes. Antibacterial, treats rashes, eczema, and psoriasis. Mildly exfoliates.',
    price: '₦8,500',
    priceValue: 8500,
    category: Category.SKINCARE,
    image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&q=80&w=800',
    benefits: ['Deep Cleanse', 'Exfoliating', 'Healthy Glow']
  },
  {
    id: 'c2',
    name: 'Herbal Rich Black Soap Wash',
    description: 'Brightening soap with plant ashes and herbal extracts. Improves skin texture and promotes a brighter complexion over time.',
    price: '₦7,500',
    priceValue: 7500,
    category: Category.SKINCARE,
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=800',
    benefits: ['Brightening', 'Texture Repair']
  },
  {
    id: 'c3',
    name: 'Neem Fusion Clarifying Face Wash',
    description: 'Blemish-free face wash based on traditional recipes. Gets rid of impurities and blemish-causing bacteria.',
    price: '₦6,000',
    priceValue: 6000,
    category: Category.SKINCARE,
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=800',
    benefits: ['Blemish-Free', 'Antiseptic']
  },
  {
    id: 't1',
    name: 'Floral Fusion Toning Face Mist',
    description: 'Hibiscus + Rose petals. Instantly balances, hydrates, and tones while neutralizing surface impurities.',
    price: '₦5,500',
    priceValue: 5500,
    category: Category.SKINCARE,
    image: 'https://images.unsplash.com/photo-1616683693504-3ee7e1da86c6?auto=format&fit=crop&q=80&w=800',
    benefits: ['Hydrating', 'Balancing']
  },
  {
    id: 't2',
    name: 'Neem Fusion Clarifying Face Toner',
    description: 'Astringent and antioxidant rich. pH-balancing, soothes redness, minimizes pores. For oily/blemish prone skin.',
    price: '₦5,500',
    priceValue: 5500,
    category: Category.SKINCARE,
    image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&q=80&w=800',
    benefits: ['Oil Control', 'Pore Refining']
  },
  {
    id: 'f1',
    name: 'Zuma Rock Midnight Oud',
    description: 'An intense, smoky fragrance featuring aged Nigerian oud, wild saffron, and dark leather notes.',
    price: '₦58,500',
    priceValue: 58500,
    category: Category.PERFUME,
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=800',
    notes: ['Black Oud', 'Saffron', 'Leather']
  }
];

export const getProducts = (): Product[] => {
  const customProducts = getStoredData('lr_products', DEFAULT_PRODUCTS);
  return customProducts.map((p: Product) => ({
    ...p,
    image: getStoredImage(`product_image_${p.id}`, p.image)
  }));
};

export const getOrders = (): Order[] => {
  return getStoredData('lr_orders', []);
};

export const PRODUCTS = getProducts();

export const GALLERY_DEFAULTS = [
  "https://images.unsplash.com/photo-1596462502278-27bfad450216",
  "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881",
  "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8",
  "https://images.unsplash.com/photo-1512413919939-d4000b804533",
  "https://images.unsplash.com/photo-1557170334-a7c3c467b930",
  "https://images.unsplash.com/photo-1620916566398-39f1143ab7be",
  "https://images.unsplash.com/photo-1526947425960-945c6e72858f",
  "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc"
];

export const getGalleryImages = () => {
  return GALLERY_DEFAULTS.map((def, i) => getStoredImage(`gallery_image_${i}`, def + "?auto=format&fit=crop&q=80&w=800"));
};
