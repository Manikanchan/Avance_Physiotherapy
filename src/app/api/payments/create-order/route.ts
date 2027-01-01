import { NextResponse } from "next/server";

/**
 * Razorpay order create — only runs when keys exist.
 * No monthly cost; fees apply only on successful payments.
 */
export async function POST(request: Request) {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  let body: { amountInr?: number; purpose?: string; patientLabel?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const amountInr = Number(body.amountInr);
  if (!amountInr || amountInr < 1) {
    return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
  }

  if (!keyId || !keySecret) {
    return NextResponse.json({
      skipped: true,
      message:
        "Razorpay keys missing. Use Pay at clinic (₹0). Add NEXT_PUBLIC_RAZORPAY_KEY_ID + RAZORPAY_KEY_SECRET when ready.",
    });
  }

  const amountPaise = Math.round(amountInr * 100);
  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountPaise,
      currency: "INR",
      receipt: `ap_${Date.now()}`,
      notes: {
        purpose: body.purpose ?? "Avance package",
        patient: body.patientLabel ?? "",
      },
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    return NextResponse.json(
      { error: data?.error?.description || "Razorpay order failed" },
      { status: 502 },
    );
  }

  return NextResponse.json({
    skipped: false,
    orderId: data.id,
    amount: data.amount,
    currency: data.currency,
    keyId,
  });
}
