import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import type { Server } from 'node:http';
import { runServer } from '../src/app.js';

describe('http api', () => {
  let server: Server;
  let baseUrl: string;

  before(async () => {
    server = await new Promise<Server>((resolve) => {
      const startedServer = runServer().listen(0, () => resolve(startedServer));
    });

    const address = server.address();
    assert.ok(address && typeof address === 'object');
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  after(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  it('creates a cart and adds an item', async () => {
    const createResponse = await fetch(`${baseUrl}/api/carts`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ market: 'US' }),
    });

    assert.equal(createResponse.status, 201);
    const createBody = await readJson(createResponse);

    const addResponse = await fetch(`${baseUrl}/api/carts/${createBody.cart.cartId}/items`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ productId: 'device-router-5g', quantity: 1 }),
    });

    assert.equal(addResponse.status, 201);
    const addBody = await readJson(addResponse);

    assert.equal(addBody.cart.items.length, 1);
    assert.equal(addBody.cart.items[0].name, '5G Home Router');
    assert.equal(addBody.cart.summary.total, 120);
  });
});

type ApiResponse = {
  cart: {
    cartId: string;
    items: Array<{ name: string }>;
    summary: { total: number };
  };
};

async function readJson(response: Response): Promise<ApiResponse> {
  const text = await response.text();

  try {
    return JSON.parse(text) as ApiResponse;
  } catch {
    throw new Error(`Expected JSON response, got status ${response.status}: ${text}`);
  }
}
