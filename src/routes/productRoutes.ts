import { Router } from 'express';
import { listProductController } from '../controllers/productController.js';

export function productRoutes() {
  const router = Router();

  router.get('/products', listProductController);

  return router;
}