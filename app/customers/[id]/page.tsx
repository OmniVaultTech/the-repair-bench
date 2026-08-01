import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/app/lib/prisma";

// ==========================================
// Customer Details Page
// Displays one customer and all repair tickets
// currently linked to that customer.
// ==========================================

type CustomerDetailsPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CustomerDetailsPage({
  params,
}: CustomerDetailsPageProps) {
  // Read the customer ID from the URL.
  const { id } = await params;

  // Convert the URL value into a number.
  const customerId = Number(id);

  // Show the 404 page when the ID is invalid.
  if (!Number.isInteger(customerId)) {
    notFound();
  }

  // Load the customer and all connected repairs.
 const customer = await prisma.customer.findUnique({
  where: {
    id: customerId,
  },
  include: {
    devices: {
      orderBy: {
        createdAt: "desc",
      },
    },

    repairs: {
      include: {
        device: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    },
  },
});

  // Show the 404 page when the customer does not exist.
  if (!customer) {
    notFound();
  }

  // Count completed repairs.
  const completedRepairs = customer.repairs.filter(
    (repair) =>
      repair.status === "completed" ||
      repair.status === "picked-up",
  ).length;

  // Count repairs that are still open.
  const openRepairs =
    customer.repairs.length - completedRepairs;

  // Build the optional customer address.
  const addressLine = [
    customer.city,
    customer.state,
    customer.zipCode,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <main className="min-h-screen bg-zinc-950 p-8 text-white">
      <div className="mx-auto max-w-6xl">
        {/* Page Header */}
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-400">
              Customer Profile
            </p>

            <h1 className="mt-3 text-4xl font-bold">
              {customer.firstName} {customer.lastName}
            </h1>

            <p className="mt-3 text-zinc-400">
              Customer since{" "}
              {customer.createdAt.toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/customers/${customer.id}/edit`}
              className="rounded-lg bg-blue-500 px-5 py-3 font-semibold text-white transition hover:bg-blue-400"
            >
              Edit Customer
            </Link>

            <Link
              href="/customers"
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-5 py-3 font-semibold transition hover:border-blue-500"
            >
              Back to Customers
            </Link>
          </div>
        </div>

        {/* Customer Summary */}
        <section className="mt-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <p className="text-sm text-zinc-400">
              Total Repairs
            </p>

            <p className="mt-2 text-2xl font-bold">
              {customer.repairs.length}
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <p className="text-sm text-zinc-400">
              Open Repairs
            </p>

            <p className="mt-2 text-2xl font-bold text-blue-300">
              {openRepairs}
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <p className="text-sm text-zinc-400">
              Completed Repairs
            </p>

            <p className="mt-2 text-2xl font-bold text-green-400">
              {completedRepairs}
            </p>
          </div>
        </section>

        {/* Customer Information */}
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-xl font-semibold">
              Contact Information
            </h2>

            <dl className="mt-6 space-y-5">
              <div>
                <dt className="text-sm text-zinc-400">
                  Phone
                </dt>

                <dd className="mt-1 font-medium">
                  {customer.phone}
                </dd>
              </div>

              <div>
                <dt className="text-sm text-zinc-400">
                  Email
                </dt>

                <dd className="mt-1 font-medium">
                  {customer.email || "Not entered"}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-xl font-semibold">
              Address
            </h2>

            <div className="mt-6 text-zinc-300">
              {customer.address ? (
                <>
                  <p>{customer.address}</p>

                  {addressLine && (
                    <p className="mt-1">
                      {addressLine}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-zinc-500">
                  No address entered.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Customer Notes */}
        <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-xl font-semibold">
            Customer Notes
          </h2>

          <p className="mt-4 whitespace-pre-wrap text-zinc-300">
            {customer.notes || "No customer notes have been added."}
          </p>
        </section>
        {/* ==========================================
                Registered Devices
            ========================================== */}
            <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                <h2 className="text-xl font-semibold">
                    Registered Devices
                </h2>

                <p className="mt-1 text-sm text-zinc-400">
                    Devices owned by this customer.
                </p>
                </div>

                <Link
                href={`/devices/new?customerId=${customer.id}`}
                className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white transition hover:bg-green-500"
                >
                + Add Device
                </Link>
            </div>

            {customer.devices.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-zinc-700 p-8 text-center">
                <p className="font-semibold">
                    No registered devices
                </p>

                <p className="mt-2 text-sm text-zinc-400">
                    This customer does not have any saved devices yet.
                </p>
                </div>
            ) : (
                <div className="mt-6 overflow-hidden rounded-xl border border-zinc-800">
                <table className="w-full">
                    <thead className="bg-zinc-950">
                    <tr>
                        <th className="p-4 text-left">
                        Device
                        </th>

                        <th className="p-4 text-left">
                        Type
                        </th>

                        <th className="p-4 text-left">
                        Serial Number
                        </th>

                        <th className="p-4 text-left">
                        Added
                        </th>

                        <th className="p-4 text-right">
                        Action
                        </th>
                    </tr>
                    </thead>

                    <tbody>
                    {customer.devices.map((device) => (
                        <tr
                        key={device.id}
                        className="border-t border-zinc-800"
                        >
                        <td className="p-4">
                            <p className="font-semibold">
                            {device.brand} {device.model}
                            </p>

                            {device.storage && (
                            <p className="mt-1 text-sm text-zinc-400">
                                {device.storage}
                            </p>
                            )}
                        </td>

                        <td className="p-4 capitalize text-zinc-300">
                            {device.deviceType.replaceAll("-", " ")}
                        </td>

                        <td className="p-4 text-zinc-400">
                            {device.serialNumber || "Not entered"}
                        </td>

                        <td className="p-4 text-zinc-400">
                            {device.createdAt.toLocaleDateString("en-US")}
                        </td>

                        <td className="p-4 text-right">
                            <Link
                            href={`/devices/${device.id}`}
                            className="font-medium text-blue-400 hover:text-blue-300"
                            >
                            View Device
                            </Link>
                        </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                </div>
            )}
            </section>


        {/* Repairs */}
        <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">
                Repairs
              </h2>

              <p className="mt-2 text-sm text-zinc-400">
                Repair tickets linked to this customer.
              </p>
            </div>

            <p className="text-sm text-zinc-500">
              {customer.repairs.length} repair
              {customer.repairs.length === 1 ? "" : "s"}
            </p>
          </div>

          {customer.repairs.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-zinc-700 px-6 py-10 text-center">
              <p className="font-medium">
                No linked repairs yet
              </p>

              <p className="mt-2 text-sm text-zinc-400">
                Existing repair tickets have not been connected to this customer.
              </p>
            </div>
          ) : (
            <div className="mt-6 overflow-hidden rounded-xl border border-zinc-800">
              <table className="w-full">
                <thead className="bg-zinc-950">
                  <tr className="text-left">
                    <th className="px-4 py-3">
                      Repair
                    </th>

                    <th className="px-4 py-3">
                      Device
                    </th>

                    <th className="px-4 py-3">
                      Status
                    </th>

                    <th className="px-4 py-3">
                      Created
                    </th>

                    <th className="px-4 py-3 text-right">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {customer.repairs.map((repair) => (
                    <tr
                      key={repair.id}
                      className="border-t border-zinc-800"
                    >
                      <td className="px-4 py-4 font-medium">
                        #{repair.id.toString().padStart(4, "0")}
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-medium">
                          {repair.brand} {repair.model}
                        </p>

                        <p className="mt-1 text-xs capitalize text-zinc-500">
                          {repair.deviceType.replaceAll("-", " ")}
                        </p>
                      </td>

                      <td className="px-4 py-4 capitalize text-blue-300">
                        {repair.status.replaceAll("-", " ")}
                      </td>

                      <td className="px-4 py-4 text-zinc-400">
                        {repair.createdAt.toLocaleDateString("en-US")}
                      </td>

                      <td className="px-4 py-4 text-right">
                        <Link
                          href={`/repairs/${repair.id}`}
                          className="text-blue-400 hover:text-blue-300"
                        >
                          View Repair
                        </Link>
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