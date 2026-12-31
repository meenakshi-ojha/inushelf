import { Box, CardActionArea, Typography } from "@mui/material";
import { createLink } from "@tanstack/react-router";
import type { Series } from "../api/queries";

const CardLink = createLink(CardActionArea);

export const episodeLabel = (count: number) => `${count} ${count === 1 ? "episode" : "episodes"}`;

export function SeriesCard({ series }: { series: Series }) {
  return (
    <CardLink
      to="/series/$slug"
      params={{ slug: series.slug }}
      sx={{
        borderRadius: 1,
        "& .art img": { transition: "transform 250ms" },
        "& .play": { opacity: 0, transition: "opacity 200ms" },
        "&:hover .art img, &.Mui-focusVisible .art img": { transform: "scale(1.06)" },
        "&:hover .play, &.Mui-focusVisible .play": { opacity: 1 },
        "@media (prefers-reduced-motion: reduce)": { "& *": { transition: "none !important" } },
      }}
    >
      <Box
        className="art"
        sx={{ position: "relative", borderRadius: 1, overflow: "hidden", boxShadow: 3 }}
      >
        <Box
          component="img"
          src={series.thumbnail_url}
          alt=""
          loading="lazy"
          sx={{ display: "block", width: "100%", aspectRatio: "16 / 9", objectFit: "cover" }}
        />
        <Box
          className="play"
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            display: "grid",
            placeItems: "center",
            bgcolor: "rgba(7, 11, 20, 0.45)",
            color: "#fff",
            fontSize: 40,
          }}
        >
          ▶
        </Box>
      </Box>
      <Typography variant="subtitle1" component="h3" noWrap sx={{ mt: 1.25 }}>
        {series.title}
      </Typography>
      <Typography variant="body2" color="text.secondary" noWrap>
        {episodeLabel(series.episode_count)} · {series.genres.join(", ")}
      </Typography>
    </CardLink>
  );
}
