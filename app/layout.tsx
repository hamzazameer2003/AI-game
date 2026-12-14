import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Majnu Travels — Find your elsewhere",
  description:
    "Thoughtfully planned flights and journeys to the places that stay with you. Start exploring with Majnu Travels.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
