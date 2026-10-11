import type { Metadata } from "next";
import { Montserrat, Inter } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "LuxeRegistry",
  description: "Curated Excellence.",
};

import { AuthProvider } from "@/context/AuthContext";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${montserrat.variable} ${inter.variable} scroll-smooth light`}>
      <body className="bg-background text-on-background font-body-md min-h-screen flex flex-col antialiased selection:bg-prestige-gold selection:text-deep-navy">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
