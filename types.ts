
export enum Category {
  PERFUME = 'Perfume',
  SKINCARE = 'Skincare'
}

export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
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
  reviews?: Review[];
  stock?: number;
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

export type PaymentStatus = 'Unpaid' | 'Pending Verification' | 'Paid' | 'Refunded';

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  date: string;
  total: number;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  paymentStatus: PaymentStatus;
  trackingNumber?: string;
  carrier?: string;
  items: CartItem[];
}
