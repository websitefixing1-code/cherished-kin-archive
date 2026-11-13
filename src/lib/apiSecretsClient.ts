import { supabase } from "@/integrations/supabase/client";

export interface SecretItem {
  name: string;
  isConfigured: boolean;
  updatedAt?: string;
}

export interface SaveSecretPayload {
  name: string;
  value: string;
}

async function getAuthToken(): Promise<string> {
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) {
    throw new Error("You must be logged in as an administrator to manage API credentials.");
  }
  return token;
}

export async function fetchSecretsStatus(): Promise<{ success: boolean; secrets: SecretItem[]; error?: string }> {
  try {
    const token = await getAuthToken();
    const res = await fetch("/api/admin/secrets-status", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    if (!res.ok) {
      return { success: false, secrets: [], error: data.error || "Failed to load secrets status" };
    }
    return data;
  } catch (err: any) {
    return { success: false, secrets: [], error: err.message };
  }
}

export async function saveApiSecrets(
  secrets: SaveSecretPayload[]
): Promise<{ success: boolean; count?: number; updated?: string[]; error?: string }> {
  try {
    const token = await getAuthToken();
    const res = await fetch("/api/admin/save-secrets", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ secrets }),
    });

    const data = await res.json();
    if (!res.ok) {
      return { success: false, error: data.error || "Failed to save API secrets" };
    }
    return data;
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function testPaymentGateway(): Promise<{
  success: boolean;
  isConfigured?: boolean;
  message?: string;
  data?: any;
  error?: string;
}> {
  try {
    const token = await getAuthToken();
    const res = await fetch("/api/admin/test-payment", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    return {
      success: res.ok,
      isConfigured: data.isConfigured,
      message: data.message,
      data: data.data,
      error: data.error,
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

export async function testUgApi(): Promise<{
  success: boolean;
  products_ok?: boolean;
  auth_ok?: boolean;
  auth_error?: any;
  latency_ms?: number;
  error?: string;
}> {
  try {
    const token = await getAuthToken();
    const res = await fetch("/api/admin/test-ug", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    return {
      success: res.ok && data.success !== false,
      products_ok: data.products_ok,
      auth_ok: data.auth_ok,
      auth_error: data.auth_error,
      latency_ms: data.latency_ms,
      error: data.error,
    };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}
