// Verifies external Supabase credentials: a Management API token and the database password.
import postgres from "postgres";

export const EXTERNAL_SUPABASE_REF = "iwcqutzgtpbdowghalnl";

export type CheckResult = { ok: boolean; message: string; detail?: string };

export interface ConnectionTestResult {
  success: boolean;
  projectRef: string;
  token: CheckResult;
  database: CheckResult;
}

type PoolerEntry = {
  db_host: string;
  db_port: number;
  db_user: string;
  db_name: string;
  database_type?: string;
  pool_mode?: string;
};

export async function testExternalSupabase(
  token: string,
  dbPassword: string,
  projectRef = EXTERNAL_SUPABASE_REF,
): Promise<ConnectionTestResult> {
  const result: ConnectionTestResult = {
    success: false,
    projectRef,
    token: { ok: false, message: "Not tested" },
    database: { ok: false, message: "Not tested" },
  };

  // 1. Management API token
  let pooler: PoolerEntry | undefined;
  try {
    const res = await fetch(`https://api.supabase.com/v1/projects/${projectRef}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401) {
      result.token = { ok: false, message: "API token is invalid or expired." };
    } else if (res.status === 403 || res.status === 404) {
      result.token = {
        ok: false,
        message: "API token is valid but has no access to this project.",
      };
    } else if (!res.ok) {
      result.token = {
        ok: false,
        message: `Supabase API returned an error (${res.status}).`,
        detail: (await res.text()).slice(0, 300),
      };
    } else {
      const project = (await res.json()) as { name?: string; region?: string; status?: string };
      result.token = {
        ok: true,
        message: `API token is valid. Project "${project.name ?? projectRef}" (${project.region ?? "unknown region"}, ${project.status ?? "unknown status"}).`,
      };
      const pRes = await fetch(
        `https://api.supabase.com/v1/projects/${projectRef}/config/database/pooler`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (pRes.ok) {
        const list = (await pRes.json()) as PoolerEntry[];
        pooler =
          list.find((p) => p.database_type === "PRIMARY" && p.pool_mode === "session") ??
          list.find((p) => p.database_type === "PRIMARY") ??
          list[0];
      }
    }
  } catch (err: any) {
    result.token = { ok: false, message: "Could not reach the Supabase API.", detail: err?.message };
  }

  // 2. Database password
  if (!pooler) {
    result.database = {
      ok: false,
      message: result.token.ok
        ? "Could not read the database connection settings for this project."
        : "Skipped: a valid API token is needed to find the database address.",
    };
  } else {
    const sql = postgres({
      host: pooler.db_host,
      port: pooler.db_port,
      user: pooler.db_user,
      database: pooler.db_name || "postgres",
      password: dbPassword,
      ssl: "require",
      prepare: false,
      max: 1,
      connect_timeout: 10,
      idle_timeout: 1,
    });
    try {
      const rows = await sql`select current_database() as db, version() as version`;
      result.database = {
        ok: true,
        message: `Database password is correct. Connected to "${rows[0]?.db}".`,
        detail: String(rows[0]?.version ?? "").split(" on ")[0],
      };
    } catch (err: any) {
      const msg = String(err?.message ?? err);
      result.database = {
        ok: false,
        message: /password|authentication/i.test(msg)
          ? "Database password is incorrect."
          : "Could not connect to the database.",
        detail: msg.slice(0, 300),
      };
    } finally {
      await sql.end({ timeout: 2 }).catch(() => {});
    }
  }

  result.success = result.token.ok && result.database.ok;
  return result;
}
