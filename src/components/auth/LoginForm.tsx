"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import {
  canAccessPortal,
  roleHome,
  isUserRole,
  portalPrefix,
} from "@/lib/auth";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type Mode = "signin" | "signup" | "reset";

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-lilac/45 bg-mist px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-rebecca focus:ring-2 focus:ring-rebecca/15";

function looksLikeEmail(value: string) {
  return value.includes("@");
}

function phoneDigits(value: string) {
  return value.replace(/\D/g, "").slice(-10);
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const configured = isSupabaseConfigured();
  const [mode, setMode] = useState<Mode>("signin");
  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get("error") === "reset_link_invalid") {
      setError("That reset link is invalid or expired. Request a new one below.");
      setMode("reset");
    }
  }, [searchParams]);

  async function ensureProfile(
    userId: string,
    name: string,
    phoneNumber?: string,
  ) {
    await fetch("/api/auth/ensure-profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        fullName: name,
        phone: phoneNumber?.trim() || undefined,
      }),
    });
  }

  async function resolveRedirect() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return "/patient";

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    const role = isUserRole(profile?.role) ? profile.role : "patient";
    const next = searchParams.get("next");
    if (next && next.startsWith("/") && canAccessPortal(role, next)) {
      return next;
    }
    if (next && portalPrefix(next) && !canAccessPortal(role, next)) {
      return roleHome[role];
    }
    return roleHome[role];
  }

  async function resolveSignInEmail(raw: string) {
    const value = raw.trim();
    if (looksLikeEmail(value)) return value.toLowerCase();

    if (phoneDigits(value).length !== 10) {
      throw new Error("Enter a valid email or 10-digit phone number.");
    }

    const res = await fetch("/api/auth/resolve-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: value }),
    });
    const data = await res.json();
    if (!res.ok || !data.email) {
      throw new Error(data.error || "No account found for this phone number.");
    }
    return data.email as string;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!configured) {
      setError("Sign-in is not configured yet. Please try again later.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      if (mode === "reset") {
        if (!identifier.trim()) {
          setError("Enter the email or phone on your account.");
          return;
        }
        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier: identifier.trim() }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(
            data.error ||
              "Could not send reset email. WhatsApp the clinic for help.",
          );
          return;
        }
        setMessage(
          data.message ||
            "If an account exists for that email/phone, we sent a reset link. Check inbox and spam.",
        );
        setMode("signin");
        return;
      }

      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }

      if (mode === "signup") {
        if (!email.includes("@")) {
          setError("Enter a valid email address.");
          return;
        }
        if (phoneDigits(phone).length < 10) {
          setError("Enter a valid 10-digit phone / WhatsApp number.");
          return;
        }

        const check = await fetch("/api/auth/check-signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), phone: phone.trim() }),
        });
        const checkData = await check.json();
        if (!checkData.ok) {
          setError(checkData.error || "Account already exists. Please sign in.");
          if (checkData.field === "email" || checkData.field === "phone") {
            setIdentifier(
              checkData.field === "phone" ? phone.trim() : email.trim(),
            );
            setMode("signin");
          }
          return;
        }

        const displayName = fullName.trim() || email.split("@")[0];
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: displayName,
              phone: phone.trim(),
            },
          },
        });
        if (signUpError) {
          const msg = signUpError.message.toLowerCase();
          if (
            msg.includes("already") ||
            msg.includes("registered") ||
            msg.includes("exists")
          ) {
            setError("This email is already registered. Please sign in.");
            setIdentifier(email.trim());
            setMode("signin");
            return;
          }
          throw signUpError;
        }

        if (data.user) {
          await ensureProfile(data.user.id, displayName, phone);
        }

        if (data.session) {
          const dest = await resolveRedirect();
          router.push(dest);
          router.refresh();
          return;
        }

        setMessage(
          "Account created. If email confirmation is on, check your inbox, then sign in.",
        );
        setIdentifier(email.trim());
        setMode("signin");
        return;
      }

      // Sign in — email or phone
      if (!identifier.trim()) {
        setError("Enter your email or phone number.");
        return;
      }

      const loginEmail = await resolveSignInEmail(identifier);
      const { data, error: signInError } =
        await supabase.auth.signInWithPassword({
          email: loginEmail,
          password,
        });
      if (signInError) {
        const msg = signInError.message.toLowerCase();
        if (msg.includes("invalid") || msg.includes("credentials")) {
          setError("Incorrect email/phone or password.");
          return;
        }
        throw signInError;
      }

      if (data.user) {
        await ensureProfile(
          data.user.id,
          String(data.user.user_metadata?.full_name || loginEmail.split("@")[0]),
        );
      }

      const dest = await resolveRedirect();
      router.push(dest);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mt-8 rounded-[1.5rem] border border-lilac/35 bg-surface p-5 shadow-[0_12px_40px_rgba(42,21,64,0.06)] sm:p-6"
    >
      {mode !== "reset" ? (
        <div className="flex gap-1 rounded-full bg-mist p-1 text-sm">
          {(["signin", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError(null);
                setMessage(null);
              }}
              className={`flex-1 rounded-full py-2 font-semibold transition ${
                mode === m
                  ? "bg-rebecca text-white shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
            >
              {m === "signin" ? "Sign in" : "Sign up"}
            </button>
          ))}
        </div>
      ) : (
        <div>
          <h2 className="font-display text-xl text-ink">Reset password</h2>
          <p className="mt-1 text-sm text-muted">
            We&apos;ll email a secure link to set a new password.
          </p>
        </div>
      )}

      <div className="mt-5 space-y-3.5">
        {mode === "signup" ? (
          <>
            <label className="block text-sm">
              <span className="font-medium text-ink">Full name</span>
              <input
                className={fieldClass}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
                placeholder="Your name"
                required
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-ink">Phone / WhatsApp</span>
              <input
                type="tel"
                className={fieldClass}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                placeholder="10-digit mobile number"
                required
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-ink">Email</span>
              <input
                type="email"
                required
                className={fieldClass}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="you@email.com"
              />
            </label>
          </>
        ) : (
          <label className="block text-sm">
            <span className="font-medium text-ink">Email or phone</span>
            <input
              type="text"
              required
              className={fieldClass}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              autoComplete="username"
              placeholder="you@email.com or 10-digit mobile"
              inputMode="email"
            />
          </label>
        )}

        {mode !== "reset" ? (
          <label className="block text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-ink">Password</span>
              {mode === "signin" ? (
                <button
                  type="button"
                  className="text-xs font-semibold text-rebecca hover:underline"
                  onClick={() => {
                    setMode("reset");
                    setError(null);
                    setMessage(null);
                    setPassword("");
                  }}
                >
                  Forgot password?
                </button>
              ) : null}
            </div>
            <input
              type="password"
              required
              minLength={6}
              className={fieldClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
              placeholder="At least 6 characters"
            />
          </label>
        ) : null}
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

      {!configured ? (
        <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Auth is not connected yet. Add Supabase keys to enable sign-in.
        </p>
      ) : null}

      <Button type="submit" className="mt-5 w-full" disabled={loading}>
        {loading
          ? "Please wait…"
          : mode === "signin"
            ? "Sign in"
            : mode === "signup"
              ? "Create account"
              : "Send reset link"}
      </Button>

      {mode === "signin" ? (
        <p className="mt-4 text-center text-xs text-muted">
          New here?{" "}
          <button
            type="button"
            className="font-semibold text-rebecca hover:underline"
            onClick={() => setMode("signup")}
          >
            Create a patient account
          </button>
        </p>
      ) : mode === "signup" ? (
        <p className="mt-4 text-center text-xs text-muted">
          Already registered?{" "}
          <button
            type="button"
            className="font-semibold text-rebecca hover:underline"
            onClick={() => setMode("signin")}
          >
            Sign in
          </button>
        </p>
      ) : (
        <p className="mt-4 text-center text-xs text-muted">
          Remembered it?{" "}
          <button
            type="button"
            className="font-semibold text-rebecca hover:underline"
            onClick={() => {
              setMode("signin");
              setError(null);
              setMessage(null);
            }}
          >
            Back to sign in
          </button>
        </p>
      )}
    </form>
  );
}
