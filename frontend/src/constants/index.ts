export const ROUTES = {
  PRODUCTS: '/',
  PAYMENT: '/payment',
  SUMMARY: '/summary',
  STATUS: '/status',
} as const;

export const API_ENDPOINTS = {
  PRODUCTS: '/products',
  TRANSACTIONS: '/transactions',
} as const;

export const CARD_TYPES = {
  VISA: 'visa',
  MASTERCARD: 'mastercard',
} as const;

export const FEES = {
  BASE_FEE: 3500,
  DELIVERY_FEE: 5000,
} as const;