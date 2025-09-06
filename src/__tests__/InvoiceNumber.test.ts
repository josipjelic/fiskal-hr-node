import { InvoiceNumber } from '../types/InvoiceNumber';

describe('InvoiceNumber', () => {
  const validInvoiceNumber = '1/X/1';

  describe('constructor', () => {
    it('should create InvoiceNumber with valid format', () => {
      const invoiceNumber = new InvoiceNumber(validInvoiceNumber);
      expect(invoiceNumber.invoiceNumber).toBe(validInvoiceNumber);
      expect(invoiceNumber.sequenceNumber).toBe(1);
      expect(invoiceNumber.locationCode).toBe('X');
      expect(invoiceNumber.deviceNumber).toBe(1);
    });

    it('should throw error for invalid format', () => {
      expect(() => new InvoiceNumber('invalid')).toThrow(
        'Invoice number must be in format nnn/ABC/nnn'
      );
    });

    it('should accept another InvoiceNumber instance', () => {
      const invoiceNumber1 = new InvoiceNumber(validInvoiceNumber);
      const invoiceNumber2 = new InvoiceNumber(invoiceNumber1);
      expect(invoiceNumber2.invoiceNumber).toBe(validInvoiceNumber);
    });

    it('should handle alphanumeric location codes', () => {
      const invoiceNumber = new InvoiceNumber('123/ABC123/456');
      expect(invoiceNumber.sequenceNumber).toBe(123);
      expect(invoiceNumber.locationCode).toBe('ABC123');
      expect(invoiceNumber.deviceNumber).toBe(456);
    });
  });

  describe('toString', () => {
    it('should return the invoice number as string', () => {
      const invoiceNumber = new InvoiceNumber(validInvoiceNumber);
      expect(invoiceNumber.toString()).toBe(validInvoiceNumber);
    });
  });

  describe('equals', () => {
    it('should return true for equal invoice numbers', () => {
      const invoiceNumber1 = new InvoiceNumber(validInvoiceNumber);
      const invoiceNumber2 = new InvoiceNumber(validInvoiceNumber);
      expect(invoiceNumber1.equals(invoiceNumber2)).toBe(true);
    });

    it('should return false for different invoice numbers', () => {
      const invoiceNumber1 = new InvoiceNumber('1/X/1');
      const invoiceNumber2 = new InvoiceNumber('2/Y/2');
      expect(invoiceNumber1.equals(invoiceNumber2)).toBe(false);
    });
  });
});
