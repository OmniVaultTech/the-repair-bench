import Link from "next/link";
import { prisma } from "@/app/lib/prisma";

// ==========================================
// Repairs Page
// Loads all repair tickets from the database
// and displays them in a repair queue.
// ==========================================

export default async function RepairsPage() {
  // Get every repair ticket from the database.
  // Newest tickets appear first.
  const repairs = await prisma.repair.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <main className="min-h-screen bg-zinc-950 px-8 py-8 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Page Header */}
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-400">
              Repair Management
            </p>

            <h1 className="mt-3 text-4xl font-bold">Repairs</h1>

            <p className="mt-4 text-zinc-400">
              View, create, and manage repair tickets.
            </p>
          </div>

          {/* Opens the repair check-in form */}
          <Link
            href="/repairs/new"
            className="rounded-lg bg-blue-500 px-5 py-3 font-semibold text-white transition hover:bg-blue-400"
          >
            New Repair Ticket
          </Link>
        </div>

        {/* Repair Queue */}
        <section className="mt-10 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
          <div className="border-b border-zinc-800 px-6 py-5">
            <h2 className="text-xl font-semibold">Repair Queue</h2>

            <p className="mt-1 text-sm text-zinc-400">
              {repairs.length} repair ticket
              {repairs.length === 1 ? "" : "s"}
            </p>
          </div>

          {/* Empty state shown when no repairs exist */}
          {repairs.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-lg font-semibold">No repair tickets yet</p>

              <p className="mt-2 text-zinc-400">
                Create your first ticket to begin tracking repairs.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-zinc-950 text-sm text-zinc-400">
                  <tr>
                    <th className="px-6 py-4 font-medium">Ticket</th>
                    <th className="px-6 py-4 font-medium">Customer</th>
                    <th className="px-6 py-4 font-medium">Device</th>
                    <th className="px-6 py-4 font-medium">Priority</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium">Technician</th>
                    <th className="px-6 py-4 font-medium">Created</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-zinc-800">
                  {repairs.map((repair) => (
                    <tr
                      key={repair.id}
                      className="transition hover:bg-zinc-800/50"
                    >
                      <td className="px-6 py-4 font-semibold">
                        {/* Opens the full details page for this repair ticket. */}
                        <Link
                            href={`/repairs/${repair.id}`}
                            className="text-blue-300 transition hover:text-blue-200 hover:underline"
                        >
                            #{repair.id.toString().padStart(4, "0")}
                        </Link>
                        </td>

                      <td className="px-6 py-4">
                        <p className="font-medium">{repair.customerName}</p>
                        <p className="mt-1 text-sm text-zinc-400">
                          {repair.phoneNumber}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-medium">
                          {repair.brand} {repair.model}
                        </p>
                        <p className="mt-1 text-sm capitalize text-zinc-400">
                          {repair.deviceType.replaceAll("-", " ")}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-full border border-zinc-700 bg-zinc-950 px-3 py-1 text-sm capitalize">
                          {repair.priority}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-sm capitalize text-blue-300">
                          {repair.status.replaceAll("-", " ")}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-zinc-300">
                        {repair.technician || "Unassigned"}
                      </td>

                      <td className="px-6 py-4 text-zinc-400">
                        {repair.createdAt.toLocaleDateString("en-US")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}