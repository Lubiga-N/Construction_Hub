import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { saveProfileAction } from "./actions";

export const dynamic = "force-dynamic";

function BuilderProfileForm({ data }) {
  return (
    <form action={saveProfileAction} className="space-y-4">
      <h2 className="text-lg font-semibold">Builder Profile</h2>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Company Name</span>
          <input
            name="companyName"
            required
            defaultValue={data?.company_name || ""}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Location</span>
          <input
            name="location"
            required
            defaultValue={data?.location || ""}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
          />
        </label>

        <label className="space-y-1 text-sm md:col-span-2">
          <span className="font-medium text-slate-700">Skills (comma separated)</span>
          <input
            name="skills"
            defaultValue={data?.skills?.join(", ") || ""}
            placeholder="Plumbing, Electrical, Civil Work"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
          />
        </label>

        <label className="space-y-1 text-sm md:col-span-2">
          <span className="font-medium text-slate-700">Project Types (comma separated)</span>
          <input
            name="projectTypes"
            defaultValue={data?.project_types?.join(", ") || ""}
            placeholder="Renovation, New Home, Commercial"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Budget Min</span>
          <input
            name="budgetMin"
            type="number"
            min="0"
            step="0.01"
            required
            defaultValue={data?.budget_min ?? ""}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Budget Max</span>
          <input
            name="budgetMax"
            type="number"
            min="0"
            step="0.01"
            required
            defaultValue={data?.budget_max ?? ""}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
          />
        </label>

        <label className="space-y-1 text-sm md:col-span-2">
          <span className="font-medium text-slate-700">Portfolio Image URLs (comma separated)</span>
          <textarea
            name="portfolioImageUrls"
            rows={3}
            defaultValue={data?.portfolio_image_urls?.join(", ") || ""}
            placeholder="https://.../image1.jpg, https://.../image2.jpg"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
          />
        </label>
      </div>

      <button className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700" type="submit">
        Save Builder Profile
      </button>
    </form>
  );
}

function OwnerProfileForm({ data }) {
  return (
    <form action={saveProfileAction} className="space-y-4">
      <h2 className="text-lg font-semibold">Owner Profile</h2>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1 text-sm md:col-span-2">
          <span className="font-medium text-slate-700">Project Location</span>
          <input
            name="projectLocation"
            required
            defaultValue={data?.project_location || ""}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
          />
        </label>

        <label className="space-y-1 text-sm md:col-span-2">
          <span className="font-medium text-slate-700">Project Type</span>
          <input
            name="projectType"
            required
            defaultValue={data?.project_type || ""}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Budget Min</span>
          <input
            name="budgetMin"
            type="number"
            min="0"
            step="0.01"
            required
            defaultValue={data?.budget_min ?? ""}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Budget Max</span>
          <input
            name="budgetMax"
            type="number"
            min="0"
            step="0.01"
            required
            defaultValue={data?.budget_max ?? ""}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
          />
        </label>
      </div>

      <button className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700" type="submit">
        Save Owner Profile
      </button>
    </form>
  );
}

export default async function ProfileSetupPage({ searchParams }) {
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

  if (!appUser) {
    redirect("/dashboard?error=Missing%20app%20user%20record");
  }

  const isBuilder = appUser.role === "builder";

  const { data: profileData } = isBuilder
    ? await supabase.from("builder_profiles").select("*").eq("user_id", user.id).maybeSingle()
    : await supabase.from("owner_profiles").select("*").eq("user_id", user.id).maybeSingle();

  return (
    <section className="space-y-6 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div>
        <h1 className="text-2xl font-bold">Profile Setup</h1>
        <p className="mt-2 text-sm text-slate-600">
          Complete your role-based profile. You are signed in as <strong>{appUser.role}</strong>.
        </p>
      </div>

      {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}
      {success ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p> : null}

      {isBuilder ? <BuilderProfileForm data={profileData} /> : <OwnerProfileForm data={profileData} />}

      <div className="pt-2">
        <Link href="/dashboard" className="text-sm text-brand-700 hover:underline">
          ← Back to Dashboard
        </Link>
      </div>
    </section>
  );
}
