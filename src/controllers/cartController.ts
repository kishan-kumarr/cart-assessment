import type { Request, Response } from 'express';
import type { CartService } from '../cart/cartService.js';

export function createCartController(cartService: CartService) {
  return {
    createCart: async (req: Request, res: Response) => {
      const cart = await cartService.createCart(req.body);
      res.status(201).json({ cart });
    },

    getCart: async (req: Request, res: Response) => {
      const cart = await cartService.getCart(req.params.cartId);
      res.json({ cart });
    },

    addItem: async (req: Request, res: Response) => {
      const cart = await cartService.addItem(req.params.cartId, req.body);
      res.status(201).json({ cart });
    },

    updateItem: async (req: Request, res: Response) => {
      const cart = await cartService.updateItem(req.params.cartId, req.params.itemId, req.body.quantity);
      res.json({ cart });
    },

    removeItem: async (req: Request, res: Response) => {
      const cart = await cartService.removeItem(req.params.cartId, req.params.itemId);
      res.json({ cart });
    },
  };
}
