import Link from "next/link";
import { prisma } from "@/app/lib/prisma";

// ==========================================
// Devices Page
// Displays all customer devices.
// ==========================================

export default async function DevicesPage() {
  // Load all devices, their owners,
  // and the number of linked repairs.
  const devices = await prisma.device.findMany({
    include: {
      customer: true,
      _count: {
        select: {
          repairs: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <main className="min-h-screen bg-zinc-950 p-8 text-white">
      <div className="mx-auto max-w-7xl">
        {/* Page Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold">
              Devices
            </h1>

            <p className="mt-2 text-zinc-400">
              Manage customer devices.
            </p>
          </div>

          <Link
            href="/devices/new"
            className="rounded-lg bg-green-600 px-5 py-3 font-semibold transition hover:bg-green-500"
          >
            + New Device
          </Link>
        </div>

        {/* Search */}
        <input
          type="search"
          placeholder="Search devices..."
          className="mb-6 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 outline-none focus:border-blue-500"
        />

        {/* Devices Table */}
        <div className="overflow-hidden rounded-xl border border-zinc-800">
          <table className="w-full">
            <thead className="bg-zinc-900">
              <tr>
                <th className="p-4 text-left">
                  Customer
                </th>

                <th className="p-4 text-left">
                  Device Type
                </th>

                <th className="p-4 text-left">
                  Brand
                </th>

                <th className="p-4 text-left">
                  Model
                </th>

                <th className="p-4 text-left">
                  Serial Number
                </th>

                <th className="p-4 text-center">
                  Repairs
                </th>

                <th className="p-4 text-right">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {devices.length === 0 ? (
                <tr className="border-t border-zinc-800">
                  <td
                    colSpan={7}
                    className="p-10 text-center text-zinc-500"
                  >
                    No devices have been added yet.
                  </td>
                </tr>
              ) : (
                devices.map((device) => (
                  <tr
                    key={device.id}
                    className="border-t border-zinc-800"
                  >
                    <td className="p-4">
                      <Link
                        href={`/customers/${device.customer.id}`}
                        className="font-medium text-blue-400 hover:text-blue-300"
                      >
                        {device.customer.firstName}{" "}
                        {device.customer.lastName}
                      </Link>
                    </td>

                    <td className="p-4 capitalize">
                      {device.deviceType.replaceAll("-", " ")}
                    </td>

                    <td className="p-4">
                      {device.brand}
                    </td>

                    <td className="p-4">
                      {device.model}
                    </td>

                    <td className="p-4 text-zinc-400">
                      {device.serialNumber || "Not entered"}
                    </td>

                    <td className="p-4 text-center">
                      {device._count.repairs}
                    </td>

                    <td className="p-4 text-right">
                      <Link
                        href={`/devices/${device.id}`}
                        className="text-blue-400 hover:text-blue-300"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}