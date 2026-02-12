import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(`${origin}/auth?error=Missing%20auth%20code`);
  }

  const supabase = createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(`${origin}/auth?error=${encodeURIComponent(error.message)}`);
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(`${origin}/auth?error=User%20not%20found`);
  }

  const roleFromMetadata = user.user_metadata?.role;
  const role = roleFromMetadata === "builder" ? "builder" : "owner";

  const { error: upsertError } = await supabase.from("users").upsert(
    {
      id: user.id,
      role,
      full_name: user.user_metadata?.full_name || user.email
    },
    { onConflict: "id" }
  );

  if (upsertError) {
    return NextResponse.redirect(`${origin}/auth?error=${encodeURIComponent(upsertError.message)}`);
  }

  return NextResponse.redirect(`${origin}/dashboard`);
}
