import type { PackageProduct } from "@/lib/local-store";

export const defaultPackages: PackageProduct[] = [
  {
    id: "pkg-msk-5",
    name: "5-session MSK pack",
    totalSessions: 5,
    priceInr: 2800,
    active: true,
  },
  {
    id: "pkg-msk-10",
    name: "10-session MSK pack",
    totalSessions: 10,
    priceInr: 5200,
    active: true,
  },
  {
    id: "pkg-sports-8",
    name: "8-session Sports rehab",
    totalSessions: 8,
    priceInr: 6400,
    active: true,
  },
];
