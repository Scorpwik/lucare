import { getServerDemoState } from "@/lib/demo-store";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

function compactToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9áéíóúñ]/g, "");
}

function looksLikeHandle(value: string, emailLocal: string): boolean {
  const v = value.trim();
  if (!v) return true;
  if (v.includes("@")) return true;
  const compact = compactToken(v);
  const emailCompact = compactToken(emailLocal);
  if (emailCompact && compact === emailCompact) return true;
  const noSpace = !/\s/.test(v);
  if (noSpace && /\d/.test(v)) return true;
  if (noSpace && v.length >= 12 && v === v.toLowerCase()) return true;
  return false;
}

function nameFromMetadata(metadata: Record<string, unknown> | undefined, emailLocal: string): string | null {
  if (!metadata) return null;
  for (const key of ["full_name", "name", "given_name", "display_name"] as const) {
    const val = metadata[key];
    if (typeof val === "string" && val.trim() && !looksLikeHandle(val, emailLocal)) {
      return val.trim();
    }
  }
  return null;
}

export async function fetchUserDisplayName(): Promise<string> {
  if (isDemoMode()) {
    return getServerDemoState().displayName;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return "amigo";

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle();

  const emailLocal = user.email?.split("@")[0]?.trim().toLowerCase() ?? "";
  const fromProfile = profile?.display_name?.trim();
  if (fromProfile && !looksLikeHandle(fromProfile, emailLocal)) return fromProfile;

  const fromMeta = nameFromMetadata(
    user.user_metadata as Record<string, unknown> | undefined,
    emailLocal,
  );
  if (fromMeta) return fromMeta;

  return "amigo";
}