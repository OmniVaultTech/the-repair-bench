"use client";

import { useState } from "react";
import { createCustomer } from "@/app/actions/repairActions";

export default function CustomerForm() {
  const [loading, setLoading] = useState(false);

  return (
   <form
  action={async (formData) => {
    setLoading(true);
    await createCustomer(formData);
  }}
  className="space-y-8 rounded-2xl border border-zinc-800 bg-zinc-900 p-8 shadow-xl"
>
      {/* ================================
          Customer Information
      ================================= */}

      <section>
        <h2 className="mb-6 text-2xl font-bold">
          Customer Information
        </h2>

        <div className="grid gap-6 md:grid-cols-2">

          <div>
            <label className="mb-2 block text-sm font-medium">
              First Name
            </label>

            <input
              name="firstName"
              required
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Last Name
            </label>

            <input
              name="lastName"
              required
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Phone
            </label>

            <input
              name="phone"
              required
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Email
            </label>

            <input
              type="email"
              name="email"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3"
            />
          </div>

        </div>
      </section>

      {/* ================================
          Address
      ================================= */}

      <section>

        <h2 className="mb-6 text-2xl font-bold">
          Address
        </h2>

        <div className="space-y-6">

          <div>
            <label className="mb-2 block text-sm font-medium">
              Address
            </label>

            <input
              name="address"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-3">

            <div>
              <label className="mb-2 block text-sm font-medium">
                City
              </label>

              <input
                name="city"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                State
              </label>

              <input
                name="state"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                ZIP Code
              </label>

              <input
                name="zipCode"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3"
              />
            </div>

          </div>

        </div>

      </section>

      {/* ================================
          Notes
      ================================= */}

      <section>

        <h2 className="mb-6 text-2xl font-bold">
          Notes
        </h2>

        <textarea
          name="notes"
          rows={5}
          className="w-full rounded-lg border border-zinc-700 bg-zinc-800 p-3"
        />

      </section>

      {/* ================================
          Buttons
      ================================= */}

      <div className="flex justify-end gap-4">

        <button
          type="reset"
          className="rounded-lg border border-zinc-700 px-6 py-3"
        >
          Clear
        </button>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-green-600 px-6 py-3 font-semibold hover:bg-green-500 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save Customer"}
        </button>

      </div>

    </form>
  );
}