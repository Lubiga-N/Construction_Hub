"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function toRating(formData, key) {
  const value = Number(formData.get(key));
  if (Number.isNaN(value) || value < 1 || value > 5) return null;
  return value;
}

export async function submitReviewAction(formData) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?error=Please%20login%20first");
  }

  const projectId = formData.get("projectId")?.toString();
  const comment = formData.get("comment")?.toString().trim() || null;

  if (!projectId) {
    redirect("/projects?error=Missing%20project%20id");
  }

  const qualityRating = toRating(formData, "qualityRating");
  const timelinessRating = toRating(formData, "timelinessRating");
  const budgetAdherenceRating = toRating(formData, "budgetAdherenceRating");
  const communicationRating = toRating(formData, "communicationRating");

  if (!qualityRating || !timelinessRating || !budgetAdherenceRating || !communicationRating) {
    redirect(`/reviews/new?projectId=${projectId}&error=Please%20provide%20all%20ratings%20between%201%20and%205`);
  }

  const uploadedFiles = formData.getAll("reviewPhotos").filter((item) => typeof item !== "string" && item?.size);

  if (uploadedFiles.length < 3 || uploadedFiles.length > 5) {
    redirect(`/reviews/new?projectId=${projectId}&error=Upload%20between%203%20and%205%20images`);
  }

  const { data: project } = await supabase
    .from("projects")
    .select("id, owner_id, builder_id, status")
    .eq("id", projectId)
    .maybeSingle();

  if (!project) {
    redirect("/projects?error=Project%20not%20found");
  }

  if (project.owner_id !== user.id) {
    redirect("/projects?error=Only%20owners%20can%20submit%20reviews");
  }

  if (project.status !== "closed") {
    redirect(`/reviews/new?projectId=${projectId}&error=Project%20must%20be%20closed%20before%20review`);
  }

  const uploadedUrls = [];

  for (let index = 0; index < uploadedFiles.length; index += 1) {
    const file = uploadedFiles[index];
    const extension = file.name?.split(".").pop() || "jpg";
    const filePath = `${projectId}/${Date.now()}-${index}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("review-evidence")
      .upload(filePath, file, { upsert: true, contentType: file.type || "image/jpeg" });

    if (uploadError) {
      redirect(`/reviews/new?projectId=${projectId}&error=${encodeURIComponent(uploadError.message)}`);
    }

    const { data: publicUrlData } = supabase.storage.from("review-evidence").getPublicUrl(filePath);
    uploadedUrls.push(publicUrlData.publicUrl);
  }

  const { error: insertError } = await supabase.from("reviews").insert({
    project_id: projectId,
    owner_id: project.owner_id,
    builder_id: project.builder_id,
    quality_rating: qualityRating,
    timeliness_rating: timelinessRating,
    budget_adherence_rating: budgetAdherenceRating,
    communication_rating: communicationRating,
    comment,
    photo_urls: uploadedUrls
  });

  if (insertError) {
    redirect(`/reviews/new?projectId=${projectId}&error=${encodeURIComponent(insertError.message)}`);
  }

  redirect(`/reviews?success=Review%20submitted%20successfully`);
}
