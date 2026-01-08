
export enum Category {
  PERFUME = 'Perfume',
  SKINCARE = 'Skincare'
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: string;
  priceValue: number;
  category: Category;
  image: string;
  notes?: string[];
  benefits?: string[];
}

export interface CartItem extends Product {
  quantity: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  photoURL?: string;
  provider: 'google' | 'email';
}
