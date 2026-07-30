import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/app/lib/prisma";
import { updateRepair } from "@/app/actions/repairActions";

// ==========================================
// Edit Repair Page
// Loads one repair ticket and allows the
// technician to update selected fields.
// ==========================================

type EditRepairPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditRepairPage({
  params,
}: EditRepairPageProps) {
  // Read the repair ID from the URL.
  const { id } = await params;

  // Convert the ID from text into a number.
  const repairId = Number(id);

  // Show the 404 page if the ID is invalid.
  if (!Number.isInteger(repairId)) {
    notFound();
  }

  // Load the selected repair from the database.
  const repair = await prisma.repair.findUnique({
    where: {
      id: repairId,
    },
  });

  // Show the 404 page if the repair does not exist.
  if (!repair) {
    notFound();
  }

  // Bind the current repair ID to the update action.
  // The form will only need to send its FormData.
  const updateRepairWithId = updateRepair.bind(null, repair.id);

  return (
    <main className="min-h-screen bg-zinc-950 px-8 py-8 text-white">
      <div className="mx-auto max-w-4xl">
        {/* Page Header */}
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-400">
              Repair Management
            </p>

            <h1 className="mt-3 text-4xl font-bold">
              Edit Repair #{repair.id.toString().padStart(4, "0")}
            </h1>

            <p className="mt-4 text-zinc-400">
              Update the repair status, assignment, cost, and technician notes.
            </p>
          </div>

          <Link
            href={`/repairs/${repair.id}`}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-5 py-3 font-semibold transition hover:border-blue-500"
          >
            Cancel
          </Link>
        </div>

        {/* ==========================================
            Edit Repair Form
            Sends the updated fields to updateRepair.
        ========================================== */}
        <form action={updateRepairWithId} className="mt-10 space-y-6">
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-xl font-semibold">Repair Settings</h2>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {/* Priority */}
              <div>
                <label
                  htmlFor="priority"
                  className="mb-2 block text-sm text-zinc-400"
                >
                  Priority
                </label>

                <select
                  id="priority"
                  name="priority"
                  defaultValue={repair.priority}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="rush">Rush</option>
                </select>
              </div>

              {/* Repair Status */}
              <div>
                <label
                  htmlFor="status"
                  className="mb-2 block text-sm text-zinc-400"
                >
                  Repair Status
                </label>

                <select
                  id="status"
                  name="status"
                  defaultValue={repair.status}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="checked-in">Checked In</option>
                  <option value="diagnosing">Diagnosing</option>
                  <option value="waiting-approval">
                    Waiting for Approval
                  </option>
                  <option value="waiting-parts">Waiting for Parts</option>
                  <option value="repair-in-progress">
                    Repair in Progress
                  </option>
                  <option value="testing">Testing</option>
                  <option value="ready-pickup">Ready for Pickup</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              {/* Estimated Cost */}
              <div>
                <label
                  htmlFor="estimatedCost"
                  className="mb-2 block text-sm text-zinc-400"
                >
                  Estimated Cost
                </label>

                <input
                  id="estimatedCost"
                  name="estimatedCost"
                  type="number"
                  min="0"
                  step="0.01"
                  defaultValue={repair.estimatedCost ?? ""}
                  placeholder="0.00"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              {/* Assigned Technician */}
              <div>
                <label
                  htmlFor="technician"
                  className="mb-2 block text-sm text-zinc-400"
                >
                  Assigned Technician
                </label>

                <input
                  id="technician"
                  name="technician"
                  type="text"
                  defaultValue={repair.technician ?? ""}
                  placeholder="Technician name"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </section>

          {/* Technician Notes */}
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-xl font-semibold">Technician Notes</h2>

            <label
              htmlFor="technicianNotes"
              className="mt-6 mb-2 block text-sm text-zinc-400"
            >
              Internal Notes
            </label>

            <textarea
              id="technicianNotes"
              name="technicianNotes"
              rows={8}
              defaultValue={repair.technicianNotes ?? ""}
              placeholder="Add diagnostic findings, repairs performed, testing results, or recommendations..."
              className="w-full resize-y rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
            />
          </section>

          {/* Form Buttons */}
          <div className="flex justify-end gap-4">
            <Link
              href={`/repairs/${repair.id}`}
              className="rounded-lg border border-zinc-700 bg-zinc-900 px-6 py-3 font-semibold transition hover:border-zinc-500"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="rounded-lg bg-blue-500 px-6 py-3 font-semibold text-white transition hover:bg-blue-400"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}