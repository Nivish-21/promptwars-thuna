import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "../providers/AppProvider";

export const metadata: Metadata = {
  title: "Thuna (തുണ) — Recovery support for Kerala",
  description:
    "A bilingual, tap-first recovery-support companion for Kerala. Not a medical service.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html data-scroll-behavior="smooth" lang="en">
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
