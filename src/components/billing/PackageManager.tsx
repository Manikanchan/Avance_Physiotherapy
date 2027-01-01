"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { defaultPackages } from "@/lib/packages";
import {
  STORE_KEYS,
  type OwnedPackage,
  type PackageProduct,
  type PaymentRecord,
} from "@/lib/local-store";
import { formatInr } from "@/lib/utils";
import { clinic } from "@/lib/clinic";

function loadCatalog(): PackageProduct[] {
  try {
    const raw = localStorage.getItem(STORE_KEYS.packages);
    if (!raw) return defaultPackages;
    return JSON.parse(raw) as PackageProduct[];
  } catch {
    return defaultPackages;
  }
}

function loadOwned(): OwnedPackage[] {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEYS.patientPackages) || "[]");
  } catch {
    return [];
  }
}

function loadPayments(): PaymentRecord[] {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEYS.payments) || "[]");
  } catch {
    return [];
  }
}

type Props = { mode: "admin" | "patient" };

export function PackageManager({ mode }: Props) {
  const [catalog, setCatalog] = useState<PackageProduct[]>(defaultPackages);
  const [owned, setOwned] = useState<OwnedPackage[]>([]);
  const [name, setName] = useState("");
  const [sessions, setSessions] = useState(10);
  const [price, setPrice] = useState(5000);
  const [patientLabel, setPatientLabel] = useState("Demo Patient");
  const [selectedPkg, setSelectedPkg] = useState(defaultPackages[1]?.id ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const razorpayReady = Boolean(
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  );

  useEffect(() => {
    const cat = loadCatalog();
    setCatalog(cat);
    setSelectedPkg(cat.find((c) => c.active)?.id ?? cat[0]?.id ?? "");
    setOwned(loadOwned());
  }, []);

  function saveCatalog(next: PackageProduct[]) {
    localStorage.setItem(STORE_KEYS.packages, JSON.stringify(next));
    setCatalog(next);
  }

  function addPackage() {
    if (!name.trim()) {
      setMessage("Package name required.");
      return;
    }
    const item: PackageProduct = {
      id: `pkg-${Date.now()}`,
      name: name.trim(),
      totalSessions: sessions,
      priceInr: price,
      active: true,
    };
    saveCatalog([item, ...loadCatalog()]);
    setName("");
    setMessage("Package added.");
  }

  async function assignOrBuy(modePay: "clinic" | "razorpay") {
    const product = catalog.find((c) => c.id === selectedPkg);
    if (!product) return;

    if (modePay === "razorpay") {
      const res = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountInr: product.priceInr,
          purpose: product.name,
          patientLabel,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.skipped) {
        setMessage(
          data.message ||
            "Razorpay keys not set — use Pay at clinic (₹0 gateway fees).",
        );
        return;
      }
      setMessage(
        `Razorpay order created (${data.orderId}). Complete checkout in live mode with Checkout.js.`,
      );
    }

    const ownedItem: OwnedPackage = {
      id: `own-${Date.now()}`,
      packageId: product.id,
      name: product.name,
      patientLabel: patientLabel.trim() || "Patient",
      totalSessions: product.totalSessions,
      remainingSessions: product.totalSessions,
      purchasedAt: new Date().toISOString().slice(0, 10),
      paymentMode: modePay === "razorpay" ? "razorpay" : "clinic",
    };
    const nextOwned = [ownedItem, ...loadOwned()];
    localStorage.setItem(STORE_KEYS.patientPackages, JSON.stringify(nextOwned));
    setOwned(nextOwned);

    const payment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      patientLabel: ownedItem.patientLabel,
      amountInr: product.priceInr,
      purpose: product.name,
      mode: modePay === "razorpay" ? "razorpay" : "clinic",
      status: "paid",
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem(
      STORE_KEYS.payments,
      JSON.stringify([payment, ...loadPayments()]),
    );
    setMessage(
      modePay === "clinic"
        ? `Assigned “${product.name}” — pay at clinic (${formatInr(product.priceInr)}).`
        : `Package recorded after Razorpay order for ${formatInr(product.priceInr)}.`,
    );
  }

  function consumeSession(id: string) {
    const next = loadOwned().map((p) =>
      p.id === id && p.remainingSessions > 0
        ? { ...p, remainingSessions: p.remainingSessions - 1 }
        : p,
    );
    localStorage.setItem(STORE_KEYS.patientPackages, JSON.stringify(next));
    setOwned(next);
  }

  const visibleOwned =
    mode === "patient"
      ? owned.filter((o) => o.patientLabel.toLowerCase().includes("demo"))
      : owned;

  return (
    <div className="grid gap-6">
      {mode === "admin" ? (
        <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
          <h2 className="font-display text-2xl text-ink">Package catalog</h2>
          <p className="mt-1 text-sm text-muted">
            Default payment: pay at clinic ({clinic.payAtClinicDefault ? "on" : "off"}).
            Razorpay is optional — no monthly fee.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <label className="text-sm sm:col-span-1">
              <span className="font-medium text-ink">Name</span>
              <input
                className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="text-sm">
              <span className="font-medium text-ink">Sessions</span>
              <input
                type="number"
                min={1}
                className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
                value={sessions}
                onChange={(e) => setSessions(Number(e.target.value) || 1)}
              />
            </label>
            <label className="text-sm">
              <span className="font-medium text-ink">Price (INR)</span>
              <input
                type="number"
                min={0}
                className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value) || 0)}
              />
            </label>
          </div>
          <div className="mt-4">
            <Button type="button" onClick={addPackage}>
              Add package
            </Button>
          </div>
          <ul className="mt-6 divide-y divide-lilac/30">
            {catalog.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
              >
                <span className="font-semibold text-ink">
                  {p.name}{" "}
                  <span className="font-normal text-muted">
                    · {p.totalSessions} sessions
                  </span>
                </span>
                <span className="font-semibold text-ink">
                  {formatInr(p.priceInr)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <h2 className="font-display text-2xl text-ink">
          {mode === "admin" ? "Assign / sell package" : "Buy or view packages"}
        </h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {mode === "admin" ? (
            <label className="text-sm">
              <span className="font-medium text-ink">Patient</span>
              <input
                className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
                value={patientLabel}
                onChange={(e) => setPatientLabel(e.target.value)}
              />
            </label>
          ) : null}
          <label className={`text-sm ${mode === "admin" ? "" : "sm:col-span-2"}`}>
            <span className="font-medium text-ink">Package</span>
            <select
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={selectedPkg}
              onChange={(e) => setSelectedPkg(e.target.value)}
            >
              {catalog
                .filter((c) => c.active)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {formatInr(p.priceInr)}
                  </option>
                ))}
            </select>
          </label>
        </div>
        {message ? (
          <p className="mt-3 text-sm text-rebecca">{message}</p>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-3">
          <Button type="button" onClick={() => assignOrBuy("clinic")}>
            Pay at clinic
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => assignOrBuy("razorpay")}
          >
            {razorpayReady ? "Pay with Razorpay" : "Razorpay (add keys)"}
          </Button>
        </div>
      </section>

      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <h3 className="font-display text-xl text-ink">Owned packages</h3>
        <ul className="mt-4 space-y-3">
          {visibleOwned.length === 0 ? (
            <li className="text-sm text-muted">
              No packages yet.
              {mode === "patient"
                ? " Ask the clinic to assign one, or purchase above."
                : ""}
            </li>
          ) : (
            visibleOwned.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lilac/30 bg-mist px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-ink">{p.name}</p>
                  <p className="text-muted">
                    {p.patientLabel} · {p.remainingSessions}/{p.totalSessions}{" "}
                    left · {p.paymentMode}
                  </p>
                </div>
                {mode === "admin" && p.remainingSessions > 0 ? (
                  <button
                    type="button"
                    onClick={() => consumeSession(p.id)}
                    className="text-xs font-semibold text-rebecca hover:underline"
                  >
                    Use 1 session
                  </button>
                ) : null}
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
