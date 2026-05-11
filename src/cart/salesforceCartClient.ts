import { randomUUID } from 'node:crypto';
import { getProduct } from '../catalog.js';
import { badRequest, contextExpired, notFound } from '../errors.js';
import type { AddCartItemInput, CreateCartInput, SalesforceCartContext } from './types.js';

type Options = {
  ttlMs?: number;
  now?: () => Date;
  idFactory?: (prefix: string) => string;
};

export type SalesforceCartClient = ReturnType<typeof createSalesforceCartClient>;

export function createSalesforceCartClient(options: Options = {}) {
  const carts = new Map<string, SalesforceCartContext>();
  const ttlMs = options.ttlMs ?? 10 * 60 * 1000;
  const now = options.now ?? (() => new Date());
  const idFactory = options.idFactory ?? ((prefix: string) => `${prefix}_${randomUUID().slice(0, 8)}`);

  function activeCart(cartId: string): SalesforceCartContext {
    const cart = carts.get(cartId);

    if (!cart) {
      throw notFound(`cart ${cartId} was not found`);
    }

    if (cart.expiresAt.getTime() <= now().getTime()) {
      carts.delete(cartId);
      throw contextExpired();
    }

    return cart;
  }

  function clone(cart: SalesforceCartContext): SalesforceCartContext {
    return {
      ...cart,
      expiresAt: new Date(cart.expiresAt),
      lines: cart.lines.map((line) => ({ ...line })),
    };
  }

  return {
    async createCart(input: CreateCartInput) {
      const cart: SalesforceCartContext = {
        id: idFactory('cart'),
        market: input.market,
        expiresAt: new Date(now().getTime() + ttlMs),
        lines: [],
      };

      carts.set(cart.id, cart);
      return clone(cart);
    },

    async getCart(cartId: string) {
      return clone(activeCart(cartId));
    },

    async addItem(cartId: string, item: AddCartItemInput) {
      assertQuantity(item.quantity);
      getProduct(item.productId);

      const cart = activeCart(cartId);
      const line = cart.lines.find((cartLine) => cartLine.productId === item.productId);

      if (line) {
        line.quantity += item.quantity;
      } else {
        cart.lines.push({ id: idFactory('item'), productId: item.productId, quantity: item.quantity });
      }

      return clone(cart);
    },

    async updateItem(cartId: string, itemId: string, quantity: number) {
      assertQuantity(quantity);

      const cart = activeCart(cartId);
      const line = cart.lines.find((cartLine) => cartLine.id === itemId);

      if (!line) {
        throw notFound(`item ${itemId} was not found`);
      }

      line.quantity = quantity;
      return clone(cart);
    },

    async removeItem(cartId: string, itemId: string) {
      const cart = activeCart(cartId);
      const hasItem = cart.lines.some((line) => line.id === itemId);

      if (!hasItem) {
        throw notFound(`item ${itemId} was not found`);
      }

      cart.lines = cart.lines.filter((line) => line.id !== itemId);
      return clone(cart);
    },
  };
}

function assertQuantity(quantity: number): void {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw badRequest('quantity must be a positive integer');
  }
}
