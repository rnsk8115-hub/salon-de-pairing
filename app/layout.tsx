import type { Metadata, Viewport } from "next";
import { Noto_Serif_JP, DM_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const notoSerifJP = Noto_Serif_JP({
  variable: "--font-noto-serif",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Salon de Pairing",
  description: "記録を「知性」へ、嗜みを「資産」へ。",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${notoSerifJP.variable} ${dmSans.variable} h-full`}>
      <body className="h-full flex flex-col">
        <main className="flex-1 overflow-y-auto pb-20">
          {children}
        </main>
        <Navbar />
      </body>
    </html>
  );
}
