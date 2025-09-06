import { ResponseErrorEnum, getErrorMessage } from '../enums';

/**
 * Response error detail from Fiskalizacija service
 */
export class ResponseErrorDetail {
  public readonly code: ResponseErrorEnum;
  public readonly message: string;

  constructor(code: string, message: string) {
    this.code = Object.values(ResponseErrorEnum).find(e => e === code) || ResponseErrorEnum.SERVER_ERROR;
    this.message = message;
  }

  toString(): string {
    return `${this.code}: ${this.message}`;
  }

  static parseResponse(response: any): ResponseErrorDetail[] {
    if (!response?.Greske?.Greska) {
      return [];
    }

    const errors = Array.isArray(response.Greske.Greska) 
      ? response.Greske.Greska 
      : [response.Greske.Greska];

    return errors
      .filter((item: any) => item.SifraGreske !== ResponseErrorEnum.NO_ERROR)
      .map((item: any) => new ResponseErrorDetail(item.SifraGreske, item.PorukaGreske));
  }
}

/**
 * Response error from Fiskalizacija service
 */
export class ResponseError extends Error {
  public readonly details: ResponseErrorDetail[];

  constructor(details: ResponseErrorDetail[]) {
    const message = 'Service error: ' + details.map(d => d.code).join(', ');
    super(message);
    this.name = 'ResponseError';
    this.details = details;
  }

  static fromFaultResponse(faultResponse: any): ResponseError {
    const errorDetails = ResponseErrorDetail.parseResponse(faultResponse);
    return new ResponseError(errorDetails);
  }
}
