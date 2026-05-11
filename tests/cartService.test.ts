import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createCartService, type CartService } from '../src/cart/cartService.js';
import { createSalesforceCartClient } from '../src/cart/salesforceCartClient.js';

describe('cart service', () => {
  it('adds the same product twice by merging quantities', async () => {
    const service = buildService();
    const cart = await service.createCart();

    await service.addItem(cart.cartId, { productId: 'plan-5g-basic', quantity: 1 });
    const updated = await service.addItem(cart.cartId, { productId: 'plan-5g-basic', quantity: 2 });

    assert.equal(updated.items.length, 1);
    assert.equal(updated.items[0].quantity, 3);
    assert.equal(updated.summary.itemCount, 3);
    assert.equal(updated.summary.total, 105);
  });

  it('returns a context expired error after ttl', async () => {
    let currentTime = new Date('2026-01-01T00:00:00.000Z');
    const salesforce = createSalesforceCartClient({
      ttlMs: 1000,
      now: () => currentTime,
      idFactory: testIds(),
    });
    const service = createCartService(salesforce);
    const cart = await service.createCart();

    currentTime = new Date('2026-01-01T00:00:01.001Z');

    await assert.rejects(() => service.getCart(cart.cartId), (error) => {
      const appError = error as { code: string; status: number };
      assert.equal(appError.code, 'CONTEXT_EXPIRED');
      assert.equal(appError.status, 409);
      return true;
    });
  });

  it('updates and removes an item', async () => {
    const service = buildService();
    const cart = await service.createCart();
    const withItem = await service.addItem(cart.cartId, { productId: 'sim-esim', quantity: 1 });
    const itemId = withItem.items[0].id;

    const updated = await service.updateItem(cart.cartId, itemId, 3);
    const removed = await service.removeItem(cart.cartId, itemId);

    assert.equal(updated.summary.total, 15);
    assert.equal(removed.items.length, 0);
  });
});

function buildService(): CartService {
  return createCartService(createSalesforceCartClient({ idFactory: testIds() }));
}

function testIds() {
  let id = 0;
  return (prefix: string) => `${prefix}_${++id}`;
}
