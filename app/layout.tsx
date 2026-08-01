import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "./components/Sidebar";

export const metadata: Metadata = {
  title: "The Repair Bench",
  description: "The all-in-one workspace for repair technicians.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
      <div className="flex min-h-screen bg-zinc-950 text-white print:block print:bg-white print:text-black">
        <div className="app-sidebar">
          <Sidebar />
        </div>

        <div className="app-content min-w-0 flex-1">
          {children}
        </div>
      </div>
    </body>
    </html>
  );
}