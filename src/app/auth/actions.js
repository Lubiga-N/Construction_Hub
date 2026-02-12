"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function sendOtpAction(formData) {
  const email = formData.get("email")?.toString().trim().toLowerCase();
  const role = formData.get("role")?.toString();
  const fullName = formData.get("fullName")?.toString().trim() || null;

  if (!email || !role) {
    redirect("/auth?error=Missing%20email%20or%20role");
  }

  if (!["owner", "builder"].includes(role)) {
    redirect("/auth?error=Invalid%20role");
  }

  const supabase = createClient();

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/callback`,
      data: {
        role,
        full_name: fullName
      }
    }
  });

  if (error) {
    redirect(`/auth?error=${encodeURIComponent(error.message)}`);
  }

  redirect("/auth?success=Check%20your%20email%20for%20the%20login%20link");
}

export async function signOutAction() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/auth?success=Signed%20out");
}
