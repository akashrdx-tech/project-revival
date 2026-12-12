export type MediaType = "video" | "audio";

export type MediaItem = {
  id: string;
  title: string;
  drive_file_id: string;
  type: MediaType;
  created_at: string;
};
