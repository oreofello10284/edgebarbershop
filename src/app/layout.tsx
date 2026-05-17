import type { Metadata } from "next";
import { AuthNav } from "@/components/AuthNav";
import { SHOP_NAME } from "@/lib/constants";
import "./globals.css";

export const metadata: Metadata = {
  title: `${SHOP_NAME} | Book Online`,
  description:
    "Book your haircut at Edge Barbershop in Merced, CA. Haircuts, kids cuts, beard trims, and house calls.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <header className="sticky top-0 z-50 border-b border-brass/20 bg-walnut/80 backdrop-blur-sm">
          <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-2 sm:px-6">
            <div aria-hidden />
            <AuthNav />
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-brass/10 py-8 text-center text-sm text-cream/50">
          <p>
            © {new Date().getFullYear()} {SHOP_NAME} · Merced, CA · Walk-ins welcome when
            available
          </p>
        </footer>
      </body>
    </html>
  );
}
