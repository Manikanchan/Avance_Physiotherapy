import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { clinic } from "@/lib/clinic";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-mist px-4 text-center">
      <Logo size="md" />
      <h1 className="mt-8 font-display text-4xl text-ink">Page not found</h1>
      <p className="mt-3 max-w-md text-muted">
        That link doesn’t exist. Head home or continue to booking.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button href="/">Go home</Button>
        <Button href="/book" variant="secondary">
          {clinic.bookCta}
        </Button>
      </div>
      <Link href="/contact" className="mt-6 text-sm text-rebecca hover:underline">
        Contact the clinic
      </Link>
    </div>
  );
}
