import { getProduct } from '../catalog.js';
import { badRequest } from '../errors.js';
import type { Cart, SalesforceCartContext } from './types.js';
import type { SalesforceCartClient } from './salesforceCartClient.js';

export type CartService = ReturnType<typeof createCartService>;

export function createCartService(salesforce: SalesforceCartClient) {
  return {
    async createCart(input: { market?: unknown } = {}): Promise<Cart> {
      const market = typeof input.market === 'string' && input.market.trim() ? input.market.trim() : 'US';
      return toCartDto(await salesforce.createCart({ market }));
    },

    async getCart(cartId: string): Promise<Cart> {
      return toCartDto(await salesforce.getCart(cartId));
    },

    async addItem(cartId: string, input: { productId?: unknown; quantity?: unknown }): Promise<Cart> {
      if (typeof input.productId !== 'string' || !input.productId.trim()) {
        throw badRequest('productId is required');
      }

      return toCartDto(await salesforce.addItem(cartId, {
        productId: input.productId.trim(),
        quantity: input.quantity === undefined ? 1 : Number(input.quantity),
      }));
    },

    async updateItem(cartId: string, itemId: string, quantity: unknown): Promise<Cart> {
      if (typeof quantity !== 'number') {
        throw badRequest('quantity is required');
      }

      return toCartDto(await salesforce.updateItem(cartId, itemId, quantity));
    },

    async removeItem(cartId: string, itemId: string): Promise<Cart> {
      return toCartDto(await salesforce.removeItem(cartId, itemId));
    },
  };
}

function toCartDto(context: SalesforceCartContext): Cart {
  const items = context.lines.map((line) => {
    const product = getProduct(line.productId);
    const lineTotal = roundMoney(product.price * line.quantity);

    return {
      id: line.id,
      productId: product.id,
      name: product.name,
      category: product.category,
      quantity: line.quantity,
      unitPrice: product.price,
      lineTotal,
    };
  });

  const subtotal = roundMoney(items.reduce((sum, item) => sum + item.lineTotal, 0));

  return {
    cartId: context.id,
    expiresAt: context.expiresAt.toISOString(),
    items,
    summary: {
      currency: 'USD',
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal,
      total: subtotal,
    },
  };
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}
