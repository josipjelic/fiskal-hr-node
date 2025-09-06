import { 
  FiskalClient, 
  Invoice, 
  Signer, 
  Verifier,
  TaxItem,
  Fee,
  PaymentMethod,
  SequenceScope
} from '../src';

async function basicExample() {
  try {
    // Initialize the signer and verifier with your certificates
    const signer = new Signer("path/to/your-client-cert.pem", undefined, "password-if-encrypted");
    const verifier = new Verifier("path/to/service-cert.pem", ["path/to/fina-demo-ca-combined.pem"]);
    
    // Create the fiskal client
    const fiskalClient = new FiskalClient(
      "path/to/fina-demo-ca-combined.pem",
      "path/to/wsdl/FiskalizacijaService.wsdl",
      signer,
      verifier,
    );

    // Test the connection
    console.log('Testing service connection...');
    await fiskalClient.testService();
    console.log('✓ Service connection successful');

    // Create an invoice
    const invoice = new Invoice(fiskalClient, {
      oib: "12345678901", // Replace with your OIB
      invoiceNumber: "1/SHOP/1",
      total: 125.00,
      isVatRegistered: true,
      sequenceScope: SequenceScope.LOCATION,
      paymentMethod: PaymentMethod.CASH,
      vat: [
        new TaxItem(100, 25, 25) // base: 100, rate: 25%, amount: 25
      ],
      fees: [
        new Fee("Service Fee", 0) // No additional fees
      ]
    });

    // In demo mode, you can check the invoice without submitting it
    console.log('Checking invoice...');
    const checkResult = await fiskalClient.checkInvoice(invoice);
    console.log('✓ Invoice check successful:', checkResult);

    // Submit the invoice (this will work in production mode)
    console.log('Submitting invoice...');
    const jir = await fiskalClient.submitInvoice(invoice);
    console.log('✓ Invoice submitted successfully. JIR:', jir);

    // Generate QR code link for the invoice
    const qrLink = invoice.getQrLink(jir);
    console.log('QR verification link:', qrLink);

  } catch (error) {
    console.error('Error:', error);
  }
}

// Run the example
if (require.main === module) {
  basicExample();
}
