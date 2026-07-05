export class VaultService {
  async createLock(amount: string, lockPeriodDays: number) {
    const unlockDate = new Date();
    unlockDate.setDate(unlockDate.getDate() + lockPeriodDays);

    return {
      id: "vault_local",
      amount,
      lockPeriodDays,
      unlockDate: unlockDate.toISOString()
    };
  }
}
