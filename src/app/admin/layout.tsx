import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Studio | WEDDRING PHOTOGRAPHY",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#120000] text-white">{children}</div>;
}
