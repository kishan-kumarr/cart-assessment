# SPEC B - API Contracts

Base path: `/api`

All requests and responses use JSON.

## Error Shape

```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "quantity must be at least 1"
  }
}
```

Common status mapping:

- `400` for validation errors
- `404` for missing carts/items
- `409` for expired cart context
- `500` for unexpected errors

## Cart DTO

```json
{
  "cartId": "cart_abc123",
  "expiresAt": "2026-01-01T10:10:00.000Z",
  "items": [
    {
      "id": "item_abc123",
      "productId": "plan-5g-basic",
      "name": "5G Basic Plan",
      "category": "plan",
      "quantity": 1,
      "unitPrice": 35,
      "lineTotal": 35
    }
  ],
  "summary": {
    "currency": "USD",
    "itemCount": 1,
    "subtotal": 35,
    "total": 35
  }
}
```

## POST /api/carts

Create a new non-persistent cart context.

Request:

```json
{
  "market": "US"
}
```

`market` is optional and defaults to `US`.

Response: `201`

```json
{
  "cart": {
    "cartId": "cart_abc123",
    "expiresAt": "2026-01-01T10:10:00.000Z",
    "items": [],
    "summary": {
      "currency": "USD",
      "itemCount": 0,
      "subtotal": 0,
      "total": 0
    }
  }
}
```

## GET /api/carts/:cartId

Fetch the current cart.

Response: `200`

```json
{
  "cart": "<Cart DTO>"
}
```

Expired context response: `409`.

## POST /api/carts/:cartId/items

Add an item to the cart.

Request:

```json
{
  "productId": "plan-5g-basic",
  "quantity": 1
}
```

Rules:

- `productId` must exist in the catalog
- `quantity` must be a positive integer
- if the same product is added again, increase quantity on the existing line

Response: `201`

```json
{
  "cart": "<Cart DTO>"
}
```

## PATCH /api/carts/:cartId/items/:itemId

Update item quantity.

Request:

```json
{
  "quantity": 2
}
```

Rules:

- quantity must be a positive integer
- use DELETE to remove an item

Response: `200`

```json
{
  "cart": "<Cart DTO>"
}
```

## DELETE /api/carts/:cartId/items/:itemId

Remove an item from the cart.

Response: `200`

```json
{
  "cart": "<Cart DTO>"
}
```

## GET /api/products

Return the small assessment catalog.

Response: `200`

```json
{
  "products": [
    {
      "id": "plan-5g-basic",
      "name": "5G Basic Plan",
      "category": "plan",
      "price": 35,
      "currency": "USD"
    }
  ]
}
```
