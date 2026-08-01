import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/app/lib/prisma";

type DeviceDetailsPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function DeviceDetailsPage({
  params,
}: DeviceDetailsPageProps) {
  const { id } = await params;

  const deviceId = Number(id);

  if (!Number.isInteger(deviceId)) {
    notFound();
  }

  const device = await prisma.device.findUnique({
    where: {
      id: deviceId,
    },
    include: {
      customer: true,
      repairs: {
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!device) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-zinc-950 p-8 text-white">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-widest text-blue-400">
              Device Profile
            </p>

            <h1 className="text-4xl font-bold">
              {device.brand} {device.model}
            </h1>

            <p className="mt-2 text-zinc-400">
              {device.deviceType}
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              href={`/devices/${device.id}/edit`}
              className="rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
            >
              Edit Device
            </Link>

            <Link
              href="/devices"
              className="rounded-lg bg-zinc-800 px-5 py-3 font-semibold hover:bg-zinc-700"
            >
              Back to Devices
            </Link>
          </div>
        </div>

        {/* Device Information */}
        <div className="grid gap-6 lg:grid-cols-2">

          <div className="rounded-xl bg-zinc-900 p-6">
            <h2 className="mb-4 text-xl font-bold">
              Device Information
            </h2>

            <div className="space-y-3">
              <p><strong>Type:</strong> {device.deviceType}</p>
              <p><strong>Brand:</strong> {device.brand}</p>
              <p><strong>Model:</strong> {device.model}</p>
              <p><strong>Serial:</strong> {device.serialNumber || "N/A"}</p>
              <p><strong>Color:</strong> {device.color || "N/A"}</p>
              <p><strong>Storage:</strong> {device.storage || "N/A"}</p>
            </div>
          </div>

          <div className="rounded-xl bg-zinc-900 p-6">
            <h2 className="mb-4 text-xl font-bold">
              Owner
            </h2>

            <Link
              href={`/customers/${device.customer.id}`}
              className="text-lg text-blue-400 hover:text-blue-300"
            >
              {device.customer.firstName} {device.customer.lastName}
            </Link>

            <p className="mt-3 text-zinc-400">
              {device.customer.phone}
            </p>

            <p className="text-zinc-400">
              {device.customer.email}
            </p>
          </div>
        </div>

        {/* Notes */}
        <div className="mt-6 rounded-xl bg-zinc-900 p-6">
          <h2 className="mb-4 text-xl font-bold">
            Device Notes
          </h2>

          <p className="text-zinc-300">
            {device.notes || "No notes have been added."}
          </p>
        </div>

        {/* Repairs */}
        <div className="mt-6 rounded-xl bg-zinc-900 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">
              Repair History
            </h2>

            <span className="text-zinc-400">
              {device.repairs.length} repairs
            </span>
          </div>

          {device.repairs.length === 0 ? (
            <div className="rounded-lg border border-dashed border-zinc-700 p-8 text-center text-zinc-500">
              No repairs have been created for this device.
            </div>
          ) : (
            <div className="space-y-3">
              {device.repairs.map((repair) => (
                <Link
                  key={repair.id}
                  href={`/repairs/${repair.id}`}
                  className="block rounded-lg bg-zinc-800 p-4 hover:bg-zinc-700"
                >
                  <div className="flex justify-between">
                    <span>{repair.reportedProblem}</span>
                    <span>{repair.status}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}