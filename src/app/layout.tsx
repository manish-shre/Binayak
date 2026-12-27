import type { Metadata } from "next";
import { Inter, Martian_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"], axes: ["opsz"] });
const martian = Martian_Mono({ variable: "--font-martian", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = { title: "Portfolio" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${martian.variable}`}>
      <body>
        <noscript><style>{".rv{transform:none!important;opacity:1!important;clip-path:none!important}"}</style></noscript>
        {children}
      </body>
    </html>
  );
}
