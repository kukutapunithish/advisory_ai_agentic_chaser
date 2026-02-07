// app/layout.tsx
import "./globals.css";
import { Inter, Outfit } from "next/font/google";
import Sidebar from "@/components/ui/Sidebar";

import Providers from "./providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });

export const metadata = {
  title: "ChaserAI",
  description: "Agentic case chasing for financial advisers",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${outfit.variable}`}>
        <Providers>
          <div className="flex h-screen bg-slate-50">
            <Sidebar />
            <main className="flex-1 overflow-y-auto">
              <div className="max-w-7xl mx-auto p-8">{children}</div>
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
