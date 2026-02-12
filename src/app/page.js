import Link from "next/link";

export default function HomePage() {
  return (
    <section className="space-y-8 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div className="space-y-3">
        <p className="inline-flex rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-700">
          All Steps Complete
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">Construction Hub</h1>
        <p className="max-w-2xl text-slate-600">
          End-to-end marketplace MVP is complete from authentication to reviews, including deployment guidance for Vercel.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-slate-200 p-4">
          <h2 className="font-semibold">Core platform complete</h2>
          <p className="mt-2 text-sm text-slate-600">Auth, profiles, discovery, messaging, verification, and review workflows are implemented.</p>
        </article>
        <article className="rounded-xl border border-slate-200 p-4">
          <h2 className="font-semibold">Deployment ready</h2>
          <p className="mt-2 text-sm text-slate-600">Follow DEPLOYMENT.md for GitHub push, Vercel setup, env vars, and Supabase production config.</p>
        </article>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/dashboard" className="inline-flex items-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
          Open Dashboard
        </Link>
        <Link href="/reviews" className="inline-flex items-center rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          Open Reviews
        </Link>
      </div>
    </section>
  );
}
