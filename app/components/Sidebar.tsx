"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationItems = [
  { label: "Dashboard", href: "/" },
  { label: "Repairs", href: "/repairs" },
  { label: "Customers", href: "/customers" },
  { label: "Devices", href: "/devices" },
  { label: "Inventory", href: "/inventory" },
  { label: "Diagnostics", href: "/diagnostics" },
  { label: "Bench Tools", href: "/bench-tools" },
  { label: "Settings", href: "/settings" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 min-h-screen w-64 border-r border-zinc-800 bg-zinc-950 print:hidden">
      <div className="border-b border-zinc-800 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-400">
          Technician Workspace
        </p>

        <h1 className="mt-2 text-2xl font-bold">The Repair Bench</h1>
      </div>

      <nav className="mt-8">
        <ul className="space-y-2">
          {navigationItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`block w-full rounded-lg px-4 py-3 text-left text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-500 text-white"
                      : "text-zinc-300 hover:bg-zinc-800 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}