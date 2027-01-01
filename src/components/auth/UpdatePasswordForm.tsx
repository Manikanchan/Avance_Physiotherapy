"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { roleHome, isUserRole } from "@/lib/auth";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-lilac/45 bg-mist px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-rebecca focus:ring-2 focus:ring-rebecca/15";

export function UpdatePasswordForm() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const recoveryVerification = useRef<Promise<boolean> | null>(null);

  useEffect(() => {
    if (!configured) {
      setChecking(false);
      return;
    }
    const supabase = createClient();
    let active = true;

    async function checkResetSession() {
      const url = new URL(window.location.href);
      const tokenHash = url.searchParams.get("token_hash");
      const type = url.searchParams.get("type");

      if (tokenHash && type === "recovery") {
        recoveryVerification.current ??= supabase.auth
          .verifyOtp({ token_hash: tokenHash, type: "recovery" })
          .then(({ data, error }) => !error && Boolean(data.session));
        const verified = await recoveryVerification.current;
        if (!verified) {
          if (active) {
            setHasSession(false);
            setChecking(false);
          }
          return;
        }

        url.search = "";
        window.history.replaceState(null, "", url.toString());
      }

      const { data } = await supabase.auth.getSession();
      if (active) {
        setHasSession(Boolean(data.session));
        setChecking(false);
      }
    }

    void checkResetSession();
    return () => {
      active = false;
    };
  }, [configured]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });
      if (updateError) throw updateError;

      setMessage("Password updated. Redirecting…");

      const {
        data: { user },
      } = await supabase.auth.getUser();
      let dest = "/patient";
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();
        const role = isUserRole(profile?.role) ? profile.role : "patient";
        dest = roleHome[role];
      }

      router.push(dest);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not update password. Request a new reset link.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <div className="mt-8 rounded-[1.5rem] border border-lilac/35 bg-surface p-6 text-sm text-muted">
        Checking your reset link…
      </div>
    );
  }

  if (!configured || !hasSession) {
    return (
      <div className="mt-8 rounded-[1.5rem] border border-lilac/35 bg-surface p-6">
        <p className="text-sm text-rose-800">
          This reset link is invalid or expired. Request a new one from the
          login page.
        </p>
        <Button href="/login" className="mt-5 w-full">
          Back to login
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mt-8 rounded-[1.5rem] border border-lilac/35 bg-surface p-5 shadow-[0_12px_40px_rgba(42,21,64,0.06)] sm:p-6"
    >
      <p className="text-sm text-muted">
        Choose a new password for your Avance account.
      </p>

      <div className="mt-5 space-y-3.5">
        <label className="block text-sm">
          <span className="font-medium text-ink">New password</span>
          <input
            type="password"
            required
            minLength={6}
            className={fieldClass}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            placeholder="At least 6 characters"
          />
        </label>
        <label className="block text-sm">
          <span className="font-medium text-ink">Confirm password</span>
          <input
            type="password"
            required
            minLength={6}
            className={fieldClass}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            placeholder="Repeat password"
          />
        </label>
      </div>

      {error ? (
        <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="mt-4 rounded-xl bg-lilac-soft px-3 py-2 text-sm text-plum">
          {message}
        </p>
      ) : null}

      <Button type="submit" className="mt-5 w-full" disabled={loading}>
        {loading ? "Updating…" : "Update password"}
      </Button>
    </form>
  );
}
