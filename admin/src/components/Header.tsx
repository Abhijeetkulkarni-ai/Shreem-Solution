
import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  Menu,
  ChevronRight,
  Globe,
  Rocket,
  LoaderCircle,
  CheckCircle2,
} from "lucide-react";

import { supabase } from "../../../src/lib/supabase";

type HeaderProps = {
  title: string;
  email: string;
  fullName: string;
  role: string;
  onMenuClick: () => void;
};

type PublishState = {
  revision: number;
  last_triggered_revision: number;
  deploy_lock_expires_at: string | null;
};

export default function Header({
  title,
  email,
  fullName,
  role,
  onMenuClick,
}: HeaderProps) {
  const displayName = fullName || email.split("@")[0] || "Admin";

  const canPublish = [
    "super_admin",
    "admin",
    "content_editor",
  ].includes(role);

  const [state, setState] = useState<PublishState | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadPublishState = useCallback(async () => {
    if (!canPublish) return;

    const { data, error } = await supabase
      .from("content_publish_state")
      .select(
        "revision, last_triggered_revision, deploy_lock_expires_at"
      )
      .eq("id", 1)
      .single();

    if (!error && data) {
      setState(data as PublishState);
    }
  }, [canPublish]);

  useEffect(() => {
    loadPublishState();

    const interval = window.setInterval(loadPublishState, 10000);

    return () => window.clearInterval(interval);
  }, [loadPublishState]);

  const pendingCount = state
    ? Math.max(
        0,
        state.revision - state.last_triggered_revision
      )
    : 0;

  const deploymentLocked =
    !!state?.deploy_lock_expires_at &&
    new Date(state.deploy_lock_expires_at).getTime() > Date.now();

  async function handlePublish() {
    if (publishing || deploymentLocked || pendingCount === 0) return;

    setPublishing(true);
    setMessage("");
    setError("");

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session?.access_token) {
        throw new Error("Your session expired. Please sign in again.");
      }

      const response = await fetch("/api/publish-content", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Publication failed.");
      }

      if (result.status === "no_changes") {
        setMessage("Your website is already up to date.");
      } else {
        setMessage("Publication started successfully.");
      }

      await loadPublishState();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to publish changes."
      );
    } finally {
      setPublishing(false);
    }
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>

        <div className="breadcrumb">
          <span>Workspace</span>
          <ChevronRight size={14} />
          <strong>{title}</strong>
        </div>
      </div>

      <div className="topbar-actions">
        <a
          href="https://shreemsolution.co.in"
          target="_blank"
          rel="noreferrer"
          className="website-link"
        >
          <Globe size={15} />
          <span>Visit Website</span>
        </a>

        {canPublish && (
          <div className="publish-control">
            <button
              type="button"
              className="publish-button"
              onClick={handlePublish}
              disabled={
                publishing ||
                deploymentLocked ||
                pendingCount === 0 ||
                !state
              }
              title={
                deploymentLocked
                  ? "A deployment is already in progress"
                  : `${pendingCount} pending changes`
              }
            >
              {publishing || deploymentLocked ? (
                <LoaderCircle size={15} className="publish-spinner" />
              ) : (
                <Rocket size={15} />
              )}

              <span>
                {publishing || deploymentLocked
                  ? "Publishing..."
                  : "Publish Changes"}
              </span>

              {pendingCount > 0 && (
                <span className="publish-count">
                  {pendingCount}
                </span>
              )}
            </button>

            {message && (
              <span className="publish-feedback" role="status">
                <CheckCircle2 size={13} />
                {message}
              </span>
            )}

            {error && (
              <span className="publish-feedback publish-error" role="alert">
                {error}
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          className="notification-button"
          aria-label="Notifications"
        >
          <Bell size={18} />
        </button>

        <div className="user-menu">
          <div className="user-avatar">
            {displayName.charAt(0).toUpperCase()}
          </div>

          <div className="user-details">
            <strong>{displayName}</strong>
            <span>{role.replace("_", " ")}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
