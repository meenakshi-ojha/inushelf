import { Box, Container, Typography } from "@mui/material";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { type Series, seriesListQuery, useWatchlist } from "../api/queries";
import { Hero } from "../components/Hero";
import { SeriesCard } from "../components/SeriesCard";

type HomeSearch = { q?: string; genre?: string };

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): HomeSearch => ({
    q: typeof search.q === "string" ? search.q : undefined,
    genre: typeof search.genre === "string" ? search.genre : undefined,
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(seriesListQuery),
  component: Home,
});

const BANNERS = [
  "spy-x-family",
  "one-punch-man",
  "black-torch",
  "that-time-i-got-reincarnated-as-a-slime",
];
const ROWS = ["Action", "Mystery", "Fantasy", "Romance", "Comedy"];

function Home() {
  const { data } = useSuspenseQuery(seriesListQuery);
  const watchlist = useWatchlist();
  const { q, genre } = Route.useSearch();
  const all = data.results;

  if (q || genre) {
    const term = q?.trim().toLowerCase() ?? "";
    const found = all.filter(
      (item) => (!genre || item.genres.includes(genre)) && item.title.toLowerCase().includes(term),
    );
    return (
      <Container maxWidth="lg" sx={{ pt: 4, minHeight: "60vh" }}>
        <Shelf grid title={q ? `Results for “${q}”` : genre!} items={found} />
        {!found.length && <Typography color="text.secondary">No series match.</Typography>}
      </Container>
    );
  }

  const popular = [...all].sort((a, b) => b.episode_count - a.episode_count).slice(0, 20);
  const banners = BANNERS.flatMap((slug) => all.filter((item) => item.slug === slug));
  return (
    <>
      {!!all.length && <Hero items={banners.length ? banners : all.slice(0, 4)} />}
      <Container maxWidth="lg" sx={{ pt: 4 }}>
        {!!watchlist.data?.length && <Shelf title="My list" items={watchlist.data} />}
        <Shelf title="Popular now" items={popular} />
        {ROWS.map((name) => (
          <Shelf
            key={name}
            title={name}
            items={all.filter((item) => item.genres.includes(name)).slice(0, 20)}
          />
        ))}
        <Shelf grid title={`All series (${all.length})`} items={all} />
      </Container>
    </>
  );
}

/** A horizontal row that scrolls, or a wrapping grid for search results. */
function Shelf({ title, items, grid }: { title: string; items: Series[]; grid?: boolean }) {
  if (!items.length && !grid) return null;
  return (
    <Box component="section" sx={{ mb: 4 }}>
      <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
        {title}
      </Typography>
      <Box
        sx={
          grid
            ? {
                display: "grid",
                gap: 2.5,
                gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
              }
            : {
                display: "grid",
                gap: 2,
                gridAutoFlow: "column",
                gridAutoColumns: { xs: "70%", sm: "40%", md: "24%" },
                overflowX: "auto",
                scrollSnapType: "x mandatory",
                pb: 1,
                "& > *": { scrollSnapAlign: "start" },
              }
        }
      >
        {items.map((series) => (
          <SeriesCard key={series.slug} series={series} />
        ))}
      </Box>
    </Box>
  );
}
