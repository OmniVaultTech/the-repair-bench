import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/app/lib/prisma";
import {
  PrintInvoiceButton,
} from "@/app/components/PrintInvoiceButton";

// ==========================================
// Printable Repair Invoice
// Displays customer, device, parts, labor,
// tax, and final repair total.
// ==========================================

type RepairInvoicePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function RepairInvoicePage({
  params,
}: RepairInvoicePageProps) {
  // Read the repair ID from the URL.
  const { id } = await params;

  // Convert the URL value into a number.
  const repairId = Number(id);

  if (!Number.isInteger(repairId)) {
    notFound();
  }

  // Load the repair and all parts connected to it.
  const repair = await prisma.repair.findUnique({
    where: {
      id: repairId,
    },
    include: {
      parts: {
        orderBy: {
          createdAt: "asc",
        },
      },
    },
  });

  if (!repair) {
    notFound();
  }

  // ==========================================
  // Invoice Calculations
  // ==========================================

  const customerPartsTotal = repair.parts.reduce(
    (total, part) =>
      total + part.unitPrice * part.quantity,
    0,
  );

  const laborTotal =
    repair.laborHours * repair.hourlyRate;

  const subtotal =
    customerPartsTotal + laborTotal;

  const taxAmount =
    subtotal * (repair.taxRate / 100);

  const grandTotal =
    subtotal + taxAmount;

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-10 text-white print:bg-white print:px-0 print:py-0 print:text-black">
      <div className="mx-auto max-w-4xl print:max-w-none">
        {/* Screen-only controls */}
        <div className="mb-6 flex flex-wrap justify-between gap-3 print:hidden">
          <Link
            href={`/repairs/${repair.id}`}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-5 py-3 font-semibold transition hover:border-blue-500"
          >
            Back to Repair
          </Link>

          <PrintInvoiceButton />
        </div>

        {/* Printable Invoice */}
        <article className="rounded-2xl border border-zinc-800 bg-white p-8 text-black shadow-xl print:w-full print:max-w-none print:rounded-none print:border-0 print:p-0 print:text-sm print:shadow-none">
          {/* Invoice Header */}
          <header className="flex flex-wrap items-start justify-between gap-6 border-b border-zinc-300 pb-6">
            <div>
              <h1 className="text-3xl font-bold">
                The Repair Bench
              </h1>

              <p className="mt-2 text-zinc-600">
                Computer and Electronics Repair
              </p>
            </div>

            <div className="text-right">
              <p className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
                Invoice
              </p>

              <p className="mt-2 text-2xl font-bold">
                #{repair.id.toString().padStart(4, "0")}
              </p>

              <p className="mt-2 text-sm text-zinc-600">
                {repair.updatedAt.toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          </header>

          {/* Customer and Device Information */}
          <section className="mt-8 grid gap-8 md:grid-cols-2">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500">
                Customer
              </h2>

              <p className="mt-3 text-lg font-semibold">
                {repair.customerName}
              </p>

              <p className="mt-1 text-zinc-700">
                {repair.phoneNumber}
              </p>
            </div>

            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500">
                Device
              </h2>

              <p className="mt-3 text-lg font-semibold">
                {repair.brand} {repair.model}
              </p>

              <p className="mt-1 capitalize text-zinc-700">
                {repair.deviceType.replaceAll("-", " ")}
              </p>

              <p className="mt-1 text-sm text-zinc-600">
                Serial: {repair.serialNumber}
              </p>
            </div>
          </section>

          {/* Reported Problem */}
          <section className="mt-8">
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500">
              Reported Problem
            </h2>

            <p className="mt-3 whitespace-pre-wrap text-zinc-800">
              {repair.reportedProblem}
            </p>
          </section>

          {/* Parts Table */}
          <section className="mt-8">
            <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-500">
              Parts
            </h2>

            <div className="mt-4 overflow-hidden rounded-lg border border-zinc-300">
              <table className="w-full border-collapse">
                <thead className="bg-zinc-100">
                  <tr>
                    <th className="px-4 py-3 text-left">
                      Description
                    </th>

                    <th className="px-4 py-3 text-center">
                      Qty
                    </th>

                    <th className="px-4 py-3 text-right">
                      Unit Price
                    </th>

                    <th className="px-4 py-3 text-right">
                      Total
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {repair.parts.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-4 py-6 text-center text-zinc-500"
                      >
                        No parts charged.
                      </td>
                    </tr>
                  ) : (
                    repair.parts.map((part) => {
                      const lineTotal =
                        part.unitPrice * part.quantity;

                      return (
                        <tr
                          key={part.id}
                          className="border-t border-zinc-200"
                        >
                          <td className="px-4 py-3">
                            <p className="font-medium">
                              {part.partName}
                            </p>

                            {part.partNumber && (
                              <p className="mt-1 text-xs text-zinc-500">
                                Part #{part.partNumber}
                              </p>
                            )}
                          </td>

                          <td className="px-4 py-3 text-center">
                            {part.quantity}
                          </td>

                          <td className="px-4 py-3 text-right">
                            {part.unitPrice.toLocaleString("en-US", {
                              style: "currency",
                              currency: "USD",
                            })}
                          </td>

                          <td className="px-4 py-3 text-right font-medium">
                            {lineTotal.toLocaleString("en-US", {
                              style: "currency",
                              currency: "USD",
                            })}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Invoice Totals */}
          <section className="mt-8 ml-auto max-w-md">
            <div className="space-y-3">
              <div className="flex justify-between gap-6">
                <span className="text-zinc-600">
                  Parts
                </span>

                <span>
                  {customerPartsTotal.toLocaleString("en-US", {
                    style: "currency",
                    currency: "USD",
                  })}
                </span>
              </div>

              <div className="flex justify-between gap-6">
                <span className="text-zinc-600">
                  Labor
                </span>

                <span>
                  {laborTotal.toLocaleString("en-US", {
                    style: "currency",
                    currency: "USD",
                  })}
                </span>
              </div>

              <div className="flex justify-between gap-6">
                <span className="text-zinc-600">
                  Subtotal
                </span>

                <span>
                  {subtotal.toLocaleString("en-US", {
                    style: "currency",
                    currency: "USD",
                  })}
                </span>
              </div>

              <div className="flex justify-between gap-6">
                <span className="text-zinc-600">
                  Tax ({repair.taxRate}%)
                </span>

                <span>
                  {taxAmount.toLocaleString("en-US", {
                    style: "currency",
                    currency: "USD",
                  })}
                </span>
              </div>

              <div className="flex justify-between gap-6 border-t-2 border-black pt-4 text-xl font-bold">
                <span>Total</span>

                <span>
                  {grandTotal.toLocaleString("en-US", {
                    style: "currency",
                    currency: "USD",
                  })}
                </span>
              </div>
            </div>
          </section>

          {/* Invoice Footer */}
            <footer className="mt-8 border-t border-zinc-300 pt-5 print:mt-4 print:break-inside-avoid print:pt-3">
            <div className="grid grid-cols-2 gap-8">
                <div>
                <p className="text-sm font-semibold">
                    Technician
                </p>

                <p className="mt-2 text-zinc-700">
                    {repair.technician || "Unassigned"}
                </p>
                </div>

                <div>
                <p className="text-sm font-semibold">
                    Customer Signature
                </p>

                <div className="mt-8 border-b border-black print:mt-5" />
                </div>
            </div>

            <p className="mt-8 text-center text-sm text-zinc-500 print:mt-4">
                Thank you for choosing The Repair Bench.
            </p>
            </footer>
        </article>
      </div>
    </main>
  );
}