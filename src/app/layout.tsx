import type { Metadata, Viewport } from "next";
import { Caveat, Lora, Quicksand } from "next/font/google";
import "./globals.css";

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-quicksand",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kettle & Rain — A Quiet Desk",
  description:
    "A cozy, whimsical interactive desk corner. Toggle the weather, dim the lamp, simmer the kettle, spin a vinyl, and jot a quiet line for the day.",
};

export const viewport: Viewport = {
  themeColor: "#EFE3D3",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${lora.variable} ${quicksand.variable} ${caveat.variable}`}
    >
      <body className="antialiased selection:bg-[#E7C9A9]/60 selection:text-[#4A3B31]">
        {children}
      </body>
    </html>
  );
}
