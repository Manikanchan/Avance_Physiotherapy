import { whatsappUrl } from "@/lib/whatsapp";
import { Button } from "./Button";
import { WhatsAppIcon } from "./WhatsAppIcon";

type Props = {
  message?: string;
  label?: string;
  className?: string;
  variant?: "primary" | "secondary" | "ghost" | "light";
};

export function WhatsAppButton({
  message,
  label = "WhatsApp us",
  className,
  variant = "secondary",
}: Props) {
  return (
    <Button
      href={whatsappUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      variant={variant}
      className={className}
    >
      <WhatsAppIcon className="h-4 w-4" />
      {label}
    </Button>
  );
}
