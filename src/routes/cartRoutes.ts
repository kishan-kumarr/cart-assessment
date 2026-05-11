import { Router } from 'express';
import type { CartService } from '../cart/cartService.js';
import { createCartController } from '../controllers/cartController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

export function cartRoutes(cartService: CartService) {
  const router = Router();
  const controller = createCartController(cartService);

  router.post('/carts', asyncHandler(controller.createCart));
  router.get('/carts/:cartId', asyncHandler(controller.getCart));
  router.post('/carts/:cartId/items', asyncHandler(controller.addItem));
  router.patch('/carts/:cartId/items/:itemId', asyncHandler(controller.updateItem));
  router.delete('/carts/:cartId/items/:itemId', asyncHandler(controller.removeItem));

  return router;
}