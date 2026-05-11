import type { ProductCategory } from '../catalog.js';

export type CreateCartInput = {
  market: string;
};

export type AddCartItemInput = {
  productId: string;
  quantity: number;
};

export type CartItem = {
  id: string;
  productId: string;
  name: string;
  category: ProductCategory;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
};

export type CartSummary = {
  currency: 'USD';
  itemCount: number;
  subtotal: number;
  total: number;
};

export type Cart = {
  cartId: string;
  expiresAt: string;
  items: CartItem[];
  summary: CartSummary;
};

export type SalesforceCartLine = {
  id: string;
  productId: string;
  quantity: number;
};

export type SalesforceCartContext = {
  id: string;
  market: string;
  expiresAt: Date;
  lines: SalesforceCartLine[];
};
