import type { Metadata } from "next";
import "./globals.css";
import "./theme.css";
import "./air-scene.css";
import "./city-picker.css";
import "./experience.css";
import "./weather-atmosphere.css";
import "./live-dashboard.css";

export const metadata: Metadata = {
  title: "AirCare — Your family’s winter-smog assistant",
  description:
    "Navigate winter smog with personalized family routines, indoor air hacks, lower-emission choices, and community action. Understand how each choice helps.",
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
