import { Decimal } from 'decimal.js';
import { OIB } from './OIB';
import { InvoiceNumber } from './InvoiceNumber';

/**
 * Zaštitni Kod Izdavatelja (Issuer Protection Code)
 */
export class ZKI {
  public readonly value: string;

  constructor(val: string) {
    if (!/^[0-9a-f]{32}$/.test(val)) {
      throw new Error(`Incorrect ZKI format: ${val}`);
    }
    this.value = val;
  }

  toString(): string {
    return this.value;
  }

  equals(other: ZKI): boolean {
    return this.value === other.value;
  }

  /**
   * Calculate ZKI (invoice control code)
   */
  static calculate(
    oib: OIB,
    dt: Date,
    invoiceNumber: InvoiceNumber,
    amount: Decimal,
    signer: { signZkiPayload(data: string): string }
  ): ZKI {
    const payload = [
      oib.toString(),
      this.formatDateTime(dt),
      invoiceNumber.sequenceNumber.toString(),
      invoiceNumber.locationCode,
      invoiceNumber.deviceNumber.toString(),
      amount.toString(),
    ].join('');

    return new ZKI(signer.signZkiPayload(payload));
  }

  private static formatDateTime(dt: Date): string {
    const day = dt.getDate().toString().padStart(2, '0');
    const month = (dt.getMonth() + 1).toString().padStart(2, '0');
    const year = dt.getFullYear().toString();
    const hours = dt.getHours().toString().padStart(2, '0');
    const minutes = dt.getMinutes().toString().padStart(2, '0');
    const seconds = dt.getSeconds().toString().padStart(2, '0');
    
    return `${day}.${month}.${year} ${hours}:${minutes}:${seconds}`;
  }
}
