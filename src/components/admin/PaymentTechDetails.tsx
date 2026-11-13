import { useEffect, useState } from "react";
import { listPaymentEvents, type PaymentEvent, type PaymentRecord } from "@/lib/paymentApi";

/** Full technical record of one payment, for admins and support only. */
export const PaymentTechDetails = ({ payment }: { payment: PaymentRecord }) => {
  const [events, setEvents] = useState<PaymentEvent[] | null>(null);
  useEffect(() => {
    let live = true;
    setEvents(null);
    void listPaymentEvents(payment.order_id).then((e) => live && setEvents(e));
    return () => { live = false; };
  }, [payment.order_id]);

  const facts: [string, unknown][] = [
    ["Error code", payment.error_code],
    ["Error message", payment.error_message],
    ["HTTP status", payment.http_status],
    ["Verification", payment.verification_status],
    ["Credited", payment.credited ? "Yes" : "No"],
    ["Attempts", payment.attempt_count],
    ["Callbacks received", payment.callback_count],
    ["Last callback", payment.last_callback_at && new Date(payment.last_callback_at).toLocaleString()],
    ["Last checked", payment.last_checked_at && new Date(payment.last_checked_at).toLocaleString()],
  ];

  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold">Technical details (support only)</p>
      <div className="rounded-lg border border-border p-3 space-y-1.5 text-xs">
        {facts.filter(([, v]) => v !== null && v !== undefined && v !== "").map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <span className="text-muted-foreground">{k}</span>
            <span className="text-right break-all">{String(v)}</span>
          </div>
        ))}
      </div>
      <p className="text-sm font-semibold">Event log</p>
      {events === null ? (
        <p className="text-xs text-muted-foreground">Loading…</p>
      ) : events.length === 0 ? (
        <p className="text-xs text-muted-foreground">No events recorded for this payment.</p>
      ) : (
        <div className="space-y-2">
          {events.map((e) => (
            <details key={e.id} className="rounded-lg border border-border p-2 text-xs">
              <summary className="cursor-pointer flex flex-wrap gap-x-2">
                <span className="font-semibold">{e.event_type}</span>
                <span className="text-muted-foreground">{e.source}</span>
                {e.status_after && <span>→ {e.status_after}</span>}
                {e.http_status && <span>HTTP {e.http_status}</span>}
                {e.error_code && <span className="text-destructive">{e.error_code}</span>}
                <span className="text-muted-foreground ml-auto">{new Date(e.created_at).toLocaleString()}</span>
              </summary>
              {e.error_message && <p className="mt-2 text-destructive break-all">{e.error_message}</p>}
              {e.request != null && <pre className="mt-2 max-h-48 overflow-auto rounded bg-muted p-2 whitespace-pre-wrap break-all">{JSON.stringify(e.request, null, 2)}</pre>}
              {e.response != null && <pre className="mt-2 max-h-48 overflow-auto rounded bg-muted p-2 whitespace-pre-wrap break-all">{JSON.stringify(e.response, null, 2)}</pre>}
            </details>
          ))}
        </div>
      )}
    </div>
  );
};
