import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../index.css";
import "./app.css";

export const metadata: Metadata = {
  title: "TeaCSS + Next.js",
  description: "TeaCSS through the PostCSS adapter in a Next.js app.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
