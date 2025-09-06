import * as fs from 'fs';
import * as crypto from 'crypto';
import * as forge from 'node-forge';

/**
 * Digital signature signer for Croatian Fiskalizacija
 */
export class Signer {
  private privateKey: forge.pki.PrivateKey;
  private certificate: forge.pki.Certificate;

  constructor(certPath: string, keyPath?: string, password?: string) {
    const actualKeyPath = keyPath || certPath;
    
    if (!fs.existsSync(certPath)) {
      throw new Error('Company certificate PEM file not found');
    }
    
    if (!fs.existsSync(actualKeyPath)) {
      throw new Error('Company private key PEM file not found');
    }

    try {
      const certPem = fs.readFileSync(certPath, 'utf8');
      this.certificate = forge.pki.certificateFromPem(certPem);
    } catch (error) {
      throw new Error('Cannot load certificate');
    }

    try {
      const keyPem = fs.readFileSync(actualKeyPath, 'utf8');
      this.privateKey = password 
        ? forge.pki.decryptRsaPrivateKey(keyPem, password)
        : forge.pki.privateKeyFromPem(keyPem);
    } catch (error) {
      throw new Error('Cannot load private key');
    }
  }

  /**
   * Sign ZKI payload using the private key
   * 
   * Payload is signed using SHA1+RSA algorithm. The signature is
   * hashed using MD5 digest algorithm. The resulting digest is
   * returned as hexadecimal string.
   */
  signZkiPayload(data: string): string {
    // Sign with RSA-SHA1
    const md = forge.md.sha1.create();
    md.update(data, 'utf8');
    const signature = (this.privateKey as any).sign(md);
    
    // Hash signature with MD5
    const md5Hash = crypto.createHash('md5');
    md5Hash.update(signature, 'binary');
    return md5Hash.digest('hex');
  }

  /**
   * Sign XML document (placeholder - would need full XML signing implementation)
   */
  signDocument(xmlDocument: string): string {
    // This would require a full XML digital signature implementation
    // For now, return the document as-is
    // In a real implementation, this would use xmlsec or similar library
    return xmlDocument;
  }
}
