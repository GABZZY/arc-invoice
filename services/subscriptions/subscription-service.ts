export type BillingInterval = "weekly" | "monthly" | "quarterly" | "yearly";

export class SubscriptionService {
  async createSchedule(interval: BillingInterval, invoiceTemplateId: string) {
    return {
      id: "sub_local",
      interval,
      invoiceTemplateId,
      status: "active"
    };
  }
}
