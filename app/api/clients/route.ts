import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(_req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("client_profiles")
    .select("*")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient();
  const body = await req.json();

  const { data, error } = await supabase
    .from("client_profiles")
    .insert({
      organization_id: body.organization_id,
      business_name: body.business_name,
      contact_person: body.contact_person,
      contact_email: body.contact_email,
      contact_phone: body.contact_phone,
      industry: body.industry,
      business_size: body.business_size,
      location_city: body.location_city,
      handles_personal_data: body.handles_personal_data || false,
      uses_cloud_tools: body.uses_cloud_tools || false,
      has_website: body.has_website || false,
      uses_email_hosting: body.uses_email_hosting || false,
      processes_payments: body.processes_payments || false,
      stores_sensitive_data: body.stores_sensitive_data || false,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
