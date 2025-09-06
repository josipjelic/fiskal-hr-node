import { Decimal } from 'decimal.js';
import { toDecimal2 } from '../utils';

/**
 * Tax item for VAT or consumption tax
 */
export class TaxItem {
  public readonly base: Decimal;
  public readonly rate: Decimal;
  public readonly amount: Decimal;

  constructor(base: number | string | Decimal, rate: number | string | Decimal, amount: number | string | Decimal) {
    this.base = toDecimal2(base);
    this.rate = toDecimal2(rate);
    this.amount = toDecimal2(amount);

    // Validate that the calculated amount matches the provided amount
    const calculated = this.base.mul(this.rate).div(100).toDecimalPlaces(2);
    if (!calculated.equals(this.amount)) {
      throw new Error(
        `Calculated tax amount ${calculated.toFixed(2)} differs from provided ${this.amount.toFixed(2)}`
      );
    }
  }

  toString(): string {
    return `${this.rate.toFixed(2)}%`;
  }

  equals(other: TaxItem): boolean {
    return (
      this.base.equals(other.base) &&
      this.rate.equals(other.rate) &&
      this.amount.equals(other.amount)
    );
  }
}

/**
 * Named tax item with a description
 */
export class NamedTaxItem extends TaxItem {
  public readonly name: string;

  constructor(
    name: string,
    base: number | string | Decimal,
    rate: number | string | Decimal,
    amount: number | string | Decimal
  ) {
    super(base, rate, amount);
    this.name = name;
  }

  toString(): string {
    return `${this.name} (${this.rate.toFixed(2)}%)`;
  }

  equals(other: NamedTaxItem): boolean {
    return super.equals(other) && this.name === other.name;
  }
}

/**
 * Fee item
 */
export class Fee {
  public readonly name: string;
  public readonly amount: Decimal;

  constructor(name: string, amount: number | string | Decimal) {
    this.name = name;
    this.amount = toDecimal2(amount);
  }

  toString(): string {
    return this.name;
  }

  equals(other: Fee): boolean {
    return this.name === other.name && this.amount.equals(other.amount);
  }
}
