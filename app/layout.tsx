import type { Metadata } from "next";
import { Cinzel, EB_Garamond, Great_Vibes, Montserrat } from "next/font/google";
// @ts-ignore Next.js handles global CSS imports at build time.
import "./globals.css";
import PasscodeGate from "@/components/PASSCODEGate";

const title = Cinzel({ subsets: ["latin"], weight: ["700"], variable: "--font-title" });
const serif = EB_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});
const script = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-script" });
const ui = Montserrat({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-ui" });

export const metadata: Metadata = {
  title: "DLAN Academy · Certificate generator",
  description: "Create and print DLAN Academy certificates of completion.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${title.variable} ${serif.variable} ${script.variable} ${ui.variable}`}>
      <body>
        <PasscodeGate>
          {children}
        </PasscodeGate>
      </body>
    </html>
  );
}
