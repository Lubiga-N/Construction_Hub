import { sendOtpAction } from "./actions";

export const dynamic = "force-dynamic";

export default function AuthPage({ searchParams }) {
  const error = searchParams?.error;
  const success = searchParams?.success;

  return (
    <section className="mx-auto max-w-xl space-y-6 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div>
        <h1 className="text-2xl font-bold">Login / Sign up</h1>
        <p className="mt-2 text-sm text-slate-600">
          Use your email to receive a secure OTP magic link. Select your role before continuing.
        </p>
      </div>

      {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
      {success ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p> : null}

      <form action={sendOtpAction} className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="fullName" className="text-sm font-medium text-slate-700">
            Full Name (optional)
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-300 focus:ring"
            placeholder="John Doe"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="email" className="text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-brand-300 focus:ring"
            placeholder="you@example.com"
          />
        </div>

        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-700">I am joining as</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-2 rounded-lg border border-slate-300 p-3 text-sm">
              <input type="radio" name="role" value="owner" required />
              Property Owner
            </label>
            <label className="flex items-center gap-2 rounded-lg border border-slate-300 p-3 text-sm">
              <input type="radio" name="role" value="builder" required />
              Builder / Contractor
            </label>
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Send OTP Link
        </button>
      </form>
    </section>
  );
}
