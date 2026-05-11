import express from 'express';
import { createCartService } from './cart/cartService.js';
import { createSalesforceCartClient } from './cart/salesforceCartClient.js';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { cartRoutes } from './routes/cartRoutes.js';
import { productRoutes } from './routes/productRoutes.js';

export function runServer() {
  const app = express();
  const salesforce = createSalesforceCartClient({ ttlMs: env.cartTtlMs });
  const cartService = createCartService(salesforce);

  app.use(express.json());
  app.use('/api', productRoutes());
  app.use('/api', cartRoutes(cartService));
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app
}
