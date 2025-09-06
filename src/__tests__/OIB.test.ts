import { OIB } from '../types/OIB';

const TEST_VALID_OIB = '12312312316';

describe('OIB', () => {
  describe('correct oib passes validation', () => {
    it('should create OIB with valid number', () => {
      const o = new OIB(TEST_VALID_OIB);
      expect(o.toString()).toBe(TEST_VALID_OIB);
    });
  });

  describe('incorrect oib length fails', () => {
    it('should throw error for short OIB', () => {
      expect(() => new OIB('123')).toThrow('OIB must have exactly 11 digits');
    });
  });

  describe('incorrect oib checksum fails', () => {
    it('should throw error for invalid checksum', () => {
      expect(() => new OIB('12312312312')).toThrow('Incorrect OIB');
    });
  });

  describe('oib cast to oib is noop', () => {
    it('should accept another OIB instance', () => {
      const o = new OIB(new OIB(TEST_VALID_OIB));
      expect(o.toString()).toBe(TEST_VALID_OIB);
    });
  });

  describe('verify', () => {
    it('should pass for valid OIB', () => {
      expect(() => OIB.verify(TEST_VALID_OIB)).not.toThrow();
    });

    it('should fail for invalid checksum', () => {
      expect(() => OIB.verify('12312312315')).toThrow('Incorrect OIB');
    });

    it('should fail for non-numeric OIB', () => {
      expect(() => OIB.verify('1234567890a')).toThrow('OIB must have exactly 11 digits');
    });
  });

  describe('equals', () => {
    it('should return true for equal OIBs', () => {
      const oib1 = new OIB(TEST_VALID_OIB);
      const oib2 = new OIB(TEST_VALID_OIB);
      expect(oib1.equals(oib2)).toBe(true);
    });

    it('should return false for different OIBs', () => {
      const oib1 = new OIB('12345678903');
      const oib2 = new OIB('12312312316');
      expect(oib1.equals(oib2)).toBe(false);
    });
  });
});
