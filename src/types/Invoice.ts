import { Decimal } from 'decimal.js';
import { BaseDocument, BaseDocumentOptions } from './BaseDocument';
import { TaxItem, Fee } from './Item';
import { PaymentMethod, SequenceScope } from '../enums';
import { OIB } from './OIB';
import { ZKI } from './ZKI';
import { toDecimal2 } from '../utils';

/**
 * Invoice data for Croatian Fiskalizacija
 */
export class Invoice extends BaseDocument {
  protected _vat?: TaxItem[];
  protected _consumptionTax?: TaxItem[];
  protected _fees?: Fee[];
  protected _isVatRegistered: boolean;
  protected _sequenceScope: SequenceScope;
  protected _vatExempt?: Decimal;
  protected _specialMarginTaxation?: Decimal;
  protected _taxExemptTotal?: Decimal;
  protected _paymentMethod: PaymentMethod;
  protected _operatorOib?: OIB;
  protected _paragonNumber?: string;

  constructor(client: { signer: { signZkiPayload(data: string): string } }, options: InvoiceOptions = {}) {
    super(client, options);
    
    this._isVatRegistered = options.isVatRegistered || false;
    this._sequenceScope = options.sequenceScope || SequenceScope.LOCATION;
    this._paymentMethod = options.paymentMethod || PaymentMethod.OTHER;

    if (options.vat) {
      this.vat = options.vat;
    }
    if (options.consumptionTax) {
      this.consumptionTax = options.consumptionTax;
    }
    if (options.fees) {
      this.fees = options.fees;
    }
    if (options.vatExempt !== undefined) {
      this.vatExempt = options.vatExempt;
    }
    if (options.specialMarginTaxation !== undefined) {
      this.specialMarginTaxation = options.specialMarginTaxation;
    }
    if (options.taxExemptTotal !== undefined) {
      this.taxExemptTotal = options.taxExemptTotal;
    }
    if (options.operatorOib) {
      this.operatorOib = options.operatorOib;
    }
    if (options.paragonNumber) {
      this.paragonNumber = options.paragonNumber;
    }
  }

  get vat(): TaxItem[] | undefined {
    return this._vat;
  }

  set vat(value: TaxItem[]) {
    if (value.length === 0) {
      throw new Error('VAT must not be an empty list');
    }
    this._vat = value;
  }

  get consumptionTax(): TaxItem[] | undefined {
    return this._consumptionTax;
  }

  set consumptionTax(value: TaxItem[]) {
    if (value.length === 0) {
      throw new Error('Consumption tax must not be an empty list');
    }
    this._consumptionTax = value;
  }

  get fees(): Fee[] | undefined {
    return this._fees;
  }

  set fees(value: Fee[]) {
    if (value.length === 0) {
      throw new Error('Fees must not be an empty list');
    }
    this._fees = value;
  }

  get isVatRegistered(): boolean {
    return this._isVatRegistered;
  }

  set isVatRegistered(value: boolean) {
    this._isVatRegistered = value;
  }

  get sequenceScope(): SequenceScope {
    return this._sequenceScope;
  }

  set sequenceScope(scope: SequenceScope) {
    this._sequenceScope = scope;
  }

  get vatExempt(): Decimal | undefined {
    return this._vatExempt;
  }

  set vatExempt(amount: number | string | Decimal) {
    this._vatExempt = toDecimal2(amount);
  }

  get specialMarginTaxation(): Decimal | undefined {
    return this._specialMarginTaxation;
  }

  set specialMarginTaxation(amount: number | string | Decimal) {
    this._specialMarginTaxation = toDecimal2(amount);
  }

  get taxExemptTotal(): Decimal | undefined {
    return this._taxExemptTotal;
  }

  set taxExemptTotal(amount: number | string | Decimal) {
    this._taxExemptTotal = toDecimal2(amount);
  }

  get paymentMethod(): PaymentMethod {
    return this._paymentMethod;
  }

  set paymentMethod(method: PaymentMethod) {
    this._paymentMethod = method;
  }

  get operatorOib(): OIB | undefined {
    return this._operatorOib || this.oib;
  }

  set operatorOib(oib: string | OIB) {
    this._operatorOib = new OIB(oib);
  }

  get paragonNumber(): string | undefined {
    return this._paragonNumber;
  }

  set paragonNumber(num: string) {
    this._paragonNumber = num;
  }

  /**
   * Get QR verification link for the invoice
   */
  getQrLink(jir?: string): string {
    // Calculate ZKI even if JIR is specified so it validates other required elements
    const zki = this.calculateZki();

    const params = new URLSearchParams({
      izn: (this.total!.mul(100).toNumber()).toString(),
      datv: this.formatDateForQr(this.issuedAt),
    });

    if (jir) {
      params.set('jir', jir);
    } else {
      params.set('zki', zki.toString());
    }

    return `https://porezna.gov.hr/rn?${params.toString()}`;
  }

  private formatDateForQr(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    
    return `${year}${month}${day}_${hours}${minutes}`;
  }

  private formatDateTimeForWs(date: Date): string {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const seconds = date.getSeconds().toString().padStart(2, '0');
    
    return `${day}.${month}.${year}T${hours}:${minutes}:${seconds}`;
  }

  /**
   * Create a WS object based on the invoice attributes
   */
  toWsObject(originalZki?: ZKI): any {
    // As a side-effect, this will verify there is minimal info required for the invoice
    const zki = this.calculateZki();

    const wsBrRac = {
      BrOznRac: this.invoiceNumber!.sequenceNumber,
      OznPosPr: this.invoiceNumber!.locationCode,
      OznNapUr: this.invoiceNumber!.deviceNumber,
    };

    const wsPdv = this.vat ? {
      Porez: this.vat.map(item => ({
        Stopa: item.rate,
        Osnovica: item.base,
        Iznos: item.amount,
      }))
    } : undefined;

    const wsPnp = this.consumptionTax ? {
      Porez: this.consumptionTax.map(item => ({
        Stopa: item.rate,
        Osnovica: item.base,
        Iznos: item.amount,
      }))
    } : undefined;

    const wsNaknade = this.fees?.map(item => ({
      NazivN: item.name,
      IznosN: item.amount,
    }));

    return {
      Oib: this.oib,
      USustPdv: this.isVatRegistered,
      DatVrijeme: this.formatDateTimeForWs(this.issuedAt),
      OznSlijed: this.sequenceScope,
      BrRac: wsBrRac,
      Pdv: wsPdv,
      Pnp: wsPnp,
      IznosOslobPdv: this.vatExempt,
      IznosMarza: this.specialMarginTaxation,
      IznosNePodlOpor: this.taxExemptTotal,
      Naknade: wsNaknade,
      IznosUkupno: this.total,
      NacinPlac: this.paymentMethod,
      OibOper: this.operatorOib,
      ZastKod: originalZki || zki,
      NakDost: this.isLateRegistration,
      ParagonBrRac: this.paragonNumber,
      OstaliPor: undefined, // Not supported
      SpecNamj: undefined,  // Not supported
    };
  }
}

export interface InvoiceOptions extends BaseDocumentOptions {
  vat?: TaxItem[];
  consumptionTax?: TaxItem[];
  fees?: Fee[];
  isVatRegistered?: boolean;
  sequenceScope?: SequenceScope;
  vatExempt?: number | string | Decimal;
  specialMarginTaxation?: number | string | Decimal;
  taxExemptTotal?: number | string | Decimal;
  paymentMethod?: PaymentMethod;
  operatorOib?: string | OIB;
  paragonNumber?: string;
}
