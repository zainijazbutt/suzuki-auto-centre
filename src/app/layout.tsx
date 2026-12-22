import type { Metadata } from "next";
import { Header, Footer } from "@/components/storefront";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Suzuki Auto Centre | Auto Parts in Lahore",
    template: "%s | Suzuki Auto Centre",
  },
  description:
    "Browse multi-brand spare parts from Suzuki Auto Centre (Butt Brothers) in Sabzazar, Lahore.",
  icons: { icon: "/store-mark.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
