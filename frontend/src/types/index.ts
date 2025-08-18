// src/types/index.ts
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  category: string;
}

export interface PaymentData {
  amount: number;
  currency: 'COP';
  customer: {
    email: string;
    fullName: string;
    phone: string;
  };
  deliveryAddress: {
    address: string;
    city: string;
    zipCode: string;
  };
  creditCard: {
    number: string;
    expiry: string;
    cvv: string;
    holderName: string;
  };
}

export interface Transaction {
  id: string;
  amount: number;
  status: 'PENDING' | 'APPROVED' | 'DECLINED' | 'ERROR';
  reference: string;
  createdAt: string;
}

export interface APIResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}