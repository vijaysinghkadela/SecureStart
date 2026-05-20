import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const supabase = (await import("@/lib/supabase/server")).createServerSupabaseClient();
  const svc = (await import("@/lib/supabase/server")).createAdminClient();
  const body = await req.json();

  if (!body.email || !body.password) {
    return NextResponse.json({ error: "Email and password required" }, { status: 400 });
  }

  const { data, error } = await svc.auth.admin.createUser({
    email: body.email,
    password: body.password,
    email_confirm: true,
    user_metadata: { full_name: body.full_name || "" },
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (body.organization_id) {
    const cli = await supabase;
    await cli.from("profiles").insert({
      id: data.user.id,
      email: body.email,
      full_name: body.full_name,
      default_role: body.role || "analyst",
    });
    await cli.from("memberships").insert({
      organization_id: body.organization_id,
      profile_id: data.user.id,
      role: body.role || "analyst",
    });
  }

  return NextResponse.json({ user: data.user }, { status: 201 });
}
