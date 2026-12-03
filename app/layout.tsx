import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Sidebar from "./components/Sidebar";
import { Toaster } from "sonner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Aeterna AI | Perencanaan Armada & Prediksi Sampah 44 Kecamatan DKI Jakarta",
  description:
    "Sistem pendukung keputusan operasional penjadwalan armada, SDM PJLP, dan prediksi timbulan sampah 44 kecamatan DKI Jakarta berbasis Simulation-Calibrated Digital Twin.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://tile.openstreetmap.org" />
        <link rel="dns-prefetch" href="https://unpkg.com" />
      </head>
      <body className="m-0 flex flex-col md:flex-row min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans">
        <Sidebar />
        <main className="flex-1 flex flex-col min-h-screen min-w-0">
          {children}
        </main>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
