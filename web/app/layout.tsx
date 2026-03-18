import type { Metadata } from "next";
import "./globals.css";
import { ReactNode } from "react";
import { AuthProvider } from "../components/AuthProvider";
import { Nav } from "../components/Nav";

export const metadata: Metadata = {
  title: "Kindeks",
  description: "Private thanks via short codes"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <AuthProvider>
          <div className="min-h-screen flex flex-col items-center px-4 py-6">
            <main className="w-full max-w-md bg-white rounded-xl shadow-sm border border-slate-200 p-4 sm:p-6 flex-1 flex flex-col">
              <Nav />
              <div className="mt-4 flex-1">{children}</div>
            </main>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}

