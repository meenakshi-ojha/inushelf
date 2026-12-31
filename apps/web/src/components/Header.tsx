import {
  AppBar,
  Box,
  Button,
  IconButton,
  InputBase,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import { useColorScheme } from "@mui/material/styles";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { seriesListQuery } from "../api/queries";
import { brandGradient } from "../theme/theme";

export function Header() {
  const { mode, systemMode, setMode } = useColorScheme();
  const current = mode === "system" ? systemMode : mode;
  const next = current === "dark" ? "light" : "dark";
  const navigate = useNavigate();
  const search = useRouterState({ select: (state) => state.location.search }) as { q?: string };
  const { data } = useQuery(seriesListQuery);
  const genres = [...new Set(data?.results.flatMap((item) => item.genres))].sort();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  return (
    <AppBar
      position="sticky"
      color="default"
      elevation={0}
      sx={(theme) => ({
        backgroundImage: "none",
        backgroundColor: theme.vars!.palette.background.paper,
        borderBottom: `1px solid ${theme.vars!.palette.divider}`,
      })}
    >
      <Toolbar sx={{ gap: 1.5, flexWrap: { xs: "wrap", sm: "nowrap" }, py: { xs: 1, sm: 0 } }}>
        <Typography
          component={Link}
          to="/"
          variant="h5"
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            textDecoration: "none",
            fontWeight: 800,
          }}
        >
          <Box component="img" src="/favicon.svg" alt="" sx={{ width: 36, height: 36 }} />
          <Box
            component="span"
            sx={{ background: brandGradient, backgroundClip: "text", color: "transparent" }}
          >
            InuShelf
          </Box>
        </Typography>
        <Button
          color="inherit"
          aria-haspopup="menu"
          onClick={(event) => setAnchor(event.currentTarget)}
        >
          Categories ▾
        </Button>
        <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
          {[undefined, ...genres].map((genre) => (
            <MenuItem
              key={genre ?? "all"}
              onClick={() => {
                setAnchor(null);
                void navigate({ to: "/", search: genre ? { genre } : {} });
              }}
            >
              {genre ?? "All series"}
            </MenuItem>
          ))}
        </Menu>
        <Box sx={{ flexGrow: 1 }} />
        <InputBase
          type="search"
          placeholder="Search anime"
          inputProps={{ "aria-label": "Search anime" }}
          value={search.q ?? ""}
          onChange={(event) =>
            void navigate({
              to: "/",
              search: event.target.value ? { q: event.target.value } : {},
              replace: true,
            })
          }
          sx={{
            order: { xs: 1, sm: 0 },
            width: { xs: "100%", sm: 280, md: 360 },
            px: 2,
            py: 0.25,
            borderRadius: 999,
            bgcolor: "action.hover",
          }}
        />
        {current && (
          <Tooltip title={`Switch to ${next} mode`}>
            <IconButton aria-label={`Switch to ${next} mode`} onClick={() => setMode(next)}>
              {current === "dark" ? "☀️" : "🌙"}
            </IconButton>
          </Tooltip>
        )}
      </Toolbar>
    </AppBar>
  );
}
