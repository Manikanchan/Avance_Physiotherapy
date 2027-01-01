import type { Metadata, Viewport } from "next";
import { Fraunces, JetBrains_Mono, Outfit } from "next/font/google";
import { clinic } from "@/lib/clinic";
import { siteUrl } from "@/lib/utils";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

const description =
  "Book physiotherapy with Dr Aarti Thakur at Avance Physiotherapy — clinic and home care in Bommanahalli / BTM, Bengaluru.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${clinic.name} | ${clinic.tagline}`,
    template: `%s | ${clinic.name}`,
  },
  description,
  applicationName: clinic.name,
  icons: {
    icon: "/favicon.svg",
  },
  appleWebApp: {
    capable: true,
    title: clinic.shortName,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: clinic.name,
    title: `${clinic.name} | ${clinic.tagline}`,
    description,
  },
  twitter: {
    card: "summary",
    title: `${clinic.name} | ${clinic.tagline}`,
    description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0c0618" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0618" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${fraunces.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="page-atmosphere flex min-h-full flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
