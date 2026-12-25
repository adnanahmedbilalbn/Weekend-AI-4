import type { Metadata } from "next";
import { AppNav } from "@/components/layout/app-nav";
import { ReceiptProvider } from "@/hooks/use-receipts";
import { isDemoMode } from "@/lib/config";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReceiptScan — AI Receipt Scanner & Budget Tracker",
  description:
    "Scan receipts with AI, track spending by category, and ask questions about your budget.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const demoMode = isDemoMode();

  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <ReceiptProvider demoMode={demoMode}>
          <div className="min-h-screen bg-white">
            <AppNav demoMode={demoMode} />
            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
              {children}
            </main>
          </div>
        </ReceiptProvider>
      </body>
    </html>
  );
}
