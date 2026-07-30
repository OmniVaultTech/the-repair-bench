import { createRepair } from "@/app/actions/repairActions";
export default function RepairForm() {
  return (
    <form action={createRepair} className="mt-10 space-y-6">
      {/* ==========================================
          Customer Information Section
          Collects the customer's contact details.
      ========================================== */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <h2 className="text-xl font-semibold">Customer Information</h2>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {/* Customer Name */}
          <div>
            <label
              htmlFor="customerName"
              className="mb-2 block text-sm text-zinc-400"
            >
              Customer Name
            </label>

            <input
              id="customerName"
              name="customerName"
              type="text"
              placeholder="John Smith"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* Phone Number */}
          <div>
            <label
              htmlFor="phoneNumber"
              className="mb-2 block text-sm text-zinc-400"
            >
              Phone Number
            </label>

            <input
              id="phoneNumber"
              name="phoneNumber"
              type="tel"
              placeholder="(555) 555-5555"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </section>

      {/* ==========================================
          Device Information Section
          Collects details about the device being repaired.
      ========================================== */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <h2 className="text-xl font-semibold">Device Information</h2>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {/* Device Type */}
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
              defaultValue=""
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="" disabled>
                Select a device type
              </option>
              <option value="laptop">Laptop</option>
              <option value="desktop">Desktop</option>
              <option value="game-console">Game Console</option>
              <option value="handheld-console">Handheld Console</option>
              <option value="phone">Phone</option>
              <option value="tablet">Tablet</option>
              <option value="controller">Controller</option>
              <option value="printer">Printer</option>
              <option value="other">Other</option>
            </select>
          </div>

          {/* Brand */}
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
              type="text"
              placeholder="Dell, Sony, Microsoft, Apple..."
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* Model */}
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
              type="text"
              placeholder="Latitude 5420"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* Serial Number */}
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
              type="text"
              placeholder="ABC123456"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </section>

      {/* ==========================================
          Repair Details Section
          Collects the reported problem, accessories,
          device access information, priority, and status.
      ========================================== */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <h2 className="text-xl font-semibold">Repair Details</h2>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {/* Device Password or PIN */}
          <div>
            <label
              htmlFor="devicePassword"
              className="mb-2 block text-sm text-zinc-400"
            >
              Device Password / PIN
            </label>

            <input
              id="devicePassword"
              name="devicePassword"
              type="text"
              placeholder="Customer-provided password or PIN"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* Accessories Left With Device */}
          <div>
            <label
              htmlFor="accessories"
              className="mb-2 block text-sm text-zinc-400"
            >
              Accessories Left With Device
            </label>

            <input
              id="accessories"
              name="accessories"
              type="text"
              placeholder="Charger, case, controller, cables..."
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* Repair Priority */}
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
              defaultValue="normal"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="rush">Rush</option>
            </select>
          </div>

          {/* Initial Repair Status */}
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
              defaultValue="checked-in"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="checked-in">Checked In</option>
              <option value="diagnosing">Diagnosing</option>
              <option value="waiting-approval">Waiting for Approval</option>
              <option value="waiting-parts">Waiting for Parts</option>
              <option value="repair-in-progress">Repair in Progress</option>
              <option value="testing">Testing</option>
              <option value="ready-pickup">Ready for Pickup</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Reported Problem */}
        <div className="mt-6">
          <label
            htmlFor="reportedProblem"
            className="mb-2 block text-sm text-zinc-400"
          >
            Reported Problem
          </label>

          <textarea
            id="reportedProblem"
            name="reportedProblem"
            rows={5}
            placeholder="Describe the customer's issue in detail..."
            className="w-full resize-y rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
          />
        </div>
      </section>

            {/* ==========================================
          Technician Section
          Stores estimate and internal repair notes.
      ========================================== */}
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
        <h2 className="text-xl font-semibold">Technician Information</h2>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {/* Estimated Repair Cost */}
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
              placeholder="Technician name"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Internal Technician Notes */}
        <div className="mt-6">
          <label
            htmlFor="technicianNotes"
            className="mb-2 block text-sm text-zinc-400"
          >
            Technician Notes
          </label>

          <textarea
            id="technicianNotes"
            name="technicianNotes"
            rows={5}
            placeholder="Add diagnostic observations, testing notes, or recommended repairs..."
            className="w-full resize-y rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-blue-500"
          />
        </div>
      </section>

      {/* ==========================================
          Form Actions
          This button will save the repair ticket later.
      ========================================== */}
      <div className="flex justify-end">
        <button
          type="submit"
          className="rounded-lg bg-blue-500 px-6 py-3 font-semibold text-white transition hover:bg-blue-400"
        >
          Save Repair Ticket
        </button>
      </div>
    </form>
  );
}