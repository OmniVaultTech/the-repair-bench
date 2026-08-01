import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/app/lib/prisma";
import {
  addRepairPart,
  deleteRepairPart,
  updateRepairPricing,
  uploadRepairPhoto,
} from "@/app/actions/repairActions";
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
        // Load all replacement parts for this repair.
    parts: {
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
const uploadRepairPhotoWithId =
  uploadRepairPhoto.bind(
    null,
    repair.id,
  );

// Attach the repair ID to the Add Part action.
const addRepairPartWithId =
  addRepairPart.bind(
    null,
    repair.id,
  );

// Attach the repair ID to the pricing action.
const updateRepairPricingWithId =
  updateRepairPricing.bind(
    null,
    repair.id,
  );

        // ==========================================
        // Calculate repair part totals.
        // ==========================================

        const totalPartCost = repair.parts.reduce(
          (total, part) => total + (part.unitCost * part.quantity) + part.shippingCost,
          0,
        );

        const totalCustomerPrice = repair.parts.reduce(
          (total, part) => total + (part.unitPrice * part.quantity),
          0,
        );

        const totalProfit = totalCustomerPrice - totalPartCost;
        // ==========================================
        // Calculate labor and invoice totals.
        // ==========================================

        // Labor hours multiplied by the hourly rate.
        const laborTotal =
          repair.laborHours * repair.hourlyRate;

        // Amount charged to the customer before tax.
        const invoiceSubtotal =
          totalCustomerPrice + laborTotal;

        // Convert the tax percentage into a decimal.
        // Example: 6% becomes 0.06.
        const taxAmount =
          invoiceSubtotal * (repair.taxRate / 100);

        // Final amount charged to the customer.
        const grandTotal =
          invoiceSubtotal + taxAmount;

        // Estimated profit after parts cost.
        // Labor is currently treated as income.
        const estimatedRepairProfit =
          grandTotal - totalPartCost;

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
          <Link
            href={`/repairs/${repair.id}/invoice`}
            className="rounded-lg bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-500"
          >
            View Invoice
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
            Parts & Costs
        ========================================== */}
        <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">
                Parts & Costs
              </h2>

              <p className="mt-2 text-sm text-zinc-400">
                Track replacement parts used during this repair.
              </p>
            </div>

            <p className="text-sm text-zinc-500">
              {repair.parts.length} part
              {repair.parts.length === 1 ? "" : "s"}
            </p>
          </div>

          {/* Add Part Form */}
          <form
            action={addRepairPartWithId}
            className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950 p-5"
          >
            <div className="grid gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm text-zinc-400">
                  Part Name
                </label>

                <input
                  name="partName"
                  required
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-400">
                  Part Number
                </label>

                <input
                  name="partNumber"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-400">
                  Supplier
                </label>

                <input
                  name="supplier"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-400">
                  Status
                </label>

                <select
                  name="status"
                  defaultValue="needed"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3"
                >
                  <option value="needed">Needed</option>
                  <option value="ordered">Ordered</option>
                  <option value="received">Received</option>
                  <option value="installed">Installed</option>
                  <option value="returned">Returned</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-400">
                  Quantity
                </label>

                <input
                  type="number"
                  name="quantity"
                  defaultValue={1}
                  min={1}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-400">
                  Unit Cost
                </label>

                <input
                  type="number"
                  step="0.01"
                  name="unitCost"
                  defaultValue={0}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-400">
                  Customer Price
                </label>

                <input
                  type="number"
                  step="0.01"
                  name="unitPrice"
                  defaultValue={0}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-400">
                  Shipping Cost
                </label>

                <input
                  type="number"
                  step="0.01"
                  name="shippingCost"
                  defaultValue={0}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3"
                />
              </div>
            </div>

            <div className="mt-5">
              <label className="mb-2 block text-sm text-zinc-400">
                Notes
              </label>

              <textarea
                name="notes"
                rows={3}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-500"
              >
                Add Part
              </button>
            </div>
          </form>
          {/* Saved Parts */}

          {repair.parts.length === 0 ? (

            <div className="mt-6 rounded-xl border border-dashed border-zinc-700 p-8 text-center">
              <p className="font-medium">
                No parts have been added yet.
              </p>

              <p className="mt-2 text-sm text-zinc-400">
                Add your first replacement part above.
              </p>
            </div>

          ) : (

            <div className="mt-6 overflow-hidden rounded-xl border border-zinc-800">

              <table className="w-full">

                <thead className="bg-zinc-800">

                  <tr className="text-left">

                    <th className="px-4 py-3">Part</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-center">Qty</th>
                    <th className="px-4 py-3 text-right">Cost</th>
                    <th className="px-4 py-3 text-right">Customer</th>
                    <th className="px-4 py-3 text-right">Actions</th>

                  </tr>

                </thead>

                <tbody>

                  {repair.parts.map((part) => {

                    const cost =
                      (part.unitCost * part.quantity) +
                      part.shippingCost;

                    const customer =
                      part.unitPrice * part.quantity;

                    const profit =
                      customer - cost;

                    return (

                      <tr
                        key={part.id}
                        className="border-t border-zinc-800"
                      >

                        <td className="px-4 py-4">

                          <div className="font-medium">
                            {part.partName}
                          </div>

                          {part.partNumber && (
                            <div className="text-xs text-zinc-500">
                              {part.partNumber}
                            </div>
                          )}

                        </td>

                        <td className="px-4 py-4 capitalize">
                          {part.status}
                        </td>

                        <td className="px-4 py-4 text-center">
                          {part.quantity}
                        </td>

                        <td className="px-4 py-4 text-right">
                          ${cost.toFixed(2)}
                        </td>

                        <td className="px-4 py-4 text-right">
                          ${customer.toFixed(2)}
                        </td>

                        <td className="px-4 py-4 text-right text-green-400">
                          ${profit.toFixed(2)}
                        </td>
                        <td className="px-4 py-4 text-right">
                          <form
                            action={deleteRepairPart.bind(
                              null,
                              repair.id,
                              part.id,
                            )}
                          >
                            <button
                              type="submit"
                              className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/20"
                            >
                              Delete
                            </button>
                          </form>
                        </td>

                      </tr>

                    );

                  })}

                </tbody>

              </table>

            </div>

          )}
        </section>
        <div className="mt-6 rounded-xl bg-zinc-950 p-5">

        <div className="flex justify-between py-2">
          <span>Total Parts Cost</span>
          <span>${totalPartCost.toFixed(2)}</span>
        </div>

        <div className="flex justify-between py-2">
          <span>Customer Parts Total</span>
          <span>${totalCustomerPrice.toFixed(2)}</span>
        </div>

        <div className="flex justify-between border-t border-zinc-800 pt-4 text-lg font-semibold text-green-400">
          <span>Estimated Profit</span>
          <span>${totalProfit.toFixed(2)}</span>
        </div>

      </div>
            {/* ==========================================
                    Labor & Invoice
                    Saves labor pricing and calculates the
                    current repair invoice total.
                ========================================== */}
                <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
                  <div>
                    <h2 className="text-xl font-semibold">
                      Labor & Invoice
                    </h2>

                    <p className="mt-2 text-sm text-zinc-400">
                      Enter labor charges and calculate the customer total.
                    </p>
                  </div>

                  {/* Labor and Tax Form */}
                  <form
                    action={updateRepairPricingWithId}
                    className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950 p-5"
                  >
                    <div className="grid gap-5 md:grid-cols-3">
                      {/* Labor Hours */}
                      <div>
                        <label
                          htmlFor="laborHours"
                          className="mb-2 block text-sm text-zinc-400"
                        >
                          Labor Hours
                        </label>

                        <input
                          id="laborHours"
                          name="laborHours"
                          type="number"
                          min="0"
                          step="0.25"
                          defaultValue={repair.laborHours}
                          required
                          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 outline-none focus:border-blue-500"
                        />
                      </div>

                      {/* Hourly Rate */}
                      <div>
                        <label
                          htmlFor="hourlyRate"
                          className="mb-2 block text-sm text-zinc-400"
                        >
                          Hourly Rate
                        </label>

                        <input
                          id="hourlyRate"
                          name="hourlyRate"
                          type="number"
                          min="0"
                          step="0.01"
                          defaultValue={repair.hourlyRate}
                          required
                          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 outline-none focus:border-blue-500"
                        />
                      </div>

                      {/* Tax Rate */}
                      <div>
                        <label
                          htmlFor="taxRate"
                          className="mb-2 block text-sm text-zinc-400"
                        >
                          Tax Rate (%)
                        </label>

                        <input
                          id="taxRate"
                          name="taxRate"
                          type="number"
                          min="0"
                          step="0.01"
                          defaultValue={repair.taxRate}
                          required
                          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 outline-none focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div className="mt-5 flex justify-end">
                      <button
                        type="submit"
                        className="rounded-lg bg-blue-500 px-5 py-3 font-semibold text-white transition hover:bg-blue-400"
                      >
                        Save Pricing
                      </button>
                    </div>
                  </form>

                  {/* Invoice Totals */}
                  <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950 p-5">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-zinc-400">
                          Customer Parts Total
                        </span>

                        <span className="font-medium">
                          {totalCustomerPrice.toLocaleString("en-US", {
                            style: "currency",
                            currency: "USD",
                          })}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <span className="text-zinc-400">
                          Labor
                        </span>

                        <span className="font-medium">
                          {laborTotal.toLocaleString("en-US", {
                            style: "currency",
                            currency: "USD",
                          })}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <span className="text-zinc-400">
                          Subtotal
                        </span>

                        <span className="font-medium">
                          {invoiceSubtotal.toLocaleString("en-US", {
                            style: "currency",
                            currency: "USD",
                          })}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4">
                        <span className="text-zinc-400">
                          Tax ({repair.taxRate}%)
                        </span>

                        <span className="font-medium">
                          {taxAmount.toLocaleString("en-US", {
                            style: "currency",
                            currency: "USD",
                          })}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4 border-t border-zinc-800 pt-4 text-xl font-bold">
                        <span>Grand Total</span>

                        <span className="text-blue-300">
                          {grandTotal.toLocaleString("en-US", {
                            style: "currency",
                            currency: "USD",
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Internal Profit Summary */}
                  <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950 p-5">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold">
                          Estimated Repair Profit
                        </p>

                        <p className="mt-1 text-sm text-zinc-500">
                          Grand total minus parts and shipping costs.
                        </p>
                      </div>

                      <span
                        className={`text-xl font-bold ${
                          estimatedRepairProfit >= 0
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      >
                        {estimatedRepairProfit.toLocaleString("en-US", {
                          style: "currency",
                          currency: "USD",
                        })}
                      </span>
                    </div>
                  </div>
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