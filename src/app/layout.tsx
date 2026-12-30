import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "A Little World for Tanha | A Birthday Story",
  description: "A little moonlit fairytale, made with birthday wishes for Jannatul Raisa Tanha.",
};

export const viewport: Viewport = { themeColor: "#17152F", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
