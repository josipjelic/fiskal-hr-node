/**
 * Osobni Identifikacijski Broj (Personal Identification Number)
 * Croatian tax identification number
 */
export class OIB {
  public readonly value: string;

  constructor(oib: string | OIB) {
    if (oib instanceof OIB) {
      this.value = oib.value;
    } else {
      OIB.verify(oib);
      this.value = oib;
    }
  }

  toString(): string {
    return this.value;
  }

  equals(other: OIB): boolean {
    return this.value === other.value;
  }

  /**
   * Calculate checksum for OIB validation
   */
  private static calcChecksum(val: string): number {
    // See https://regos.hr/app/uploads/2018/07/KONTROLA-OIB-a.pdf
    let csum = 10;
    for (let i = 0; i < 10; i++) {
      csum = (parseInt(val[i]) + csum) % 10;
      if (csum === 0) {
        csum = 10;
      }
      csum = (csum * 2) % 11;
    }
    return (11 - csum) % 10;
  }

  /**
   * Verify that the passed value is a valid OIB number
   */
  static verify(val: string): void {
    if (!/^\d{11}$/.test(val)) {
      throw new Error('OIB must have exactly 11 digits');
    }

    const expectedChecksum = this.calcChecksum(val);
    const actualChecksum = parseInt(val[10]);
    
    if (expectedChecksum !== actualChecksum) {
      throw new Error(
        `Incorrect OIB (control digit ${val[10]}, expected ${expectedChecksum})`
      );
    }
  }
}
