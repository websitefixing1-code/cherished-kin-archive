// EZ2Topup provider helpers. Credentials never leave the server.
import { validProviderStatus } from "./providerVerification.ts";
const API_BASE = "https://payment.ez2topup.com/v2";
const toBase64Url = (bytes)=>{
  let bin = "";
  bytes.forEach((b)=>bin += String.fromCharCode(b));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
/** AES-256-GCM encrypt a payload with a SHA-256 derived key, packed as iv|tag|ciphertext (base64url). */ export const encryptPayload = async (payload, secretKey)=>{
  const keyMaterial = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secretKey));
  const key = await crypto.subtle.importKey("raw", keyMaterial, {
    name: "AES-GCM"
  }, false, [
    "encrypt"
  ]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(payload));
  // WebCrypto returns ciphertext||tag; the provider expects iv||tag||ciphertext.
  const encrypted = new Uint8Array(await crypto.subtle.encrypt({
    name: "AES-GCM",
    iv,
    tagLength: 128
  }, key, encoded));
  const ciphertext = encrypted.slice(0, encrypted.length - 16);
  const tag = encrypted.slice(encrypted.length - 16);
  const packed = new Uint8Array(iv.length + tag.length + ciphertext.length);
  packed.set(iv, 0);
  packed.set(tag, iv.length);
  packed.set(ciphertext, iv.length + tag.length);
  return toBase64Url(packed);
};
/** Seamless JSON API (Self QR). */ export const SEAMLESS_URL = `${API_BASE}/api/`;
export const getCredentials = ()=>{
  const apiToken = Deno.env.get("EZ2TOPUP_API_TOKEN");
  const secretKey = Deno.env.get("EZ2TOPUP_SECRET_KEY");
  if (!apiToken || !secretKey) throw new Error("Payment gateway is not configured");
  return {
    apiToken,
    secretKey
  };
};
/** Create a payment with the provider's seamless API. */ export const createProviderPayment = async (input)=>{
  const { apiToken, secretKey } = getCredentials();
  const payload = {
    api_token: apiToken,
    amount: input.amount.toFixed(2),
    order_id: input.orderId,
    remarks: input.remarks,
    callback_url: input.callbackUrl,
    return_url: input.returnUrl,
    _ts: Math.floor(Date.now() / 1000)
  };
  const token = await encryptPayload(payload, secretKey);
  const res = await fetch(`${API_BASE}/api/`, {
    signal: AbortSignal.timeout(15000),
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      token
    })
  });
  const text = await res.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch  {
    throw new Error("Unexpected response from payment provider");
  }
  return json;
};
/** Read the authoritative payment status from the provider. */ export const fetchProviderStatus = async (orderId)=>{
  const { apiToken } = getCredentials();
  const url = `${API_BASE}/api/torder_status?order_id=${encodeURIComponent(orderId)}&api_token=${encodeURIComponent(apiToken)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  const json = await res.json().catch(()=>({}));
  if (!validProviderStatus(res.ok, json)) throw new Error("Payment provider returned an unverified status");
  return json;
};
export const mapStatus = (paymentStatus, qrScanned)=>{
  const ps = Number(paymentStatus ?? 0);
  if (ps === 1) return "SUCCESS";
  if (ps === 2) return "FAILED";
  return Number(qrScanned ?? 0) === 1 ? "SCANNED" : "PENDING";
};
