import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function formatBudget(min, max) {
  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  });

  return `${formatter.format(min || 0)} - ${formatter.format(max || 0)}`;
}

export default async function ProjectsPage({ searchParams }) {
  const errorMessage = searchParams?.error;

  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?error=Please%20login%20first");
  }

  const { data: projects = [], error } = await supabase
    .from("projects")
    .select("id, title, location, project_type, budget_min, budget_max, status, owner_id, builder_id")
    .or(`owner_id.eq.${user.id},builder_id.eq.${user.id}`)
    .order("created_at", { ascending: false });

  const ownedClosedProjectIds = projects.filter((p) => p.owner_id === user.id && p.status === "closed").map((p) => p.id);
  const { data: existingReviews = [] } = ownedClosedProjectIds.length
    ? await supabase.from("reviews").select("project_id").in("project_id", ownedClosedProjectIds)
    : { data: [] };

  const reviewedProjectIds = new Set(existingReviews.map((review) => review.project_id));

  if (error) {
    return (
      <section className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-2xl font-bold">My Projects</h1>
        <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error.message}</p>
      </section>
    );
  }

  return (
    <section className="space-y-6 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">My Project Chats</h1>
          <p className="mt-2 text-sm text-slate-600">Each project has a dedicated one-to-one chat room.</p>
        </div>

        <Link href="/dashboard" className="text-sm text-brand-700 hover:underline">
          ← Back to Dashboard
        </Link>
      </div>

      {errorMessage ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{errorMessage}</p> : null}

      {projects.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
          No projects found yet. Create a project record first to start chatting.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => {
            const myRole = project.owner_id === user.id ? "Owner" : "Builder";
            const canReview = myRole === "Owner" && project.status === "closed" && !reviewedProjectIds.has(project.id);

            return (
              <article key={project.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold">{project.title}</h2>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">{project.status}</span>
                </div>

                <dl className="mt-3 space-y-1 text-sm text-slate-700">
                  <div>
                    <dt className="inline font-medium">Your Role:</dt> <dd className="inline">{myRole}</dd>
                  </div>
                  <div>
                    <dt className="inline font-medium">Location:</dt> <dd className="inline">{project.location}</dd>
                  </div>
                  <div>
                    <dt className="inline font-medium">Project Type:</dt> <dd className="inline">{project.project_type}</dd>
                  </div>
                  <div>
                    <dt className="inline font-medium">Budget:</dt> <dd className="inline">{formatBudget(project.budget_min, project.budget_max)}</dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Link
                    href={`/messages/${project.id}`}
                    className="inline-flex rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    Open Chat Room
                  </Link>

                  {canReview ? (
                    <Link
                      href={`/reviews/new?projectId=${project.id}`}
                      className="inline-flex rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Submit Review
                    </Link>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
