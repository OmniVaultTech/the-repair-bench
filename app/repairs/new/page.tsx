import RepairForm from "@/app/components/RepairForm";

export default function NewRepairPage() {
  return (
    <main className="min-h-screen px-8 py-8">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-400">
          Repair Check-In
        </p>

        <h1 className="mt-3 text-4xl font-bold">
          New Repair Ticket
        </h1>

        <p className="mt-4 text-zinc-400">
          Enter the customer, device, and reported problem information.
        </p>

        <RepairForm />
      </div>
    </main>
  );
}