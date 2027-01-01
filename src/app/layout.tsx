import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kettle & Rain — A Quiet Desk",
  description:
    "A cozy, whimsical interactive desk corner with rain & kettle ambience, peaceful Spotify playlists, and a gentle focus timer.",
};

export const viewport: Viewport = {
  themeColor: "#EFE3D3",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600&family=Lora:ital,wght@0,400;0,500;1,400;1,500&family=Quicksand:wght@400;500;600&display=swap"
        />
      </head>
      <body className="antialiased selection:bg-[#E7C9A9]/60 selection:text-[#4A3B31]">
        {children}
      </body>
    </html>
  );
}
