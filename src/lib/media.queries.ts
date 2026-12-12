import { queryOptions } from "@tanstack/react-query";
import { listMedia } from "./media.functions";

export const mediaListOptions = queryOptions({
  queryKey: ["media"],
  queryFn: () => listMedia(),
});

// Fixed locale and time zone so server and browser render the same text.
export function formatAdded(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
