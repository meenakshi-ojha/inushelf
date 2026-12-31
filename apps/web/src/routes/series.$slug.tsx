import {
  Box,
  Button,
  Chip,
  Container,
  List,
  ListItemButton,
  ListItemText,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  type Episode,
  seriesQuery,
  useProgress,
  useToggleWatchlist,
  useWatchlist,
} from "../api/queries";
import { Player } from "../components/Player";
import { usePlayerSettings } from "../state/player";

export const Route = createFileRoute("/series/$slug")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(seriesQuery(params.slug)),
  component: SeriesPage,
});

function SeriesPage() {
  const { slug } = Route.useParams();
  const { data: series } = useSuspenseQuery(seriesQuery(slug));
  const watchlist = useWatchlist();
  const toggle = useToggleWatchlist();
  const { theater, toggleTheater } = usePlayerSettings();
  const [selected, setSelected] = useState<number>();
  const episode = series.episodes.find((item) => item.id === selected) ?? series.episodes[0];
  const seasons = [...new Set(series.episodes.map((item) => item.season))];
  const [picked, setPicked] = useState<number>();
  const season = picked ?? episode?.season ?? 1;
  const saved = watchlist.data?.some((item) => item.slug === slug) ?? false;

  return (
    <Container
      maxWidth={theater ? false : "lg"}
      sx={{
        pt: 3,
        display: "grid",
        gap: 3,
        gridTemplateColumns: { xs: "minmax(0, 1fr)", md: theater ? "1fr" : "minmax(0, 1fr) 340px" },
        alignItems: "start",
      }}
    >
      <Box>
        {episode && (
          <Box sx={{ borderRadius: 1, overflow: "hidden", boxShadow: 6, bgcolor: "#000" }}>
            {/* In theater mode the height of the window limits the width, so it never spills. */}
            <Box sx={{ maxWidth: theater ? "calc((100dvh - 96px) * 16 / 9)" : "none", mx: "auto" }}>
              <Watch key={episode.id} episode={episode} title={series.title} />
            </Box>
          </Box>
        )}
        <Typography variant="h4" component="h1" sx={{ mt: 3 }}>
          {series.title}
        </Typography>
        <Stack direction="row" useFlexGap sx={{ flexWrap: "wrap", gap: 1, my: 1.5 }}>
          {series.genres.map((name) => (
            <Chip key={name} label={name} size="small" variant="outlined" />
          ))}
        </Stack>
        <Typography color="text.secondary" sx={{ maxWidth: 640, mb: 2.5 }}>
          {series.synopsis}
        </Typography>
        <Stack direction="row" useFlexGap sx={{ flexWrap: "wrap", gap: 1.5 }}>
          <Button
            variant="contained"
            onClick={() => toggle.mutate({ slug, saved })}
            disabled={watchlist.isPending || toggle.isPending}
          >
            {saved ? "Remove from my list" : "Add to my list"}
          </Button>
          <Button variant="outlined" onClick={toggleTheater}>
            {theater ? "Exit theater mode" : "Theater mode"}
          </Button>
        </Stack>
      </Box>
      <Box
        component="aside"
        sx={{ bgcolor: "background.paper", borderRadius: 1, p: 1.5, boxShadow: 2 }}
      >
        <Typography variant="subtitle1" component="h2" sx={{ px: 1, pb: 1 }}>
          Episodes
        </Typography>
        {seasons.length > 1 && (
          <Stack direction="row" useFlexGap sx={{ flexWrap: "wrap", gap: 1, px: 1, pb: 1.5 }}>
            {seasons.map((value) => (
              <Chip
                key={value}
                label={`Season ${value}`}
                color={value === season ? "primary" : "default"}
                aria-pressed={value === season}
                onClick={() => setPicked(value)}
              />
            ))}
          </Stack>
        )}
        <List disablePadding sx={{ maxHeight: 520, overflowY: "auto" }}>
          {series.episodes
            .filter((item) => item.season === season)
            .map((item) => (
              <ListItemButton
                key={item.id}
                selected={item.id === episode?.id}
                onClick={() => setSelected(item.id)}
                sx={{ borderRadius: 1, gap: 1.5, px: 1 }}
              >
                <Box
                  component="img"
                  src={`https://i.ytimg.com/vi/${item.youtube_id}/mqdefault.jpg`}
                  alt=""
                  loading="lazy"
                  sx={{ width: 112, aspectRatio: "16 / 9", objectFit: "cover", borderRadius: 0.5 }}
                />
                <ListItemText primary={item.title} />
              </ListItemButton>
            ))}
        </List>
      </Box>
    </Container>
  );
}

function Watch({ episode, title }: { episode: Episode; title: string }) {
  const progress = useProgress(episode.id);
  // Wait for the saved position before creating the player.
  if (progress.isPending) {
    return <Skeleton variant="rectangular" sx={{ aspectRatio: "16 / 9", height: "auto" }} />;
  }
  return (
    <Player
      episodeId={episode.id}
      youtubeId={episode.youtube_id}
      startAt={progress.data?.position_sec ?? 0}
      title={`${title}, ${episode.title}`}
    />
  );
}
