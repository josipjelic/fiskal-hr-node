# fiskal-hr-node

Node.js/TypeScript client for Croatian tax authority [Fiskalizacija](https://www.porezna-uprava.hr/HR_Fiskalizacija/Stranice/FiskalizacijaNovo.aspx) service.

This is a Node.js port of the Python [fiskal-hr](https://github.com/senko/fiskal-hr) library.

## Scope

The package provides full integration with the Fiskalizacija service, including:

* checking invoice details in test (DEMO) mode - `FiskalClient.checkInvoice()`
* submitting an invoice - `FiskalClient.submitInvoice()`
* submitting a fiscalization document - `FiskalClient.submitDocument()`
* changing the payment method - `FiskalClient.changePaymentMethod()`

## Requirements

You'll need your client certificate, Fiskalizacija service certificate and FINA root CA certificates. Read the [integration guide](../doc/integration.md) for detailed steps how to get and prepare the certificates.

## Installation

```sh
npm install fiskal-hr-node
```

## Quickstart

1. Make sure you have your certificates ready, then initialize the fiskal client:

```typescript
import { 
  FiskalClient, 
  Invoice, 
  Signer, 
  Verifier,
  TaxItem,
  Fee,
  PaymentMethod 
} from 'fiskal-hr-node';

const signer = new Signer("path/to/your-client-cert.pem"); // if encrypted, you'll need the password as well
const verifier = new Verifier("path/to/service-cert.pem", ["path/to/fina-demo-ca-combined.pem"]);
const fiskalClient = new FiskalClient(
  "path/to/fina-demo-ca-combined.pem",
  "path/to/wsdl/FiskalizacijaService.wsdl",
  signer,
  verifier,
);
```

2. Check communication with the service:

```typescript
await fiskalClient.testService();
```

This sends a "ping" message to the echo service, to check that basic connectivity is working. If there's an error, the `testService()` method will throw an exception.

3. Create a test invoice and ask the service to do sanity checks on it (this only works in the demo mode):

```typescript
const invoice = new Invoice(fiskalClient, {
  oib: "YOUR-OIB",
  invoiceNumber: "1/X/1",
  total: 100,
  vat: [new TaxItem(80, 25, 20)], // base: 80, rate: 25%, amount: 20
  paymentMethod: PaymentMethod.CASH
});

await fiskalClient.checkInvoice(invoice);
```

If there are any errors, the `checkInvoice()` method will throw `ResponseError` with the error details.

Note that this does only basic sanity checking. For example, it will not check if the point of sale location (code `X` in the invoice number in this example) is registered.

## API Reference

### Classes

#### FiskalClient

Main client for communicating with the Fiskalizacija service.

```typescript
const client = new FiskalClient(caPemPath, wsdlPath, signer, verifier);
```

**Methods:**
- `testService(message?: string): Promise<void>` - Test connectivity
- `checkInvoice(invoice: Invoice): Promise<any>` - Check invoice (demo mode only)
- `submitInvoice(invoice: Invoice): Promise<string>` - Submit invoice, returns JIR
- `submitDocument(doc: Document): Promise<string>` - Submit document, returns JIR
- `changePaymentMethod(invoice: Invoice): Promise<void>` - Change payment method

#### Invoice

Represents an invoice for fiscalization.

```typescript
const invoice = new Invoice(client, {
  oib: "12345678901",
  invoiceNumber: "1/SHOP/1",
  total: 125.00,
  isVatRegistered: true,
  vat: [new TaxItem(100, 25, 25)],
  paymentMethod: PaymentMethod.CASH
});
```

#### Document

Represents an accompanying document.

```typescript
const document = new Document(client, {
  oib: "12345678901",
  invoiceNumber: "1/SHOP/1",
  total: 125.00
});
```

#### TaxItem

Represents a tax item (VAT or consumption tax).

```typescript
const vatItem = new TaxItem(100, 25, 25); // base: 100, rate: 25%, amount: 25
```

#### Fee

Represents a fee item.

```typescript
const fee = new Fee("Service Fee", 10.00);
```

#### OIB

Croatian tax identification number with validation.

```typescript
const oib = new OIB("12345678901");
```

### Enums

#### PaymentMethod

- `PaymentMethod.CASH` - Cash (Gotovina)
- `PaymentMethod.CARD` - Card (Kartica)
- `PaymentMethod.CHECK` - Check (Ček)
- `PaymentMethod.WIRE` - Wire transfer (Virmansko plaćanje)
- `PaymentMethod.OTHER` - Other (Ostalo)

#### SequenceScope

- `SequenceScope.LOCATION` - Location level sequencing
- `SequenceScope.DEVICE` - Device level sequencing

## Testing

This package includes comprehensive unit tests. To run the tests:

```sh
npm test
```

For test coverage:

```sh
npm run test:coverage
```

The tests do not contact Fiskalizacija service or any other external service, nor do they require actual certificates. They are entirely self-contained.

## Development

Build the project:

```sh
npm run build
```

Run linting:

```sh
npm run lint
```

## Contributing

Found a bug or think something can be improved? All contributions are welcome!

Before changing any code, please open a GitHub issue explaining what you'd like to do. This will ensure that your planned contribution fits well with the rest of the package and minimize the chance your pull request will be rejected.

If changing any code, please ensure that after your changes:

* all tests pass and the code coverage remains high
* ESLint finds no problems
* the code doesn't depend on any external service

## Differences from Python Version

This Node.js version maintains API compatibility with the Python version where possible, but includes some TypeScript-specific improvements:

- Full TypeScript support with type definitions
- Promise-based async API instead of synchronous calls
- Modern ES6+ features and syntax
- Enhanced error handling with typed exceptions

## Copyright and License

Copyright (C) 2024 - Ported from the original Python fiskal-hr library by Senko Rasic

This package may be used and distributed under the terms of MIT license. See the [LICENSE](LICENSE) file for details.

## Original Python Library

This is a port of the excellent Python library [fiskal-hr](https://github.com/senko/fiskal-hr) by Senko Rasic. All credit for the original design and implementation goes to the original author.
