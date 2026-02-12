"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function parseCsv(input) {
  return (input || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseBudget(value) {
  const numeric = Number(value);
  if (Number.isNaN(numeric) || numeric < 0) return null;
  return numeric;
}

export async function saveProfileAction(formData) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?error=Please%20login%20first");
  }

  const { data: appUser, error: appUserError } = await supabase
    .from("users")
    .select("id, role")
    .eq("id", user.id)
    .maybeSingle();

  if (appUserError || !appUser) {
    redirect("/dashboard?error=User%20profile%20not%20found");
  }

  if (appUser.role === "builder") {
    const companyName = formData.get("companyName")?.toString().trim();
    const location = formData.get("location")?.toString().trim();
    const skills = parseCsv(formData.get("skills")?.toString());
    const projectTypes = parseCsv(formData.get("projectTypes")?.toString());
    const budgetMin = parseBudget(formData.get("budgetMin")?.toString());
    const budgetMax = parseBudget(formData.get("budgetMax")?.toString());
    const portfolioImageUrls = parseCsv(formData.get("portfolioImageUrls")?.toString());

    if (!companyName || !location || budgetMin === null || budgetMax === null || budgetMax < budgetMin) {
      redirect("/profile/setup?error=Please%20fill%20all%20builder%20fields%20correctly");
    }

    const { error } = await supabase.from("builder_profiles").upsert(
      {
        user_id: user.id,
        company_name: companyName,
        location,
        skills,
        project_types: projectTypes,
        budget_min: budgetMin,
        budget_max: budgetMax,
        portfolio_image_urls: portfolioImageUrls
      },
      { onConflict: "user_id" }
    );

    if (error) {
      redirect(`/profile/setup?error=${encodeURIComponent(error.message)}`);
    }
  }

  if (appUser.role === "owner") {
    const projectLocation = formData.get("projectLocation")?.toString().trim();
    const projectType = formData.get("projectType")?.toString().trim();
    const budgetMin = parseBudget(formData.get("budgetMin")?.toString());
    const budgetMax = parseBudget(formData.get("budgetMax")?.toString());

    if (!projectLocation || !projectType || budgetMin === null || budgetMax === null || budgetMax < budgetMin) {
      redirect("/profile/setup?error=Please%20fill%20all%20owner%20fields%20correctly");
    }

    const { error } = await supabase.from("owner_profiles").upsert(
      {
        user_id: user.id,
        project_location: projectLocation,
        project_type: projectType,
        budget_min: budgetMin,
        budget_max: budgetMax
      },
      { onConflict: "user_id" }
    );

    if (error) {
      redirect(`/profile/setup?error=${encodeURIComponent(error.message)}`);
    }
  }

  redirect("/profile/setup?success=Profile%20saved%20successfully");
}
