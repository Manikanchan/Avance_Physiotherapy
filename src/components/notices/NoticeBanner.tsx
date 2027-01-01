import Link from "next/link";
import { Megaphone } from "lucide-react";
import { activeNotices, clinic } from "@/lib/clinic";

export function NoticeBanner() {
  const notice = activeNotices()[0];
  if (!notice) return null;

  return (
    <div
      role="status"
      className="border-b border-rebecca/20 bg-lilac-soft text-plum"
    >
      <div className="container-narrow flex flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-8">
        <p className="flex items-start gap-2 text-sm leading-snug sm:items-center">
          <Megaphone
            className="mt-0.5 h-4 w-4 shrink-0 text-rebecca sm:mt-0"
            aria-hidden
          />
          <span>
            <span className="font-semibold">{clinic.serviceModeLabel}.</span>{" "}
            {notice.body}
          </span>
        </p>
        <Link
          href="/book"
          className="hidden shrink-0 self-start rounded-full bg-rebecca px-3 py-1.5 text-xs font-semibold text-white sm:inline-flex sm:self-auto"
        >
          {clinic.bookCta}
        </Link>
      </div>
    </div>
  );
}
