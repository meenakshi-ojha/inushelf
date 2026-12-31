import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import createClient from "openapi-fetch";
import type { components, paths } from "./schema";
import { viewerId } from "./viewer";

export type Series = components["schemas"]["Series"];
export type Episode = components["schemas"]["Episode"];

// Paths, params and responses are all typed from the Django schema.
const api = createClient<paths>({
  baseUrl: import.meta.env.VITE_API_URL ?? "http://localhost:8000",
});
const viewer = () => ({ "X-Viewer-Id": viewerId() });

function unwrap<T>({ data, response }: { data?: T; response: Response }): T {
  if (!response.ok || data === undefined) throw new Error(`Request failed: ${response.status}`);
  return data;
}

export const seriesListQuery = queryOptions({
  queryKey: ["series"],
  queryFn: async () => unwrap(await api.GET("/api/series/")),
});

export const seriesQuery = (slug: string) =>
  queryOptions({
    queryKey: ["series", slug],
    queryFn: async () =>
      unwrap(await api.GET("/api/series/{slug}/", { params: { path: { slug } } })),
  });

export function useWatchlist() {
  return useQuery({
    queryKey: ["watchlist"],
    queryFn: async () => unwrap(await api.GET("/api/watchlist/", { params: { header: viewer() } })),
  });
}

export function useToggleWatchlist() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ slug, saved }: { slug: string; saved: boolean }) => {
      const options = { params: { path: { slug }, header: viewer() } };
      const { response } = saved
        ? await api.DELETE("/api/watchlist/{slug}/", options)
        : await api.PUT("/api/watchlist/{slug}/", options);
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    },
    onSettled: () => client.invalidateQueries({ queryKey: ["watchlist"] }),
  });
}

export function useProgress(episodeId: number) {
  return useQuery({
    queryKey: ["progress", episodeId],
    queryFn: async () =>
      unwrap(
        await api.GET("/api/progress/{episode_id}/", {
          params: { path: { episode_id: episodeId }, header: viewer() },
        }),
      ),
    // Always ask again, so switching back to an episode resumes where it stopped.
    gcTime: 0,
  });
}

export async function saveProgress(episodeId: number, positionSec: number) {
  await api.PUT("/api/progress/{episode_id}/", {
    params: { path: { episode_id: episodeId }, header: viewer() },
    body: { position_sec: positionSec } as components["schemas"]["Progress"],
  });
}
