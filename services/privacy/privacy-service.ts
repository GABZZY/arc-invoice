export interface PrivacyAdapter {
  encryptAmount(amount: string): Promise<string>;
  revealAmount(ciphertext: string, viewer: string): Promise<string>;
}

export class PlaceholderPrivacyAdapter implements PrivacyAdapter {
  async encryptAmount(amount: string): Promise<string> {
    return `pending-arc-privacy:${amount}`;
  }

  async revealAmount(ciphertext: string, _viewer: string): Promise<string> {
    return ciphertext.replace("pending-arc-privacy:", "");
  }
}
