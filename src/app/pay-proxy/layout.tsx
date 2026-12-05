import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Payment Gateway",
  robots: { index: false, follow: false },
};

export default function PayProxyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
