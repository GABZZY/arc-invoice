export type InvoiceStatus = "draft" | "sent" | "viewed" | "pending" | "paid" | "completed";

export type Invoice = {
  id: string;
  number: string;
  customerName: string;
  total: number;
  currency: string;
  status: InvoiceStatus;
  dueDate: string;
};

export type InvoicePartyDetails = {
  name: string;
  email: string;
  address: string;
  phone: string;
};

export type InvoicePaymentDetails = {
  arcUsdcAddress: string;
  taxNumber: string;
  payoutNote: string;
};

export type InvoiceConversionQuote = {
  currency: string;
  fiatAmount: number;
  rate: number;
};

export type InvoiceDeliveryPayload = {
  invoice: Invoice;
  from: InvoicePartyDetails;
  to: InvoicePartyDetails;
  description: string;
  paymentDetails: InvoicePaymentDetails;
  conversionQuote?: InvoiceConversionQuote;
  paymentLink?: string;
};
