import type { Metadata } from "next";
import "./globals.css";
import KanbanBoard from "@/components/KanbanBoard";

export const metadata: Metadata = {
  title: "Tone Locker — Content Pipeline",
  description: "Social media content workflow for Tone Locker",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
