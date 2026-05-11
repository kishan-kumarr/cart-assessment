import type { Request, Response } from 'express';
import { listProducts } from '../catalog.js';

export function listProductController(_req: Request, res: Response) {
  res.json({ products: listProducts() });
}
