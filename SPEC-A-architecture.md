# SPEC A - Architecture

## Context

Build a small Experience API for a telecom cart. The API sits on top of a temporary Salesforce cart context. No real Salesforce calls are needed for this assignment.

Keep the solution simple:

- TypeScript on Node 20
- Express for the HTTP layer
- no database
- no real Salesforce calls
- plain functions instead of heavy patterns
- `.env` for local environment variables

## What the API does

- creates a temporary cart
- returns the current cart
- adds, updates, and removes cart items
- returns cart totals
- simulates Salesforce cart context expiry

## Files

```text
src/
  config/
    env.ts
  controllers/
    cartController.ts
    productController.ts
  routes/
    cartRoutes.ts
    productRoutes.ts
  middleware/
    errorHandler.ts
  app.ts
  server.ts
  catalog.ts
  errors.ts
  cart/
    cartService.ts
    salesforceCartClient.ts
    types.ts
tests/
  cartService.test.ts
  http.test.ts
```

## Simple module design

### `catalog.ts`

Contains a small hard-coded product list and two helper functions:

- `listProducts()`
- `getProduct(productId)`

### `salesforceCartClient.ts`

Creates an in-memory Salesforce-like cart client.

It should:

- store carts in a `Map`
- create cart ids and item ids
- set an expiry time on every cart
- throw `CONTEXT_EXPIRED` when a cart is used after expiry
- merge the same product into one cart line
- reject invalid quantities

This is only a fake client, but it should behave close enough to a temporary remote cart context.

### `cartService.ts`

Contains the small application layer.

It should:

- call the Salesforce fake client
- validate simple request input
- convert Salesforce cart lines into API cart JSON
- calculate subtotal and total

### `routes/`

Contains Express routes.

Routes should only define URL paths and connect them to controller functions.

### `controllers/`

Contains request/response logic.

Controllers should:

- read route params and body
- call the service
- send JSON responses
- pass errors to Express error middleware

### `middleware/errorHandler.ts`

Converts app errors into the common API error response.

### `config/env.ts`

Loads `.env` and exports typed config values.

### `errors.ts`

Use normal `Error` objects with extra `code` and `status` fields. Avoid complicated error handling.

## Data flow

1. Request comes into Express.
2. Route sends the request to a controller.
3. Controller reads path params and JSON body.
4. Controller calls `cartService.ts`.
5. Service calls the Salesforce fake client.
6. Service maps the cart into response JSON.
7. Controller sends the JSON response.

## Tradeoffs

- In-memory data is lost when the process restarts.
- No auth, payment, tax, discounts, or real Salesforce integration.
- Context expiry is process-local and only for the test double.
- Express is used only for routing and JSON parsing.
