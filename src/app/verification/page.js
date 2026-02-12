import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { submitVerificationDocAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function VerificationPage({ searchParams }) {
  const error = searchParams?.error;
  const success = searchParams?.success;

  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?error=Please%20login%20first");
  }

  const { data: appUser } = await supabase.from("users").select("role").eq("id", user.id).maybeSingle();
  if (!appUser || appUser.role !== "builder") {
    redirect("/dashboard?error=Only%20builders%20can%20access%20verification");
  }

  const { data: builderProfile } = await supabase
    .from("builder_profiles")
    .select("company_name, verification_doc_url, is_verified, verified_at")
    .eq("user_id", user.id)
    .maybeSingle();

  return (
    <section className="space-y-6 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Builder Verification</h1>
          <p className="mt-2 text-sm text-slate-600">Upload your ID or business proof. Admin will review and approve manually.</p>
        </div>
        <Link href="/dashboard" className="text-sm text-brand-700 hover:underline">
          ← Back to Dashboard
        </Link>
      </div>

      <div className="rounded-xl border border-slate-200 p-4 text-sm">
        <p>
          <span className="font-medium">Company:</span> {builderProfile?.company_name || "Not set"}
        </p>
        <p className="mt-2">
          <span className="font-medium">Status:</span>{" "}
          {builderProfile?.is_verified ? (
            <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">Verified</span>
          ) : (
            <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-700">Pending review</span>
          )}
        </p>
        {builderProfile?.verified_at ? (
          <p className="mt-2 text-slate-600">Verified at: {new Date(builderProfile.verified_at).toLocaleString()}</p>
        ) : null}
        {builderProfile?.verification_doc_url ? (
          <p className="mt-2">
            <a href={builderProfile.verification_doc_url} target="_blank" className="text-brand-700 underline" rel="noreferrer">
              View submitted document
            </a>
          </p>
        ) : null}
      </div>

      {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
      {success ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p> : null}

      <form action={submitVerificationDocAction} className="space-y-3 rounded-xl border border-slate-200 p-4">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Upload ID / Business Proof (PDF, JPG, PNG)</span>
          <input
            type="file"
            name="verificationDocument"
            accept=".pdf,.png,.jpg,.jpeg"
            required
            className="block w-full text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:font-semibold file:text-white"
          />
        </label>

        <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
          Submit Verification
        </button>
      </form>
    </section>
  );
}
