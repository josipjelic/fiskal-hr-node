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
   * See https://regos.hr/app/uploads/2018/07/KONTROLA-OIB-a.pdf
   */
  private static _calcChecksum(val: string): number {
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
   * If not, throws Error with an appropriate message
   */
  static verify(val: string): void {
    if (!/^\d{11}$/.test(val)) {
      throw new Error('OIB must have exactly 11 digits');
    }

    const csum = this._calcChecksum(val);
    if (csum !== parseInt(val[10])) {
      throw new Error(
        `Incorrect OIB (control digit ${val[10]}, expected ${csum})`
      );
    }
  }
}
