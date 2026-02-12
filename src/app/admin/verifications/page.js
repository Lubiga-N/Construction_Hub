import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { verifyBuilderAction } from "@/app/verification/actions";

export const dynamic = "force-dynamic";

export default async function AdminVerificationsPage({ searchParams }) {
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
  if (!appUser || appUser.role !== "admin") {
    redirect("/dashboard?error=Admin%20access%20required");
  }

  const { data: pendingBuilders = [], error: pendingError } = await supabase
    .from("builder_profiles")
    .select("user_id, company_name, location, verification_doc_url, is_verified")
    .not("verification_doc_url", "is", null)
    .eq("is_verified", false)
    .order("created_at", { ascending: false });

  const userIds = pendingBuilders.map((item) => item.user_id);
  const { data: users = [] } = userIds.length
    ? await supabase.from("users").select("id, full_name").in("id", userIds)
    : { data: [] };

  const namesMap = Object.fromEntries(users.map((item) => [item.id, item.full_name]));

  return (
    <section className="space-y-6 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Admin Verification Queue</h1>
          <p className="mt-2 text-sm text-slate-600">Review submitted builder documents and approve manually.</p>
        </div>
        <Link href="/dashboard" className="text-sm text-brand-700 hover:underline">
          ← Back to Dashboard
        </Link>
      </div>

      {pendingError ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{pendingError.message}</p> : null}
      {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
      {success ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p> : null}

      {pendingBuilders.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
          No pending verification requests.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {pendingBuilders.map((builder) => (
            <article key={builder.user_id} className="rounded-xl border border-slate-200 p-4">
              <h2 className="text-lg font-semibold">{builder.company_name}</h2>
              <p className="mt-1 text-sm text-slate-600">{namesMap[builder.user_id] || "Builder"}</p>
              <p className="mt-2 text-sm text-slate-700">Location: {builder.location}</p>

              <a href={builder.verification_doc_url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm text-brand-700 underline">
                View Uploaded Document
              </a>

              <form action={verifyBuilderAction} className="mt-4">
                <input type="hidden" name="builderUserId" value={builder.user_id} />
                <button type="submit" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">
                  Approve Builder
                </button>
              </form>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
