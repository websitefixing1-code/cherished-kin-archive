export const CUSTOMER_EMAIL_CATEGORIES = [
  { key: "order_confirmation", label: "Order confirmations", description: "A receipt when you place an order." },
  { key: "order_status", label: "Order status updates", description: "Changes such as processing, cancellation or completion." },
  { key: "payment_confirmation", label: "Payment confirmations", description: "Confirmed payments and wallet purchase receipts." },
  { key: "delivery", label: "Digital delivery updates", description: "Confirmation that your top-up or digital order is complete." },
  { key: "account", label: "Optional account notices", description: "Non-essential updates about your account." },
  { key: "promotions", label: "Offers and promotions", description: "Discounts and promotional offers. Off unless you opt in." },
  { key: "announcements", label: "Store announcements", description: "Optional store news and service announcements." },
] as const;

export const ADMIN_EMAIL_CATEGORIES = [
  { key: "new_order", label: "New orders" },
  { key: "pending_order", label: "Pending reminders" },
  { key: "payment_failed", label: "Failed payments" },
  { key: "email_failed", label: "Email failures" },
  { key: "system_alert", label: "System alerts" },
] as const;

export type CustomerEmailCategory = typeof CUSTOMER_EMAIL_CATEGORIES[number]["key"];
export type EmailPreferences = Record<CustomerEmailCategory, boolean> & { enabled: boolean };
export const DEFAULT_EMAIL_PREFERENCES: EmailPreferences = {
  enabled: false, order_confirmation: false, order_status: false,
  payment_confirmation: false, delivery: false, account: false,
  promotions: false, announcements: false,
};
export type EmailSettings = {
  enabled: boolean;
  enabled_types: string[];
  reminder_after_hours: number;
  reminder_interval_hours: number;
  activated_at: string | null;
  last_test_at: string | null;
  sender_email: string | null;
};
export type EmailRecipient = { id: string; email: string; name: string; types: string[]; active: boolean };
export type EmailQueueRow = {
  id: string; recipient_email: string; category: string; subject: string;
  order_id: string | null; status: string; attempts: number; created_at: string;
  sent_at: string | null; error_message: string | null; provider_message_id: string | null;
  recipient_kind: string; user_id: string | null; payload: Record<string, unknown>;
  lease_owner: string | null;
};
export type EmailAttempt = {
  id: number; outbox_id: string; attempt: number; status: string;
  http_status: number | null; error_message: string | null; created_at: string;
};
export type EmailAdminData = {
  settings: EmailSettings;
  recipients: EmailRecipient[];
  messages: EmailQueueRow[];
  attempts: EmailAttempt[];
};
export type EmailConnection = { connected: boolean; sender: string | null; message: string };