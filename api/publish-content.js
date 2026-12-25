
import { createClient } from "@supabase/supabase-js";

const ALLOWED_ROLES = [
  "super_admin",
  "admin",
  "content_editor",
];

const ADMIN_ORIGIN = "https://shreemsolution.co.in";

function send(res, status, payload) {
  res.setHeader("Cache-Control", "no-store");
  return res.status(status).json(payload);
}

async function authenticate(req, supabase) {
  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7).trim()
    : "";

  if (!token) return { error: "Authentication required.", status: 401 };

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(token);

  if (authError || !user) {
    return { error: "Session expired. Please sign in again.", status: 401 };
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw new Error("Unable to verify permissions.");

  if (
    !profile?.is_active ||
    !ALLOWED_ROLES.includes(profile.role)
  ) {
    return { error: "You do not have publishing permission.", status: 403 };
  }

  return { user, profile };
}

export default async function handler(req, res) {
  if (!["GET", "POST"].includes(req.method)) {
    res.setHeader("Allow", "GET, POST");
    return send(res, 405, { error: "Method not allowed." });
  }

  const origin = req.headers.origin;

  if (origin && origin !== ADMIN_ORIGIN) {
    return send(res, 403, { error: "Origin not allowed." });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const deployHookUrl = process.env.VERCEL_DEPLOY_HOOK_URL;

  if (!supabaseUrl || !serviceRoleKey) {
    return send(res, 500, { error: "Publishing service is not configured." });
  }

  let supabase;
  let lockId = null;
  let deploymentAccepted = false;

  try {
    supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const auth = await authenticate(req, supabase);

    if (auth.error) {
      return send(res, auth.status, { error: auth.error });
    }

    // GET: return the current publication status.
    if (req.method === "GET") {
      const { data: state, error } = await supabase
        .from("content_publish_state")
        .select("revision, last_triggered_revision, deploy_lock_expires_at")
        .eq("id", 1)
        .single();

      if (error) throw new Error("Unable to read publication status.");

      const lockActive =
        state.deploy_lock_expires_at &&
        new Date(state.deploy_lock_expires_at).getTime() > Date.now();

      const pending =
        Number(state.revision) > Number(state.last_triggered_revision);

      return send(res, 200, {
        status: lockActive ? "deploying" : pending ? "pending" : "clean",
        revision: Number(state.revision),
      });
    }

    // POST: start one publication.
    if (!deployHookUrl) {
      return send(res, 500, { error: "Deploy Hook is not configured." });
    }

    const { data: claimData, error: claimError } = await supabase.rpc(
      "claim_content_publish"
    );

    if (claimError) {
      throw new Error("Unable to claim the publication lock.");
    }

    const claim = Array.isArray(claimData) ? claimData[0] : claimData;

    if (!claim?.claimed) {
      const { data: state, error } = await supabase
        .from("content_publish_state")
        .select("revision, last_triggered_revision, deploy_lock_expires_at")
        .eq("id", 1)
        .single();

      if (error) throw new Error("Unable to check publication status.");

      const lockActive =
        state.deploy_lock_expires_at &&
        new Date(state.deploy_lock_expires_at).getTime() > Date.now();

      if (lockActive) {
        return send(res, 409, {
          status: "deploying",
          message: "A publication is already in progress.",
        });
      }

      if (Number(state.revision) <= Number(state.last_triggered_revision)) {
        return send(res, 200, {
          status: "no_changes",
          message: "Your website is already up to date.",
        });
      }

      return send(res, 409, {
        status: "publishing",
        message: "Another publication request is being processed.",
      });
    }

    lockId = claim.lock_id;

    const hookResponse = await fetch(deployHookUrl, {
      method: "POST",
      signal: AbortSignal.timeout(15000),
    });

    if (!hookResponse.ok) {
      throw new Error("Vercel did not accept the deployment request.");
    }

    deploymentAccepted = true;

    return send(res, 202, {
      status: "deploying",
      revision: Number(claim.claimed_revision),
      message: "Website publication has been triggered.",
    });
  } catch (error) {
    if (supabase && lockId && !deploymentAccepted) {
      await supabase.rpc("release_content_publish", {
        p_lock_id: lockId,
        p_success: false,
      });
    }

    console.error(
      "Content publication error:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return send(res, 500, {
      error: "Unable to process publication. Please try again.",
    });
  }
}
