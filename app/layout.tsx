import type { Metadata } from "next";
import "./globals.css";
import Providers from "./registry";
import { messages } from "@/lib/i18n";

export const metadata: Metadata = {
  title: messages.app.title,
  description: messages.app.tagline,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
