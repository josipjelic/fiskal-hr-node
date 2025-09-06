import { OIB } from '../types/OIB';

describe('OIB', () => {
  const validOib = '12312312316';
  const invalidOib = '12312312315';

  describe('constructor', () => {
    it('should create OIB with valid number', () => {
      const oib = new OIB(validOib);
      expect(oib.value).toBe(validOib);
    });

    it('should throw error for invalid OIB', () => {
      expect(() => new OIB(invalidOib)).toThrow('Incorrect OIB');
    });

    it('should throw error for non-11-digit OIB', () => {
      expect(() => new OIB('123456789')).toThrow('OIB must have exactly 11 digits');
    });

    it('should accept another OIB instance', () => {
      const oib1 = new OIB(validOib);
      const oib2 = new OIB(oib1);
      expect(oib2.value).toBe(validOib);
    });
  });

  describe('toString', () => {
    it('should return the OIB value as string', () => {
      const oib = new OIB(validOib);
      expect(oib.toString()).toBe(validOib);
    });
  });

  describe('equals', () => {
    it('should return true for equal OIBs', () => {
      const oib1 = new OIB(validOib);
      const oib2 = new OIB(validOib);
      expect(oib1.equals(oib2)).toBe(true);
    });

    it('should return false for different OIBs', () => {
      const oib1 = new OIB('12345678903');
      const oib2 = new OIB('98765432109');
      expect(oib1.equals(oib2)).toBe(false);
    });
  });

  describe('verify', () => {
    it('should pass for valid OIB', () => {
      expect(() => OIB.verify(validOib)).not.toThrow();
    });

    it('should fail for invalid checksum', () => {
      expect(() => OIB.verify(invalidOib)).toThrow('Incorrect OIB');
    });

    it('should fail for non-numeric OIB', () => {
      expect(() => OIB.verify('1234567890a')).toThrow('OIB must have exactly 11 digits');
    });
  });
});
