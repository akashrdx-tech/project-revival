import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { MediaItem, MediaType } from "./media.types";

const COLUMNS = "id, title, drive_file_id, type, created_at";

type Row = Pick<
  Database["public"]["Tables"]["media"]["Row"],
  "id" | "title" | "drive_file_id" | "type" | "created_at"
>;

function toItem(row: Row): MediaItem {
  return { ...row, type: row.type === "audio" ? "audio" : "video" };
}

// Public reads go through the publishable key and the "anyone can read" policy.
function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export async function fetchMedia(): Promise<MediaItem[]> {
  const { data, error } = await publicClient()
    .from("media")
    .select(COLUMNS)
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) {
    console.error("fetchMedia failed", error);
    throw new Error("Could not load media");
  }
  return data.map(toItem);
}

// Writes use the service role; callers must have verified the admin session first.
export async function insertMedia(input: { title: string; drive_file_id: string; type: MediaType }) {
  const { error } = await supabaseAdmin.from("media").insert(input);
  if (error) {
    console.error("insertMedia failed", error);
    throw new Error("Could not save media");
  }
}

export async function updateMediaRow(
  id: string,
  input: { title: string; drive_file_id: string; type: MediaType },
) {
  const { error } = await supabaseAdmin.from("media").update(input).eq("id", id);
  if (error) {
    console.error("updateMedia failed", error);
    throw new Error("Could not update media");
  }
}

export async function deleteMediaRow(id: string) {
  const { error } = await supabaseAdmin.from("media").delete().eq("id", id);
  if (error) {
    console.error("deleteMedia failed", error);
    throw new Error("Could not delete media");
  }
}
