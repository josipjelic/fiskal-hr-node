import { BaseDocument, BaseDocumentOptions } from './BaseDocument';

/**
 * Prateći dokument (Accompanying document)
 */
export class Document extends BaseDocument {
  constructor(client: { signer: { signZkiPayload(data: string): string } }, options: BaseDocumentOptions = {}) {
    super(client, options);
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
   * Create a WS object based on the document attributes
   */
  toWsObject(): any {
    // As a side-effect, this will verify there is minimal info required for the document
    const zki = this.calculateZki();

    const wsBrPd = {
      BrOznPD: this.invoiceNumber!.sequenceNumber,
      OznPosPr: this.invoiceNumber!.locationCode,
      OznNapUr: this.invoiceNumber!.deviceNumber,
    };

    return {
      Oib: this.oib,
      DatVrijeme: this.formatDateTimeForWs(this.issuedAt),
      BrPratecegDokumenta: wsBrPd,
      IznosUkupno: this.total,
      ZastKodPD: zki,
      NakDost: this.isLateRegistration,
    };
  }
}
