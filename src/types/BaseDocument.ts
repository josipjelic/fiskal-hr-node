import { Decimal } from 'decimal.js';
import { OIB } from './OIB';
import { InvoiceNumber } from './InvoiceNumber';
import { ZKI } from './ZKI';
import { toDecimal2 } from '../utils';

/**
 * Base class for creating documents
 */
export abstract class BaseDocument {
  protected client: { signer: { signZkiPayload(data: string): string } };
  protected _oib?: OIB;
  protected _issuedAt: Date;
  protected _invoiceNumber?: InvoiceNumber;
  protected _total?: Decimal;
  protected _isLateRegistration: boolean;

  constructor(client: { signer: { signZkiPayload(data: string): string } }, options: Partial<BaseDocumentOptions> = {}) {
    this.client = client;
    this._issuedAt = options.issuedAt || new Date();
    this._isLateRegistration = options.isLateRegistration || false;

    if (options.oib) {
      this.oib = options.oib;
    }
    if (options.invoiceNumber) {
      this.invoiceNumber = options.invoiceNumber;
    }
    if (options.total !== undefined) {
      this.total = options.total;
    }
  }

  get oib(): OIB | undefined {
    return this._oib;
  }

  set oib(value: string | OIB) {
    this._oib = new OIB(value);
  }

  get issuedAt(): Date {
    return this._issuedAt;
  }

  set issuedAt(value: Date) {
    this._issuedAt = value;
  }

  get invoiceNumber(): InvoiceNumber | undefined {
    return this._invoiceNumber;
  }

  set invoiceNumber(value: string | InvoiceNumber) {
    this._invoiceNumber = new InvoiceNumber(value);
  }

  get total(): Decimal | undefined {
    return this._total;
  }

  set total(amount: number | string | Decimal) {
    this._total = toDecimal2(amount);
  }

  get isLateRegistration(): boolean {
    return this._isLateRegistration;
  }

  set isLateRegistration(isLate: boolean) {
    this._isLateRegistration = isLate;
  }

  /**
   * Calculate and return ZKI (Zaštitni Kod Izdavatelja)
   */
  calculateZki(): ZKI {
    if (!this.invoiceNumber) {
      throw new Error('Invoice number is required');
    }
    if (!this.oib) {
      throw new Error('OIB is required');
    }
    if (!this.total) {
      throw new Error('Total invoice amount is required');
    }

    return ZKI.calculate(
      this.oib,
      this.issuedAt,
      this.invoiceNumber,
      this.total,
      this.client.signer
    );
  }

  /**
   * Convert to web service object
   */
  abstract toWsObject(originalZki?: ZKI): any;
}

export interface BaseDocumentOptions {
  oib?: string | OIB;
  issuedAt?: Date;
  invoiceNumber?: string | InvoiceNumber;
  total?: number | string | Decimal;
  isLateRegistration?: boolean;
}
