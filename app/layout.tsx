import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Abode — Find Jobs That Actually Fit",
  description: "AI-powered job matching based on your CV, LinkedIn, and real preferences. No spray-and-pray. Just the right roles.",
  openGraph: {
    title: "Abode — Find Jobs That Actually Fit",
    description: "AI-powered job matching tailored to you.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
