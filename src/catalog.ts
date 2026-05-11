import { notFound } from './errors.js';

export type ProductCategory = 'plan' | 'sim' | 'device';

export type Product = {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  currency: 'USD';
};

export const products: Product[] = [
  { id: 'plan-5g-basic', name: '5G Basic Plan', category: 'plan', price: 35, currency: 'USD' },
  { id: 'plan-5g-family', name: '5G Family Plan', category: 'plan', price: 80, currency: 'USD' },
  { id: 'sim-esim', name: 'eSIM Activation', category: 'sim', price: 5, currency: 'USD' },
  { id: 'device-router-5g', name: '5G Home Router', category: 'device', price: 120, currency: 'USD' },
];

export function listProducts(): Product[] {
  return products;
}

export function getProduct(productId: string): Product {
  const product = products.find((item) => item.id === productId);

  if (!product) {
    throw notFound(`product ${productId} was not found`);
  }

  return product;
}
