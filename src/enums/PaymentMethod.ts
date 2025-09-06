/**
 * Payment method enumeration for Croatian Fiskalizacija
 */
export enum PaymentMethod {
  /** Gotovina - Cash */
  CASH = 'G',
  /** Kartica - Card */
  CARD = 'K',
  /** Ček - Check */
  CHECK = 'C',
  /** Virmansko plaćanje - Wire transfer */
  WIRE = 'T',
  /** Ostalo - Other */
  OTHER = 'O',
}
