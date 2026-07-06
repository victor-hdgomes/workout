import { getRequestConfig } from "next-intl/server";

import { createClient } from "@/lib/supabase/server";

const SUPPORTED = ["pt-BR", "en"] as const;
type Locale = (typeof SUPPORTED)[number];

function isSupported(value: string | null | undefined): value is Locale {
  return !!value && (SUPPORTED as readonly string[]).includes(value);
}

export default getRequestConfig(async () => {
  let locale: Locale = "pt-BR";
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from("profiles")
        .select("locale")
        .eq("id", user.id)
        .maybeSingle();
      if (isSupported(data?.locale)) locale = data.locale;
    }
  } catch {
    // sem auth ainda — usa default
  }

  const messages = (await import(`../messages/${locale}.json`)).default;
  return { locale, messages };
});
