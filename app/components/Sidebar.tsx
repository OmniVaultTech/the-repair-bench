const navigationItems = [
  "Dashboard",
  "Repairs",
  "Customers",
  "Devices",
  "Inventory",
  "Diagnostics",
  "Bench Tools",
  "Settings",
];

export default function Sidebar() {
  return (
    <aside className="min-h-screen w-64 border-r border-zinc-800 bg-zinc-950 p-6 text-white">
      <div className="border-b border-zinc-800 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-blue-400">
          Technician Workspace
        </p>

        <h1 className="mt-2 text-2xl font-bold">
          The Repair Bench
        </h1>
      </div>

      <nav className="mt-8">
        <ul className="space-y-2">
          {navigationItems.map((item) => (
            <li key={item}>
              <button
                type="button"
                className="w-full rounded-lg px-4 py-3 text-left text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}