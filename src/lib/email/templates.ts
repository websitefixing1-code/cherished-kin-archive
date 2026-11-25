import { productionUrl } from "@/config/site";
import { escapeEmailHtml } from "./rules";
import type { EmailQueueRow } from "./types";

export function renderEmail(row: Pick<EmailQueueRow, "category" | "payload" | "subject" | "recipient_kind" | "order_id">) {
  const labels: Record<string, string> = {
    order_number: "Order number", customer_name: "Customer", customer_email: "Email", customer_phone: "Phone",
    product: "Product", package: "Package", quantity: "Quantity", amount: "Total (NPR)",
    created_at: "Order date", status: "Status", payment_reference: "Payment reference", reason: "Details", source: "Service",
  };
  const keys = Object.keys(labels).filter(key => key in row.payload && (row.recipient_kind === "admin" || !key.startsWith("customer_")));
  const entries = keys.map(key => [labels[key] ?? key, String(row.payload[key] ?? "Not provided")]);
  const url = row.recipient_kind === "admin"
    ? productionUrl(row.order_id ? `/admin?section=orders&orderId=${encodeURIComponent(row.order_id)}` : "/admin?section=email-settings")
    : productionUrl("/account?tab=settings");
  const text = [row.subject, "", ...entries.map(([key, value]) => `${key}: ${value}`), "", `View ${row.recipient_kind === "admin" ? "dashboard" : "account"}: ${url}`, "", "Baba Gaming"].join("\n");
  // Email markup uses inline attributes for compatibility; the website keeps its semantic theme tokens.
  const html = `<html><body><main><h1>${escapeEmailHtml(row.subject)}</h1><table cellpadding="8">${entries.map(([key, value]) => `<tr><th align="left">${escapeEmailHtml(key)}</th><td>${escapeEmailHtml(value)}</td></tr>`).join("")}</table><p><a href="${escapeEmailHtml(url)}">View ${row.recipient_kind === "admin" ? "dashboard" : "account"}</a></p><p>Baba Gaming</p></main></body></html>`;
  return { text, html };
}