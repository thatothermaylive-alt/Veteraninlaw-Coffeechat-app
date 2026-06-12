import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Libre_Baskerville } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const libre = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-libre"
});

export const metadata: Metadata = {
  title: "Veteran Law Network",
  description:
    "Connect veteran attorneys with veterans seeking legal career guidance through 30-minute virtual coffee chats."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={cn(inter.variable, libre.variable, "min-h-screen font-sans")}>
        <SiteHeader />
        <main>{children}</main>
        <Toaster />
      </body>
    </html>
  );
}
