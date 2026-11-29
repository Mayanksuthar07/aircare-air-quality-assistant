import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AirCare — A little care. A better breath.",
  description:
    "Know your air. Plan a better day. Personalized air-quality guidance for your home, commute, and community.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
