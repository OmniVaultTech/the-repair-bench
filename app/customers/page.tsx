import Link from "next/link";
import { prisma } from "@/app/lib/prisma";

export default async function CustomersPage() {
  const customers = await prisma.customer.findMany({
    orderBy: {
      lastName: "asc",
    },
    include: {
      _count: {
        select: {
          repairs: true,
        },
      },
    },
  });

  return (
    <main className="min-h-screen bg-zinc-950 p-8 text-white">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Customers</h1>
            <p className="mt-2 text-zinc-400">
              Manage your repair customers.
            </p>
          </div>

          <Link
            href="/customers/new"
            className="rounded-lg bg-green-600 px-5 py-3 font-semibold hover:bg-green-500"
          >
            + New Customer
          </Link>
        </div>

        <div className="overflow-hidden rounded-xl border border-zinc-800">

          <table className="w-full">

            <thead className="bg-zinc-900">
              <tr>
                <th className="p-4 text-left">Name</th>
                <th className="p-4 text-left">Phone</th>
                <th className="p-4 text-left">Email</th>
                <th className="p-4 text-center">Repairs</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>

              {customers.map((customer) => (
                <tr
                  key={customer.id}
                  className="border-t border-zinc-800"
                >
                  <td className="p-4 font-medium">
                    {customer.firstName} {customer.lastName}
                  </td>

                  <td className="p-4">
                    {customer.phone}
                  </td>

                  <td className="p-4">
                    {customer.email || "-"}
                  </td>

                  <td className="p-4 text-center">
                    {customer._count.repairs}
                  </td>

                  <td className="p-4 text-center">
                    <Link
                      href={`/customers/${customer.id}`}
                      className="text-blue-400 hover:text-blue-300"
                    >
                      View
                    </Link>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>

      </div>
    </main>
  );
}