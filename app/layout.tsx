import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Official Government Bond Yields",
  description: "Official open-source government bond yield monitoring."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
