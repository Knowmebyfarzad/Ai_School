import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Amirreza Vision — AI Content Creator",
  description:
    "Turn ideas into stunning content with the power of AI. Creative AI direction, visual systems, and storytelling by Amirreza Vision.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#030712] text-[#f3f4f6] antialiased selection:bg-blue-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
