import { NextResponse } from "next/server";
import { sendPasswordResetEmail } from "@/lib/email";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import { siteUrl } from "@/lib/utils";

function digits(value: string) {
  return value.replace(/\D/g, "").slice(-10);
}

function looksLikeEmail(value: string) {
  return value.includes("@");
}

function maskEmail(email: string) {
  const [user, domain] = email.split("@");
  if (!user || !domain) return "your email";
  const visible = user.slice(0, Math.min(2, user.length));
  return `${visible}***@${domain}`;
}

function requestOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (origin?.startsWith("http")) return origin.replace(/\/$/, "");

  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") || "http";
  if (host) return `${proto}://${host}`.replace(/\/$/, "");

  return siteUrl();
}

function buildRecoveryLink(hashedToken: string, redirectTo: string) {
  if (!hashedToken) return null;
  const url = new URL(redirectTo);
  url.searchParams.set("token_hash", hashedToken);
  url.searchParams.set("type", "recovery");
  return url.toString();
}

async function resolveEmailFromPhone(phoneRaw: string) {
  const admin = createAdminClient();
  const needle = digits(phoneRaw);
  if (needle.length !== 10) {
    throw new Error("Enter a valid email or 10-digit phone number.");
  }

  const { data: profiles, error } = await admin
    .from("profiles")
    .select("id, phone, full_name");
  if (error) throw new Error(error.message);

  const match = (profiles || []).find(
    (row) => row.phone && digits(row.phone) === needle,
  );
  if (!match) return null;

  const { data: userData, error: userError } =
    await admin.auth.admin.getUserById(match.id);
  if (userError || !userData.user?.email) return null;

  return {
    email: userData.user.email,
    name:
      match.full_name ||
      (userData.user.user_metadata?.full_name as string | undefined) ||
      userData.user.email.split("@")[0],
  };
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Password reset is not available right now." },
      { status: 503 },
    );
  }

  let body: { identifier?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const identifier = body.identifier?.trim() || "";
  if (!identifier) {
    return NextResponse.json(
      { error: "Enter your email or phone number." },
      { status: 400 },
    );
  }

  const origin = requestOrigin(request);
  const redirectTo = `${origin}/login/update-password`;

  const genericOk = {
    ok: true as const,
    message:
      "If an account exists for that email/phone, we sent a reset link. Check inbox and spam.",
  };

  try {
    let email: string;
    let name: string | undefined;

    if (looksLikeEmail(identifier)) {
      email = identifier.toLowerCase();
      name = email.split("@")[0];
    } else {
      const account = await resolveEmailFromPhone(identifier);
      if (!account) return NextResponse.json(genericOk);
      email = account.email;
      name = account.name;
    }

    const admin = createAdminClient();
    const { data, error } = await admin.auth.admin.generateLink({
      type: "recovery",
      email,
      options: { redirectTo },
    });

    if (error || !data.properties) {
      console.warn("[reset-password] generateLink", error?.message);
      return NextResponse.json(genericOk);
    }

    const hashedToken = data.properties.hashed_token;
    const resetUrl =
      buildRecoveryLink(hashedToken, redirectTo) ||
      data.properties.action_link;

    if (!resetUrl) {
      return NextResponse.json(genericOk);
    }

    const displayName =
      name ||
      (data.user?.user_metadata?.full_name as string | undefined) ||
      email.split("@")[0];

    const emailResult = await sendPasswordResetEmail({
      to: email,
      resetUrl,
      patientName: displayName,
    });

    if (!emailResult.ok) {
      const reason = (emailResult.reason || "").toLowerCase();
      if (
        reason.includes("resend_domain_unverified") ||
        reason.includes("testing") ||
        reason.includes("domain") ||
        reason.includes("invalid `to`")
      ) {
        return NextResponse.json(
          {
            error:
              "Reset email could not be delivered. Resend test mode only sends to your Resend account email. Verify a domain in Resend for patient mail, or WhatsApp the clinic.",
            code: "email_delivery",
          },
          { status: 502 },
        );
      }
      if (emailResult.skipped) {
        return NextResponse.json(
          {
            error:
              "Email sending is not configured. Please WhatsApp the clinic for help.",
            code: "email_missing",
          },
          { status: 503 },
        );
      }
      console.warn("[reset-password] send failed", emailResult.reason);
      return NextResponse.json(
        {
          error:
            "Could not send the reset email. Please try again or WhatsApp the clinic.",
          detail: emailResult.reason,
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      ok: true,
      sent: true,
      message: `Password reset link sent to ${maskEmail(email)}. Check inbox and spam.`,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not start password reset.",
      },
      { status: 500 },
    );
  }
}
