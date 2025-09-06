/**
 * Invoice number class for Croatian Fiskalizacija
 * Format: <seq>/<loc>/<dev> where:
 * - seq: sequence number of the invoice
 * - loc: location code (alphanumeric)
 * - dev: device ID (integer)
 */
export class InvoiceNumber {
  public readonly sequenceNumber: number;
  public readonly locationCode: string;
  public readonly deviceNumber: number;
  public readonly invoiceNumber: string;

  constructor(value: string | InvoiceNumber) {
    if (value instanceof InvoiceNumber) {
      this.sequenceNumber = value.sequenceNumber;
      this.locationCode = value.locationCode;
      this.deviceNumber = value.deviceNumber;
      this.invoiceNumber = value.invoiceNumber;
    } else {
      this.invoiceNumber = value;
      const parsed = InvoiceNumber.parse(value);
      this.sequenceNumber = parsed.sequenceNumber;
      this.locationCode = parsed.locationCode;
      this.deviceNumber = parsed.deviceNumber;
    }
  }

  toString(): string {
    return this.invoiceNumber;
  }

  equals(other: InvoiceNumber): boolean {
    return this.invoiceNumber === other.invoiceNumber;
  }

  private static parse(value: string): {
    sequenceNumber: number;
    locationCode: string;
    deviceNumber: number;
  } {
    const match = value.match(/^(\d+)\/([0-9a-zA-Z]+)\/(\d+)$/);
    if (!match) {
      throw new Error('Invoice number must be in format nnn/ABC/nnn');
    }

    return {
      sequenceNumber: parseInt(match[1]),
      locationCode: match[2],
      deviceNumber: parseInt(match[3]),
    };
  }
}
