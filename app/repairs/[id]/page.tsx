import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/app/lib/prisma";
import { uploadRepairPhoto } from "@/app/actions/repairActions";

// ==========================================
// Repair Details Page
// Displays one repair ticket selected by ID.
// ==========================================

type RepairDetailsPageProps = {
  // Current Next.js dynamic route parameters are asynchronous.
  params: Promise<{
    id: string;
  }>;
};

export default async function RepairDetailsPage({
  params,
}: RepairDetailsPageProps) {
  // Read the repair ID from the URL.
  // Example: /repairs/1 gives us "1".
  const { id } = await params;

  // Convert the URL value from text into a number.
  const repairId = Number(id);

  // Show the 404 page when the URL does not contain a valid number.
  if (!Number.isInteger(repairId)) {
    notFound();
  }

// Load the repair, its history, and its uploaded photos.
const repair = await prisma.repair.findUnique({
    where: {
      id: repairId,
    },
    include: {
      history: {
        orderBy: {
          createdAt: "desc",
        },
      },

      photos: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });


  // Show the 404 page when the repair does not exist.
  if (!repair) {
    notFound();
  }
    // Attach the current repair ID to the photo upload action.
    const uploadRepairPhotoWithId = uploadRepairPhoto.bind(
      null,
      repair.id,
    );

  return (
    <main className="min-h-screen bg-zinc-950 px-8 py-8 text-white">
      <div className="mx-auto max-w-5xl">
        {/* Page Header */}
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-400">
              Repair Ticket
            </p>

            <h1 className="mt-3 text-4xl font-bold">
              Repair #{repair.id.toString().padStart(4, "0")}
            </h1>

            <p className="mt-4 text-zinc-400">
              Created{" "}
              {repair.createdAt.toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>

          <div className="flex gap-3">
          {/* Opens the edit page for this repair. */}
          <Link
            href={`/repairs/${repair.id}/edit`}
            className="rounded-lg bg-blue-500 px-5 py-3 font-semibold text-white transition hover:bg-blue-400"
          >
            Edit Repair
          </Link>

          {/* Returns to the repair queue. */}
          <Link
            href="/repairs"
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-5 py-3 font-semibold transition hover:border-blue-500"
          >
            Back to Repairs
          </Link>
        </div>
        </div>

        {/* Status Summary */}
        <section className="mt-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <p className="text-sm text-zinc-400">Status</p>
            <p className="mt-2 font-semibold capitalize text-blue-300">
              {repair.status.replaceAll("-", " ")}
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <p className="text-sm text-zinc-400">Priority</p>
            <p className="mt-2 font-semibold capitalize">
              {repair.priority}
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <p className="text-sm text-zinc-400">Estimated Cost</p>
            <p className="mt-2 font-semibold">
              {repair.estimatedCost === null
                ? "Not entered"
                : repair.estimatedCost.toLocaleString("en-US", {
                    style: "currency",
                    currency: "USD",
                  })}
            </p>
          </div>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {/* Customer Information */}
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-xl font-semibold">Customer Information</h2>

            <dl className="mt-6 space-y-5">
              <div>
                <dt className="text-sm text-zinc-400">Customer Name</dt>
                <dd className="mt-1 font-medium">{repair.customerName}</dd>
              </div>

              <div>
                <dt className="text-sm text-zinc-400">Phone Number</dt>
                <dd className="mt-1 font-medium">{repair.phoneNumber}</dd>
              </div>
            </dl>
          </section>

          {/* Device Information */}
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-xl font-semibold">Device Information</h2>

            <dl className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-zinc-400">Device Type</dt>
                <dd className="mt-1 font-medium capitalize">
                  {repair.deviceType.replaceAll("-", " ")}
                </dd>
              </div>

              <div>
                <dt className="text-sm text-zinc-400">Brand</dt>
                <dd className="mt-1 font-medium">{repair.brand}</dd>
              </div>

              <div>
                <dt className="text-sm text-zinc-400">Model</dt>
                <dd className="mt-1 font-medium">{repair.model}</dd>
              </div>

              <div>
                <dt className="text-sm text-zinc-400">Serial Number</dt>
                <dd className="mt-1 font-medium">{repair.serialNumber}</dd>
              </div>
            </dl>
          </section>
        </div>

        {/* Repair Information */}
        <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-xl font-semibold">Repair Information</h2>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div>
              <p className="text-sm text-zinc-400">Reported Problem</p>
              <p className="mt-2 whitespace-pre-wrap">
                {repair.reportedProblem}
              </p>
            </div>

            <div>
              <p className="text-sm text-zinc-400">Accessories</p>
              <p className="mt-2">{repair.accessories || "None listed"}</p>
            </div>

            <div>
              <p className="text-sm text-zinc-400">Assigned Technician</p>
              <p className="mt-2">{repair.technician || "Unassigned"}</p>
            </div>

            <div>
              <p className="text-sm text-zinc-400">Device Password / PIN</p>
              <p className="mt-2">
                {repair.devicePassword || "Not provided"}
              </p>
            </div>
          </div>
        </section>

         {/* Technician Notes */}
        <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-xl font-semibold">Technician Notes</h2>

          <p className="mt-4 whitespace-pre-wrap text-zinc-300">
            {repair.technicianNotes || "No technician notes have been added."}
          </p>
        </section>
        
        
        {/* ==========================================
                Repair Photos
                Uploads and displays photos connected
                to this repair ticket.
            ========================================== */}
            <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">Repair Photos</h2>

                  <p className="mt-2 text-sm text-zinc-400">
                    Add intake, damage, repair-progress, or completed photos.
                  </p>
                </div>

                <p className="text-sm text-zinc-500">
                  {repair.photos.length} photo
                  {repair.photos.length === 1 ? "" : "s"}
                </p>
              </div>

              {/* Photo Upload Form */}
              <form
                action={uploadRepairPhotoWithId}
                className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950 p-5"
              >
                <div className="grid gap-5 md:grid-cols-2">
                  {/* Image File */}
                  <div>
                    <label
                      htmlFor="photo"
                      className="mb-2 block text-sm text-zinc-400"
                    >
                      Select Photo
                    </label>

                    <input
                      id="photo"
                      name="photo"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      required
                      className="block w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm text-zinc-300 file:mr-4 file:rounded-md file:border-0 file:bg-blue-500 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-blue-400"
                    />
                  </div>

                  {/* Photo Category */}
                  <div>
                    <label
                      htmlFor="photoType"
                      className="mb-2 block text-sm text-zinc-400"
                    >
                      Photo Type
                    </label>

                    <select
                      id="photoType"
                      name="photoType"
                      defaultValue="intake"
                      className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 outline-none focus:border-blue-500"
                    >
                      <option value="intake">Intake</option>
                      <option value="damage">Damage</option>
                      <option value="repair">Repair Progress</option>
                      <option value="completed">Completed</option>
                      <option value="serial-number">Serial Number</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Optional Caption */}
                <div className="mt-5">
                  <label
                    htmlFor="caption"
                    className="mb-2 block text-sm text-zinc-400"
                  >
                    Caption
                  </label>

                  <input
                    id="caption"
                    name="caption"
                    type="text"
                    placeholder="Example: Cracked screen before repair"
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 outline-none focus:border-blue-500"
                  />
                </div>

                {/* Submit Button */}
                <div className="mt-5 flex justify-end">
                  <button
                    type="submit"
                    className="rounded-lg bg-blue-500 px-5 py-3 font-semibold text-white transition hover:bg-blue-400"
                  >
                    Upload Photo
                  </button>
                </div>
              </form>

              {/* Empty Gallery Message */}
              {repair.photos.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-zinc-700 px-6 py-10 text-center">
                  <p className="font-medium">No photos uploaded yet</p>

                  <p className="mt-2 text-sm text-zinc-400">
                    Upload an intake or damage photo to begin documenting this repair.
                  </p>
                </div>
              ) : (
                /* Uploaded Photo Gallery */
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {repair.photos.map((photo) => (
                    <article
                      key={photo.id}
                      className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950"
                    >
                      <img
                        src={photo.imageUrl}
                        alt={photo.caption || photo.fileName}
                        className="aspect-video w-full object-cover"
                      />

                      <div className="p-4">
                        <div className="flex items-center justify-between gap-3">
                          <span className="rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-xs font-medium capitalize text-blue-300">
                            {photo.photoType.replaceAll("-", " ")}
                          </span>

                          <span className="text-xs text-zinc-500">
                            {photo.createdAt.toLocaleDateString("en-US")}
                          </span>
                        </div>

                        <p className="mt-3 font-medium">
                          {photo.caption || "No caption"}
                        </p>

                        <p className="mt-1 truncate text-xs text-zinc-500">
                          {photo.fileName}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

        {/* ==========================================
            Repair History
            Displays a timeline of changes made
            to this repair ticket.
        ========================================== */}
        <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="text-xl font-semibold">Repair History</h2>

          <div className="mt-6 space-y-4">
            {repair.history.length === 0 ? (
              <p className="text-zinc-500">
                No repair history yet.
              </p>
            ) : (
              repair.history.map((entry) => (
                <div
                  key={entry.id}
                  className="border-b border-zinc-800 pb-4 last:border-b-0 last:pb-0"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="font-medium">
                      {entry.event}
                    </h3>

                    <span className="text-sm text-zinc-500">
                      {entry.createdAt.toLocaleString("en-US")}
                    </span>
                  </div>

                  {entry.details && (
                    <p className="mt-2 text-zinc-400">
                      {entry.details}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </main>
  );
}