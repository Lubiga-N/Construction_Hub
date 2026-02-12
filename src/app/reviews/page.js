import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function avg(review) {
  return (
    (review.quality_rating + review.timeliness_rating + review.budget_adherence_rating + review.communication_rating) /
    4
  ).toFixed(1);
}

export default async function ReviewsPage({ searchParams }) {
  const success = searchParams?.success;

  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?error=Please%20login%20first");
  }

  const { data: appUser } = await supabase.from("users").select("role").eq("id", user.id).maybeSingle();

  let query = supabase
    .from("reviews")
    .select(
      "id, project_id, owner_id, builder_id, quality_rating, timeliness_rating, budget_adherence_rating, communication_rating, comment, photo_urls, created_at"
    )
    .order("created_at", { ascending: false });

  query = appUser?.role === "owner" ? query.eq("owner_id", user.id) : query.eq("builder_id", user.id);

  const { data: reviews = [] } = await query;

  return (
    <section className="space-y-6 rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Project Reviews</h1>
          <p className="mt-2 text-sm text-slate-600">Evidence-based review records with mandatory photos.</p>
        </div>

        <Link href="/dashboard" className="text-sm text-brand-700 hover:underline">
          ← Back to Dashboard
        </Link>
      </div>

      {success ? <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p> : null}

      {reviews.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">No reviews yet.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <article key={review.id} className="rounded-xl border border-slate-200 p-4">
              <p className="text-sm text-slate-500">Project ID: {review.project_id}</p>
              <p className="mt-1 text-sm font-semibold">Average Rating: {avg(review)} / 5</p>

              <ul className="mt-2 space-y-1 text-sm text-slate-700">
                <li>Quality: {review.quality_rating}</li>
                <li>Timeliness: {review.timeliness_rating}</li>
                <li>Budget adherence: {review.budget_adherence_rating}</li>
                <li>Communication: {review.communication_rating}</li>
              </ul>

              {review.comment ? <p className="mt-3 text-sm text-slate-700">{review.comment}</p> : null}

              <div className="mt-3 flex flex-wrap gap-2">
                {review.photo_urls?.map((url) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer" className="text-xs text-brand-700 underline">
                    Evidence photo
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
