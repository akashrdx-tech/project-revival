import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { extractDriveFileId } from "./drive";
import {
  endAdminSession,
  isAdmin,
  requireAdmin,
  startAdminSession,
  verifyAdminCredentials,
} from "./admin-session.server";
import { deleteMediaRow, fetchMedia, insertMedia, updateMediaRow } from "./media.server";

export const listMedia = createServerFn({ method: "GET" }).handler(async () => fetchMedia());

export const getAdminStatus = createServerFn({ method: "GET" }).handler(async () => ({
  isAdmin: await isAdmin(),
}));

const loginSchema = z.object({
  username: z.string().min(1).max(100),
  password: z.string().min(1).max(200),
});

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator((d) => loginSchema.parse(d))
  .handler(async ({ data }) => {
    const ok = await verifyAdminCredentials(data.username, data.password);
    if (!ok) return { ok: false as const };
    await startAdminSession();
    return { ok: true as const };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  await endAdminSession();
  return { ok: true as const };
});

const saveSchema = z.object({
  id: z.uuid().optional(),
  title: z.string().trim().min(1).max(200),
  link: z.string().trim().min(1).max(500),
  type: z.enum(["video", "audio"]),
});

export const saveMedia = createServerFn({ method: "POST" })
  .inputValidator((d) => saveSchema.parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const fileId = extractDriveFileId(data.link);
    if (!fileId) return { ok: false as const, error: "That is not a valid Google Drive link." };
    const row = { title: data.title, drive_file_id: fileId, type: data.type };
    if (data.id) await updateMediaRow(data.id, row);
    else await insertMedia(row);
    return { ok: true as const };
  });

export const deleteMedia = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.uuid() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    await deleteMediaRow(data.id);
    return { ok: true as const };
  });
