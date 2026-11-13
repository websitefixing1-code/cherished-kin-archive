// Backend endpoints for managing payment gateway credentials & UG MLBB API keys securely
import { RELEVANT_SECRET_NAMES, validateSecretBatch } from "./apiSecretsValidation";

const SUPABASE_PROJECT_REF = "iwcqutzgtpbdowghalnl";
const SUPABASE_URL = "https://iwcqutzgtpbdowghalnl.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml3Y3F1dHpndHBiZG93Z2hhbG5sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEwMDkxNDYsImV4cCI6MjA3NjU4NTE0Nn0.f_NA471WGd5doUunIq39i3kh1NXYA70g1vVwTJU70P4";

export function resolveManagementToken(environment: Record<string, string | undefined>): string | undefined {
  return environment.SUPABASE_ACCESS_TOKEN || environment.EXTERNAL_DB_MANAGEMENT_TOKEN;
}

async function verifyAdmin(request: Request): Promise<{ isAdmin: boolean; error?: string; user?: any }> {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { isAdmin: false, error: "Missing authentication token" };
  }

  const token = authHeader.replace("Bearer ", "").trim();
  try {
    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
      },
    });

    if (!userRes.ok) {
      return { isAdmin: false, error: "Invalid session" };
    }

    const userData = await userRes.json();

    // This exception remains until the owner's database-backed role is verified separately.
    if (userData?.email?.toLowerCase() === "abhiraj1@gmail.com") {
      return { isAdmin: true, user: userData };
    }

    // Check role in public.user_roles via rest api
    const roleRes = await fetch(
      `${SUPABASE_URL}/rest/v1/user_roles?user_id=eq.${userData.id}&select=role`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (roleRes.ok) {
      const roles: { role: string }[] = await roleRes.json();
      const hasAdminRole = roles.some((r) => ["admin", "super_admin", "developer"].includes(r.role));
      if (hasAdminRole) {
        return { isAdmin: true, user: userData };
      }
    }

    return { isAdmin: false, error: "Admin permission required" };
  } catch (err: any) {
    return { isAdmin: false, error: err?.message || "Failed to verify authorization" };
  }
}

export async function handleAdminApiRequest(request: Request): Promise<Response | null> {
  const url = new URL(request.url);

  if (!url.pathname.startsWith("/api/admin/")) {
    return null;
  }

  // Handle CORS preflight
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  const auth = await verifyAdmin(request);
  if (!auth.isAdmin) {
    return new Response(JSON.stringify({ error: auth.error || "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const managementToken = resolveManagementToken({
    SUPABASE_ACCESS_TOKEN: process.env.SUPABASE_ACCESS_TOKEN,
    EXTERNAL_DB_MANAGEMENT_TOKEN: process.env.EXTERNAL_DB_MANAGEMENT_TOKEN,
  });

  // POST /api/admin/test-saved-supabase-connection — check credentials held as project secrets.
  if (url.pathname === "/api/admin/test-saved-supabase-connection" && request.method === "POST") {
    const savedToken = process.env["EXTERNAL_DB_MANAGEMENT_TOKEN"];
    const savedDbPassword = process.env["EXTERNAL_DB_PASSWORD"];
    const jsonHeaders = {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    };

    if (!savedToken || !savedDbPassword) {
      return new Response(
        JSON.stringify({
          error: "Saved credentials are not available. Add both values through the secure credential form, then try again.",
        }),
        { status: 400, headers: jsonHeaders },
      );
    }

    try {
      const { testExternalSupabase } = await import("./supabaseConnectionTest.server");
      const result = await testExternalSupabase(savedToken, savedDbPassword, SUPABASE_PROJECT_REF);
      return new Response(JSON.stringify(result), { status: 200, headers: jsonHeaders });
    } catch {
      return new Response(JSON.stringify({ error: "The connection test could not be completed." }), {
        status: 500,
        headers: jsonHeaders,
      });
    }
  }

  // 1. GET /api/admin/secrets-status
  if (url.pathname === "/api/admin/secrets-status" && request.method === "GET") {
    try {
      if (!managementToken) {
        return new Response(
          JSON.stringify({
            error: "SUPABASE_ACCESS_TOKEN not configured on server",
            secrets: [],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      const res = await fetch(
        `https://api.supabase.com/v1/projects/${SUPABASE_PROJECT_REF}/secrets`,
        {
          headers: { Authorization: `Bearer ${managementToken}` },
        }
      );

      if (!res.ok) {
        const text = await res.text();
        return new Response(
          JSON.stringify({ error: `Supabase API error: ${text}`, secrets: [] }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }

      const allSecrets: { name: string; updated_at?: string }[] = await res.json();
      const existingNames = new Set(allSecrets.map((s) => s.name));

      const statusList = RELEVANT_SECRET_NAMES.map((name) => ({
        name,
        isConfigured: existingNames.has(name),
        updatedAt: allSecrets.find((s) => s.name === name)?.updated_at,
      }));

      return new Response(JSON.stringify({ success: true, secrets: statusList }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (err: any) {
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  // 2. POST /api/admin/save-secrets
  if (url.pathname === "/api/admin/save-secrets" && request.method === "POST") {
    try {
      if (!managementToken) {
        return new Response(
          JSON.stringify({ error: "SUPABASE_ACCESS_TOKEN not configured on server" }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }

      const body: unknown = await request.json();
      const input = body && typeof body === "object" ? (body as Record<string, unknown>).secrets : undefined;
      const validation = validateSecretBatch(input);
      if (!validation.ok) {
        return new Response(JSON.stringify({ error: validation.error }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }
      const { payload } = validation;

      const saveRes = await fetch(
        `https://api.supabase.com/v1/projects/${SUPABASE_PROJECT_REF}/secrets`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${managementToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (!saveRes.ok) {
        const errText = await saveRes.text();
        return new Response(
          JSON.stringify({ error: `Failed to save secrets: ${errText}` }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ success: true, count: payload.length, updated: payload.map((p) => p.name) }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    } catch (err: any) {
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  // 3. POST /api/admin/test-ug
  if (url.pathname === "/api/admin/test-ug" && request.method === "POST") {
    try {
      const authHeader = request.headers.get("Authorization")!;
      const ugRes = await fetch(`${SUPABASE_URL}/functions/v1/ug-mlbb`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
          Authorization: authHeader,
        },
        body: JSON.stringify({ action: "health" }),
      });

      const data = await ugRes.json();
      return new Response(JSON.stringify({ status: ugRes.status, ...data }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (err: any) {
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  // POST /api/admin/test-supabase-connection — verify external Supabase credentials
  if (url.pathname === "/api/admin/test-supabase-connection" && request.method === "POST") {
    try {
      const body = (await request.json()) as { token?: string; dbPassword?: string };
      const token = (body.token ?? "").trim();
      const dbPassword = body.dbPassword ?? "";
      if (!token || !dbPassword) {
        return new Response(
          JSON.stringify({ error: "Enter both the API token and the database password." }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }
      const { testExternalSupabase } = await import("./supabaseConnectionTest.server");
      const result = await testExternalSupabase(token, dbPassword, SUPABASE_PROJECT_REF);
      return new Response(JSON.stringify(result), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    } catch (err: any) {
      return new Response(JSON.stringify({ error: err?.message || "Test failed" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  // 4. POST /api/admin/test-payment
  if (url.pathname === "/api/admin/test-payment" && request.method === "POST") {
    try {
      const authHeader = request.headers.get("Authorization")!;
      const payRes = await fetch(`${SUPABASE_URL}/functions/v1/create-payment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
          Authorization: authHeader,
        },
        body: JSON.stringify({
          amount: 10,
          purpose: "connectivity_test",
          site_url: "https://babagamingstore.com",
        }),
      });

      const text = await payRes.text();
      let parsed: any;
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = { raw: text };
      }

      const isConfigured = payRes.status === 200 || !text.includes("Payment gateway is not configured");

      return new Response(
        JSON.stringify({
          status: payRes.status,
          isConfigured,
          data: parsed,
          message:
            payRes.status === 200
              ? "Payment Gateway responded successfully!"
              : parsed?.error || "Gateway returned response",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    } catch (err: any) {
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }
  }

  return null;
}
