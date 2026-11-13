/** Fail closed on malformed authoritative Ez2Topup responses. */
export function validProviderStatus(httpOk: boolean, value: unknown): boolean {
  if (!httpOk || !value || typeof value !== "object") return false;
  const response = value as Record<string, unknown>;
  if (response.success === false || response.paymentStatus == null || ![0, 1, 2].includes(Number(response.paymentStatus))) return false;
  return Number(response.paymentStatus) !== 1 || (Number.isFinite(Number(response.amount)) && Number(response.amount) > 0);
}