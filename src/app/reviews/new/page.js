import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { submitReviewAction } from "@/app/reviews/actions";

export const dynamic = "force-dynamic";

function RatingField({ name, label }) {
  return (
    <label className="space-y-1 text-sm">
      <span className="font-medium text-slate-700">{label} (1-5)</span>
      <input
        type="number"
        name={name}
        min="1"
        max="5"
        required
        className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
      />
    </label>
  );
}

export default async function NewReviewPage({ searchParams }) {
  const error = searchParams?.error;
  const projectId = searchParams?.projectId;

  if (!projectId) {
    redirect("/projects?error=Choose%20a%20project%20to%20review");
  }

  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?error=Please%20login%20first");
  }

  const { data: project } = await supabase
    .from("projects")
    .select("id, title, status, owner_id, builder_id")
    .eq("id", projectId)
    .maybeSingle();

  if (!project) {
    redirect("/projects?error=Project%20not%20found");
  }

  if (project.owner_id !== user.id) {
    redirect("/projects?error=Only%20owners%20can%20submit%20reviews");
  }

  if (project.status !== "closed") {
    redirect("/projects?error=Only%20closed%20projects%20can%20be%20reviewed");
  }

  return (
    <section className="space-y-6 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Submit Project Review</h1>
          <p className="mt-2 text-sm text-slate-600">
            Project: <span className="font-medium">{project.title}</span>
          </p>
        </div>
        <Link href="/projects" className="text-sm text-brand-700 hover:underline">
          ← Back to Projects
        </Link>
      </div>

      {error ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p> : null}

      <form action={submitReviewAction} className="space-y-4 rounded-xl border border-slate-200 p-4">
        <input type="hidden" name="projectId" value={projectId} />

        <div className="grid gap-4 md:grid-cols-2">
          <RatingField name="qualityRating" label="Quality" />
          <RatingField name="timelinessRating" label="Timeliness" />
          <RatingField name="budgetAdherenceRating" label="Budget Adherence" />
          <RatingField name="communicationRating" label="Communication" />
        </div>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Comment (optional)</span>
          <textarea
            name="comment"
            rows={4}
            placeholder="Describe your experience"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none ring-brand-300 focus:ring"
          />
        </label>

        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Evidence Photos (3 to 5 images)</span>
          <input
            type="file"
            name="reviewPhotos"
            accept="image/*"
            required
            multiple
            className="block w-full text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-brand-600 file:px-4 file:py-2 file:font-semibold file:text-white"
          />
        </label>

        <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
          Submit Review
        </button>
      </form>
    </section>
  );
}
