# Assessment Cart Experience API

## Setup

```bash
npm install
```

Create your local `.env` file:

```env
PORT=3000
CART_TTL_MS=600000
```

`CART_TTL_MS=600000` means the fake Salesforce cart expires after 10 minutes.

## Run

npm run dev

The API starts at:

```text
http://localhost:3000
```

## Test

```bash
npm test
```

## Build

```bash
npm run build
```

## Endpoints

- `GET /api/products`
- `POST /api/carts`
- `GET /api/carts/:cartId`
- `POST /api/carts/:cartId/items`
- `PATCH /api/carts/:cartId/items/:itemId`
- `DELETE /api/carts/:cartId/items/:itemId`
