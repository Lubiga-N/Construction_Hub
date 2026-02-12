import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function toNumber(value) {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function formatCurrency(value) {
  if (value === null || value === undefined) return "Not set";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

export default async function BuildersPage({ searchParams }) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?error=Please%20login%20first");
  }

  const { data: appUser } = await supabase.from("users").select("role").eq("id", user.id).maybeSingle();

  if (!appUser || appUser.role !== "owner") {
    redirect("/dashboard?error=Only%20owners%20can%20discover%20builders");
  }

  const location = searchParams?.location?.trim() || "";
  const projectType = searchParams?.projectType?.trim() || "";
  const budgetMin = toNumber(searchParams?.budgetMin);
  const budgetMax = toNumber(searchParams?.budgetMax);

  let query = supabase
    .from("builder_profiles")
    .select("user_id, company_name, location, skills, project_types, budget_min, budget_max, portfolio_image_urls, is_verified")
    .order("is_verified", { ascending: false })
    .order("created_at", { ascending: false });

  if (location) {
    query = query.ilike("location", `%${location}%`);
  }

  if (projectType) {
    query = query.contains("project_types", [projectType]);
  }

  if (budgetMin !== null) {
    query = query.gte("budget_max", budgetMin);
  }

  if (budgetMax !== null) {
    query = query.lte("budget_min", budgetMax);
  }

  const { data: builders = [], error: buildersError } = await query;

  if (buildersError) {
    return (
      <section className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-2xl font-bold">Builder Discovery</h1>
        <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{buildersError.message}</p>
      </section>
    );
  }

  const userIds = builders.map((builder) => builder.user_id);
  const { data: users = [] } = userIds.length
    ? await supabase.from("users").select("id, full_name").in("id", userIds)
    : { data: [] };

  const userNameMap = Object.fromEntries(users.map((item) => [item.id, item.full_name]));

  return (
    <section className="space-y-6 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Find Builders</h1>
          <p className="mt-2 text-sm text-slate-600">Search and filter builders by location, project type, and budget range.</p>
        </div>
        <Link href="/dashboard" className="text-sm text-brand-700 hover:underline">
          ← Back to Dashboard
        </Link>
      </div>

      <form className="grid gap-4 rounded-xl border border-slate-200 p-4 md:grid-cols-4">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Location</span>
          <input
            name="location"
            defaultValue={location}
            placeholder="City or area"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Project Type</span>
          <input
            name="projectType"
            defaultValue={projectType}
            placeholder="Renovation"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Budget Min</span>
          <input
            name="budgetMin"
            type="number"
            min="0"
            defaultValue={searchParams?.budgetMin || ""}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Budget Max</span>
          <input
            name="budgetMax"
            type="number"
            min="0"
            defaultValue={searchParams?.budgetMax || ""}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
          />
        </label>

        <div className="flex gap-2 md:col-span-4">
          <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
            Apply Filters
          </button>
          <Link href="/builders" className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50">
            Reset
          </Link>
        </div>
      </form>

      {builders.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
          No builders found for the selected filters.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {builders.map((builder) => (
            <article key={builder.user_id} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">{builder.company_name}</h2>
                  <p className="text-sm text-slate-600">{userNameMap[builder.user_id] || "Builder"}</p>
                </div>
                {builder.is_verified ? (
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">Verified</span>
                ) : null}
              </div>

              <dl className="mt-4 space-y-2 text-sm text-slate-700">
                <div>
                  <dt className="font-medium">Location</dt>
                  <dd>{builder.location}</dd>
                </div>
                <div>
                  <dt className="font-medium">Project Types</dt>
                  <dd>{builder.project_types?.length ? builder.project_types.join(", ") : "Not set"}</dd>
                </div>
                <div>
                  <dt className="font-medium">Skills</dt>
                  <dd>{builder.skills?.length ? builder.skills.join(", ") : "Not set"}</dd>
                </div>
                <div>
                  <dt className="font-medium">Budget Range</dt>
                  <dd>
                    {formatCurrency(builder.budget_min)} - {formatCurrency(builder.budget_max)}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
