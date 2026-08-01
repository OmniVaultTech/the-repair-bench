import Link from "next/link";
import { prisma } from "@/app/lib/prisma";
import { createDevice } from "@/app/actions/deviceActions";

// ==========================================
// New Device Page
// Creates a device for an existing customer.
// ==========================================

export default async function NewDevicePage() {
  // Load customers for the owner dropdown.
  const customers = await prisma.customer.findMany({
    orderBy: [
      {
        lastName: "asc",
      },
      {
        firstName: "asc",
      },
    ],
  });

  return (
    <main className="min-h-screen bg-zinc-950 p-8 text-white">
      <div className="mx-auto max-w-4xl">
        {/* Page Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold">
              New Device
            </h1>

            <p className="mt-2 text-zinc-400">
              Add a device and connect it to an existing customer.
            </p>
          </div>

          <Link
            href="/devices"
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-5 py-3 font-semibold transition hover:border-blue-500"
          >
            Back to Devices
          </Link>
        </div>

        {customers.length === 0 ? (
          <section className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
            <h2 className="text-xl font-semibold">
              Create a customer first
            </h2>

            <p className="mt-2 text-zinc-400">
              Every device must belong to a customer.
            </p>

            <Link
              href="/customers/new"
              className="mt-6 inline-block rounded-lg bg-green-600 px-5 py-3 font-semibold transition hover:bg-green-500"
            >
              + New Customer
            </Link>
          </section>
        ) : (
          <form
            action={createDevice}
            className="mt-8 space-y-8 rounded-2xl border border-zinc-800 bg-zinc-900 p-8"
          >
            {/* Owner */}
            <section>
              <h2 className="text-xl font-semibold">
                Device Owner
              </h2>

              <div className="mt-5">
                <label
                  htmlFor="customerId"
                  className="mb-2 block text-sm text-zinc-400"
                >
                  Customer
                </label>

                <select
                  id="customerId"
                  name="customerId"
                  required
                  defaultValue=""
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="" disabled>
                    Select a customer
                  </option>

                  {customers.map((customer) => (
                    <option
                      key={customer.id}
                      value={customer.id}
                    >
                      {customer.firstName}{" "}
                      {customer.lastName} —{" "}
                      {customer.phone}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            {/* Device Information */}
            <section>
              <h2 className="text-xl font-semibold">
                Device Information
              </h2>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="deviceType"
                    className="mb-2 block text-sm text-zinc-400"
                  >
                    Device Type
                  </label>

                  <select
                    id="deviceType"
                    name="deviceType"
                    required
                    defaultValue=""
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 outline-none focus:border-blue-500"
                  >
                    <option value="" disabled>
                      Select a device type
                    </option>

                    <option value="laptop">Laptop</option>
                    <option value="desktop">Desktop</option>
                    <option value="phone">Phone</option>
                    <option value="tablet">Tablet</option>
                    <option value="game-console">
                      Game Console
                    </option>
                    <option value="all-in-one">
                      All-in-One
                    </option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="brand"
                    className="mb-2 block text-sm text-zinc-400"
                  >
                    Brand
                  </label>

                  <input
                    id="brand"
                    name="brand"
                    required
                    placeholder="Example: Dell"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="model"
                    className="mb-2 block text-sm text-zinc-400"
                  >
                    Model
                  </label>

                  <input
                    id="model"
                    name="model"
                    required
                    placeholder="Example: Latitude 5420"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="serialNumber"
                    className="mb-2 block text-sm text-zinc-400"
                  >
                    Serial Number
                  </label>

                  <input
                    id="serialNumber"
                    name="serialNumber"
                    placeholder="Optional"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="color"
                    className="mb-2 block text-sm text-zinc-400"
                  >
                    Color
                  </label>

                  <input
                    id="color"
                    name="color"
                    placeholder="Example: Black"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="storage"
                    className="mb-2 block text-sm text-zinc-400"
                  >
                    Storage
                  </label>

                  <input
                    id="storage"
                    name="storage"
                    placeholder="Example: 512 GB"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="purchaseDate"
                    className="mb-2 block text-sm text-zinc-400"
                  >
                    Purchase Date
                  </label>

                  <input
                    id="purchaseDate"
                    name="purchaseDate"
                    type="date"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </section>

            {/* Notes */}
            <section>
              <label
                htmlFor="notes"
                className="mb-2 block text-sm text-zinc-400"
              >
                Device Notes
              </label>

              <textarea
                id="notes"
                name="notes"
                rows={5}
                placeholder="Condition, accessories, previous damage, or other device information."
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 outline-none focus:border-blue-500"
              />
            </section>

            {/* Buttons */}
            <div className="flex flex-wrap justify-end gap-3">
              <Link
                href="/devices"
                className="rounded-lg border border-zinc-700 px-6 py-3 font-semibold transition hover:border-zinc-500"
              >
                Cancel
              </Link>

              <button
                type="submit"
                className="rounded-lg bg-green-600 px-6 py-3 font-semibold transition hover:bg-green-500"
              >
                Save Device
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}