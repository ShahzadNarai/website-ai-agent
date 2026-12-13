import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/shared/components/Navbar";

export const metadata: Metadata = {
  title: "Dexter Ai",
  description: "Build and preview AI-generated multi-page websites.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col overflow-x-hidden">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
