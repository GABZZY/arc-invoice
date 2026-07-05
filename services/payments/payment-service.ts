export type PaymentRequest = {
  invoiceId: string;
  tokenAddress: string;
  amount: string;
};

export class PaymentService {
  async preparePayment(request: PaymentRequest) {
    return {
      ...request,
      settlementCurrency: "USDC",
      status: "prepared"
    };
  }
}
