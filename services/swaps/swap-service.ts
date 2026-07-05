export class SwapService {
  async quoteSwap(inputToken: string, outputToken: string, amount: string) {
    return {
      inputToken,
      outputToken,
      amount,
      route: "uniswap-v3",
      estimatedOutput: amount
    };
  }
}
