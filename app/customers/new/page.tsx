import CustomerForm from "@/app/components/CustomerForm";

export default function NewCustomerPage() {
  return (
    <main className="min-h-screen bg-zinc-950 p-8 text-white">
      <div className="mx-auto max-w-4xl">

        <h1 className="mb-8 text-4xl font-bold">
          New Customer
        </h1>

        <CustomerForm />

      </div>
    </main>
  );
}