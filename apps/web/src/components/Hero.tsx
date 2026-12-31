import { Box, Button, IconButton, Stack, Typography } from "@mui/material";
import { createLink } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { type Series, useToggleWatchlist, useWatchlist } from "../api/queries";
import { brandGradient } from "../theme/theme";
import { episodeLabel } from "./SeriesCard";

const ButtonLink = createLink(Button);

export function Hero({ items }: { items: Series[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setIndex((value) => (value + 1) % items.length), 6000);
    return () => clearTimeout(timer);
  }, [index, paused, items.length]);
  const go = (step: number) => setIndex((index + step + items.length) % items.length);
  const series = items[index % items.length]!;
  const watchlist = useWatchlist();
  const toggle = useToggleWatchlist();
  const saved = watchlist.data?.some((item) => item.slug === series.slug) ?? false;
  // The large artwork sits on top; the standard one shows if it is missing.
  const large = series.thumbnail_url.replace("hqdefault", "maxresdefault");
  return (
    <Box
      component="section"
      aria-label="Featured series"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      sx={{
        position: "relative",
        minHeight: { xs: 440, md: 520 },
        display: "flex",
        alignItems: "flex-end",
        color: "#fff",
        backgroundImage: {
          xs: `linear-gradient(to top, rgba(7,11,20,.96) 30%, rgba(7,11,20,.1)), url(${large}), url(${series.thumbnail_url})`,
          md: `linear-gradient(to right, rgba(7,11,20,.95) 25%, rgba(7,11,20,.2) 70%), url(${large}), url(${series.thumbnail_url})`,
        },
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <Box sx={{ p: { xs: 3, md: 8 }, pb: { xs: 8, md: 9 }, maxWidth: 640 }}>
        <Typography variant="overline" sx={{ letterSpacing: "0.2em", opacity: 0.8 }}>
          Featured
        </Typography>
        <Typography
          variant="h2"
          component="h1"
          sx={{ fontSize: { xs: "2.25rem", md: "3.5rem" }, lineHeight: 1.05, mb: 1.5 }}
        >
          {series.title}
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>
          {episodeLabel(series.episode_count)} · {series.genres.join(" · ")}
        </Typography>
        <Typography sx={{ mb: 3 }}>{series.synopsis}</Typography>
        <Stack direction="row" useFlexGap sx={{ gap: 1.5, flexWrap: "wrap" }}>
          <ButtonLink
            to="/series/$slug"
            params={{ slug: series.slug }}
            variant="contained"
            size="large"
            sx={{ background: brandGradient, color: "#fff" }}
          >
            ▶ Watch now
          </ButtonLink>
          <Button
            size="large"
            variant="outlined"
            sx={{ color: "#fff", borderColor: "rgba(255,255,255,.5)" }}
            disabled={watchlist.isPending || toggle.isPending}
            onClick={() => toggle.mutate({ slug: series.slug, saved })}
          >
            {saved ? "✓ In my list" : "+ My list"}
          </Button>
        </Stack>
      </Box>
      <Stack
        direction="row"
        sx={{ position: "absolute", bottom: 16, right: 24, alignItems: "center", gap: 0.5 }}
      >
        <IconButton color="inherit" aria-label="Previous banner" onClick={() => go(-1)}>
          ‹
        </IconButton>
        {items.map((item, position) => (
          <Box
            component="button"
            key={item.slug}
            aria-label={`Show ${item.title}`}
            aria-current={position === index}
            onClick={() => setIndex(position)}
            sx={{
              width: position === index ? 28 : 10,
              height: 6,
              p: 0,
              border: 0,
              borderRadius: 3,
              cursor: "pointer",
              bgcolor: position === index ? "primary.main" : "rgba(255,255,255,.45)",
              transition: "width 200ms",
            }}
          />
        ))}
        <IconButton color="inherit" aria-label="Next banner" onClick={() => go(1)}>
          ›
        </IconButton>
      </Stack>
    </Box>
  );
}
