import Sidebar from "./components/Sidebar";

export default function HomePage() {
  return (
    <div className="flex min-h-screen bg-zinc-950 text-white">
      <Sidebar />

      <main className="flex-1 px-8 py-8">
        <div className="mx-auto max-w-6xl">
          <header className="border-b border-zinc-800 pb-8">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-blue-400">
              Technician Workspace
            </p>

            <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-6xl">
              The Repair Bench
            </h1>

            <p className="mt-4 max-w-2xl text-lg text-zinc-400">
              An all-in-one workspace for computer, game console, mobile device,
              and electronics repair.
            </p>
          </header>

          <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
              <p className="text-sm text-zinc-400">Active Repairs</p>
              <p className="mt-3 text-3xl font-bold">0</p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
              <p className="text-sm text-zinc-400">Waiting for Parts</p>
              <p className="mt-3 text-3xl font-bold">0</p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
              <p className="text-sm text-zinc-400">Ready for Pickup</p>
              <p className="mt-3 text-3xl font-bold">0</p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
              <p className="text-sm text-zinc-400">Completed Today</p>
              <p className="mt-3 text-3xl font-bold">0</p>
            </div>
          </section>

          <section className="mt-10 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h2 className="text-xl font-semibold">Workspace</h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <button
                type="button"
                className="rounded-xl border border-zinc-700 bg-zinc-950 p-5 text-left transition hover:border-blue-500"
              >
                <span className="font-semibold">New Repair Ticket</span>
                <span className="mt-2 block text-sm text-zinc-400">
                  Check in a device and begin a repair.
                </span>
              </button>

              <button
                type="button"
                className="rounded-xl border border-zinc-700 bg-zinc-950 p-5 text-left transition hover:border-blue-500"
              >
                <span className="font-semibold">Diagnostics</span>
                <span className="mt-2 block text-sm text-zinc-400">
                  Run and record technician diagnostic tests.
                </span>
              </button>

              <button
                type="button"
                className="rounded-xl border border-zinc-700 bg-zinc-950 p-5 text-left transition hover:border-blue-500"
              >
                <span className="font-semibold">Repair Knowledge</span>
                <span className="mt-2 block text-sm text-zinc-400">
                  Search repair procedures, error codes, and known failures.
                </span>
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}