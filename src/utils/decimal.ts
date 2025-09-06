import { Decimal } from 'decimal.js';

/**
 * Convert value to Decimal with 2 decimal places
 */
export function toDecimal2(value: number | string | Decimal): Decimal {
  return new Decimal(value).toDecimalPlaces(2);
}
