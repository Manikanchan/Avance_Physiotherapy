import type { Metadata } from "next";
import { Suspense } from "react";
import { UpdatePasswordForm } from "@/components/auth/UpdatePasswordForm";
import { Logo } from "@/components/brand/Logo";

export const metadata: Metadata = { title: "Set new password" };

export default function UpdatePasswordPage() {
  return (
    <div className="section-pad">
      <div className="mx-auto w-full max-w-md px-4 sm:px-0">
        <div className="text-center">
          <div className="flex justify-center">
            <Logo size="md" showWordmark />
          </div>
          <h1 className="mt-6 font-display text-3xl text-ink sm:text-4xl">
            Reset password
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            Enter a new password to finish resetting your account.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="mt-8 rounded-[1.5rem] border border-lilac/35 bg-surface p-6 text-sm text-muted">
              Loading…
            </div>
          }
        >
          <UpdatePasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
