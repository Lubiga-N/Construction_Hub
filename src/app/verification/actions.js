"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function submitVerificationDocAction(formData) {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth?error=Please%20login%20first");
  }

  const { data: appUser } = await supabase.from("users").select("role").eq("id", user.id).maybeSingle();

  if (!appUser || appUser.role !== "builder") {
    redirect("/dashboard?error=Only%20builders%20can%20submit%20verification");
  }

  const document = formData.get("verificationDocument");

  if (!document || typeof document === "string" || !document.size) {
    redirect("/verification?error=Please%20upload%20a%20verification%20document");
  }

  const extension = document.name?.split(".").pop() || "bin";
  const filePath = `${user.id}/${Date.now()}.${extension}`;

  const { error: uploadError } = await supabase.storage
    .from("builder-verification-docs")
    .upload(filePath, document, { upsert: true, contentType: document.type || "application/octet-stream" });

  if (uploadError) {
    redirect(`/verification?error=${encodeURIComponent(uploadError.message)}`);
  }

  const { data: publicUrlData } = supabase.storage.from("builder-verification-docs").getPublicUrl(filePath);

  const { error: updateError } = await supabase
    .from("builder_profiles")
    .update({
      verification_doc_url: publicUrlData.publicUrl,
      is_verified: false,
      verified_at: null
    })
    .eq("user_id", user.id);

  if (updateError) {
    redirect(`/verification?error=${encodeURIComponent(updateError.message)}`);
  }

  redirect("/verification?success=Verification%20document%20submitted");
}

export async function verifyBuilderAction(formData) {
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

  const builderUserId = formData.get("builderUserId")?.toString();
  if (!builderUserId) {
    redirect("/admin/verifications?error=Missing%20builder%20id");
  }

  const { error } = await supabase
    .from("builder_profiles")
    .update({ is_verified: true, verified_at: new Date().toISOString() })
    .eq("user_id", builderUserId);

  if (error) {
    redirect(`/admin/verifications?error=${encodeURIComponent(error.message)}`);
  }

  redirect("/admin/verifications?success=Builder%20verified%20successfully");
}
