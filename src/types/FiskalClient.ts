import * as fs from 'fs';
import * as soap from 'soap';
import { v4 as uuidv4 } from 'uuid';
import { Signer } from './Signer';
import { Verifier } from './Verifier';
import { Invoice } from './Invoice';
import { Document } from './Document';
import { ResponseError } from '../errors';

/**
 * Client for Fiskalizacija SOAP web service
 */
export class FiskalClient {
  public readonly signer: Signer;
  public readonly verifier: Verifier;
  private client?: soap.Client;
  private wsdlPath: string;
  private caPemPath: string;

  constructor(
    caPemPath: string,
    wsdlPath: string,
    signer: Signer,
    verifier: Verifier
  ) {
    if (!fs.existsSync(caPemPath)) {
      throw new Error('FINA combined CA certificate file not found');
    }

    if (!fs.existsSync(wsdlPath)) {
      throw new Error('Fiskalizacija WSDL file not found');
    }

    this.caPemPath = caPemPath;
    this.wsdlPath = wsdlPath;
    this.signer = signer;
    this.verifier = verifier;
  }

  /**
   * Initialize the SOAP client
   */
  private async initializeClient(): Promise<void> {
    if (this.client) {
      return;
    }

    const options: any = {
      // Configure SSL/TLS with CA certificate
      ca: fs.readFileSync(this.caPemPath),
      rejectUnauthorized: true,
    };

    this.client = await soap.createClientAsync(this.wsdlPath, options);
  }

  /**
   * Test service integration using the "echo" service
   */
  async testService(testMessage: string = 'ping'): Promise<void> {
    await this.initializeClient();
    
    try {
      const [result] = await this.client!.echoAsync(testMessage);
      if (result !== testMessage) {
        throw new Error(
          `Test echo service returned '${result}', expected '${testMessage}'`
        );
      }
    } catch (error) {
      throw new Error(`Echo service test failed: ${error}`);
    }
  }

  /**
   * Create request header (tns:Zaglavlje) to attach to the request
   */
  private createRequestHeader(messageId?: string, dt?: Date): any {
    const id = messageId || uuidv4();
    const date = dt || new Date();
    
    return {
      IdPoruke: id,
      DatumVrijeme: this.formatDateTimeForWs(date),
    };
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
   * Call service method with error handling
   */
  private async callService(serviceMethod: string, requestKwargs: any): Promise<any> {
    await this.initializeClient();
    
    try {
      const method = this.client![serviceMethod + 'Async'];
      if (!method) {
        throw new Error(`Service method ${serviceMethod} not found`);
      }
      
      const [result] = await method(requestKwargs);
      return result;
    } catch (error: any) {
      if (error.body) {
        // Parse SOAP fault
        throw ResponseError.fromFaultResponse(error.body);
      }
      throw error;
    }
  }

  /**
   * Check invoice (only available in demo mode)
   */
  async checkInvoice(invoice: Invoice): Promise<any> {
    const body = invoice.toWsObject();
    const requestKwargs = {
      Zaglavlje: this.createRequestHeader(),
      Racun: body,
    };

    const response = await this.callService('provjera', requestKwargs);
    return response.Racun;
  }

  /**
   * Submit invoice to the service
   */
  async submitInvoice(invoice: Invoice): Promise<string> {
    const body = invoice.toWsObject();
    const requestKwargs = {
      Zaglavlje: this.createRequestHeader(),
      Racun: body,
    };

    const response = await this.callService('racuni', requestKwargs);
    return response.Jir;
  }

  /**
   * Submit document to the service
   */
  async submitDocument(doc: Document): Promise<string> {
    const requestKwargs = {
      Zaglavlje: this.createRequestHeader(),
      PrateciDokument: doc.toWsObject(),
    };

    const response = await this.callService('prateciDokumenti', requestKwargs);
    return response.Jir;
  }

  /**
   * Change payment method for an existing invoice
   */
  async changePaymentMethod(invoice: Invoice): Promise<void> {
    const requestKwargs = {
      Zaglavlje: this.createRequestHeader(),
      Racun: invoice.toWsObject(),
    };

    await this.callService('promijeniNacPlac', requestKwargs);
  }
}
