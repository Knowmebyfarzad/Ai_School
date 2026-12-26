import type { Metadata } from "next";
import "./globals.css";
import { SessionProvider } from "./session";

export const metadata: Metadata = { title: "Amirreza Vision — AI School", description: "Practical AI education packages" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SessionProvider>{children}</SessionProvider></body></html>;
}
