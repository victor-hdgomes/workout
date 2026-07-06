import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const rawNext = searchParams.get("next") ?? "";
  // Só aceita caminho relativo para evitar open redirect
  const fallback = type === "recovery" ? "/reset-password" : "/dashboard";
  const next = rawNext.startsWith("/") ? rawNext : fallback;

  const supabase = await createClient();

  if (tokenHash && type) {
    // Fluxo via template de email com {{ .TokenHash }} — funciona em
    // qualquer navegador, não depende do cookie PKCE
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }

  return NextResponse.redirect(`${origin}/login?error=callback`);
}
