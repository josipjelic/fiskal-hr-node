import { Decimal } from 'decimal.js';
import { TaxItem, NamedTaxItem, Fee } from '../types/Item';

describe('TaxItem', () => {
  describe('constructor', () => {
    it('should create TaxItem with valid values', () => {
      const taxItem = new TaxItem(100, 25, 25);
      expect(taxItem.base).toEqual(new Decimal('100.00'));
      expect(taxItem.rate).toEqual(new Decimal('25.00'));
      expect(taxItem.amount).toEqual(new Decimal('25.00'));
    });

    it('should throw error for incorrect calculated amount', () => {
      expect(() => new TaxItem(100, 25, 20)).toThrow(
        'Calculated tax amount 25.00 differs from provided 20.00'
      );
    });

    it('should handle string inputs', () => {
      const taxItem = new TaxItem('100', '25', '25');
      expect(taxItem.base).toEqual(new Decimal('100.00'));
      expect(taxItem.rate).toEqual(new Decimal('25.00'));
      expect(taxItem.amount).toEqual(new Decimal('25.00'));
    });

    it('should handle Decimal inputs', () => {
      const taxItem = new TaxItem(
        new Decimal('100'),
        new Decimal('25'),
        new Decimal('25')
      );
      expect(taxItem.base).toEqual(new Decimal('100.00'));
      expect(taxItem.rate).toEqual(new Decimal('25.00'));
      expect(taxItem.amount).toEqual(new Decimal('25.00'));
    });
  });

  describe('toString', () => {
    it('should return rate with percentage sign', () => {
      const taxItem = new TaxItem(100, 25, 25);
      expect(taxItem.toString()).toBe('25.00%');
    });
  });

  describe('equals', () => {
    it('should return true for equal tax items', () => {
      const taxItem1 = new TaxItem(100, 25, 25);
      const taxItem2 = new TaxItem(100, 25, 25);
      expect(taxItem1.equals(taxItem2)).toBe(true);
    });

    it('should return false for different tax items', () => {
      const taxItem1 = new TaxItem(100, 25, 25);
      const taxItem2 = new TaxItem(100, 10, 10);
      expect(taxItem1.equals(taxItem2)).toBe(false);
    });
  });
});

describe('NamedTaxItem', () => {
  describe('constructor', () => {
    it('should create NamedTaxItem with name', () => {
      const namedTaxItem = new NamedTaxItem('VAT', 100, 25, 25);
      expect(namedTaxItem.name).toBe('VAT');
      expect(namedTaxItem.base).toEqual(new Decimal('100.00'));
    });
  });

  describe('toString', () => {
    it('should return name with rate', () => {
      const namedTaxItem = new NamedTaxItem('VAT', 100, 25, 25);
      expect(namedTaxItem.toString()).toBe('VAT (25.00%)');
    });
  });

  describe('equals', () => {
    it('should return true for equal named tax items', () => {
      const namedTaxItem1 = new NamedTaxItem('VAT', 100, 25, 25);
      const namedTaxItem2 = new NamedTaxItem('VAT', 100, 25, 25);
      expect(namedTaxItem1.equals(namedTaxItem2)).toBe(true);
    });

    it('should return false for different names', () => {
      const namedTaxItem1 = new NamedTaxItem('VAT', 100, 25, 25);
      const namedTaxItem2 = new NamedTaxItem('Tax', 100, 25, 25);
      expect(namedTaxItem1.equals(namedTaxItem2)).toBe(false);
    });
  });
});

describe('Fee', () => {
  describe('constructor', () => {
    it('should create Fee with name and amount', () => {
      const fee = new Fee('Service Fee', 100);
      expect(fee.name).toBe('Service Fee');
      expect(fee.amount).toEqual(new Decimal('100.00'));
    });

    it('should handle string amount', () => {
      const fee = new Fee('Service Fee', '100.50');
      expect(fee.amount).toEqual(new Decimal('100.50'));
    });

    it('should handle Decimal amount', () => {
      const fee = new Fee('Service Fee', new Decimal('100.50'));
      expect(fee.amount).toEqual(new Decimal('100.50'));
    });
  });

  describe('toString', () => {
    it('should return the fee name', () => {
      const fee = new Fee('Service Fee', 100);
      expect(fee.toString()).toBe('Service Fee');
    });
  });

  describe('equals', () => {
    it('should return true for equal fees', () => {
      const fee1 = new Fee('Service Fee', 100);
      const fee2 = new Fee('Service Fee', 100);
      expect(fee1.equals(fee2)).toBe(true);
    });

    it('should return false for different fees', () => {
      const fee1 = new Fee('Service Fee', 100);
      const fee2 = new Fee('Other Fee', 100);
      expect(fee1.equals(fee2)).toBe(false);
    });

    it('should return false for different amounts', () => {
      const fee1 = new Fee('Service Fee', 100);
      const fee2 = new Fee('Service Fee', 200);
      expect(fee1.equals(fee2)).toBe(false);
    });
  });
});
