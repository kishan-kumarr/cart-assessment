import 'dotenv/config';

export const env = {
  port: readNumber('PORT', 3000),
  cartTtlMs: readNumber('CART_TTL_MS', 10 * 60 * 1000),
};

function readNumber(name: string, defaultValue: number): number {
  const value = Number(process.env[name]);

  if (!Number.isFinite(value) || value <= 0) {
    return defaultValue;
  }

  return value;
}
