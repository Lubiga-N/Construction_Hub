import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOutAction } from "@/app/auth/actions";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?error=Please%20login%20first");
  }

  const { data: profile } = await supabase.from("users").select("role, full_name").eq("id", user.id).maybeSingle();
  const isOwner = profile?.role === "owner";
  const isBuilder = profile?.role === "builder";
  const isAdmin = profile?.role === "admin";

  return (
    <section className="space-y-6 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">
            Welcome {profile?.full_name || user.email}. You are logged in as <strong>{profile?.role || "owner"}</strong>.
          </p>
        </div>

        <form action={signOutAction}>
          <button type="submit" className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">
            Sign out
          </button>
        </form>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-slate-200 p-4">
          <h2 className="font-semibold">All Steps Complete</h2>
          <p className="mt-2 text-sm text-slate-600">Evidence-based reviews with mandatory photos are now implemented.</p>
        </article>

        <article className="rounded-xl border border-slate-200 p-4">
          <h2 className="font-semibold">Next</h2>
          <p className="mt-2 text-sm text-slate-600">Deployment guide is ready in DEPLOYMENT.md (GitHub + Vercel + env variables).</p>
        </article>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/profile/setup" className="inline-flex rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white">
          Edit My Profile
        </Link>
        {isOwner ? (
          <Link href="/builders" className="inline-flex rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">
            Discover Builders
          </Link>
        ) : null}
        <Link href="/projects" className="inline-flex rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">
          Open Project Chats
        </Link>
        <Link href="/reviews" className="inline-flex rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">
          View Reviews
        </Link>
        {isBuilder ? (
          <Link href="/verification" className="inline-flex rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">
            Submit Verification
          </Link>
        ) : null}
        {isAdmin ? (
          <Link href="/admin/verifications" className="inline-flex rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">
            Review Verification Queue
          </Link>
        ) : null}
      </div>
    </section>
  );
}
