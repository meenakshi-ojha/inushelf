import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import { Box, Container, CssBaseline, Typography } from "@mui/material";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import { ThemeProvider } from "@mui/material/styles";
import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { type ReactNode, useEffect, useState } from "react";
import { Header } from "../components/Header";
import { OfflineToast } from "../components/OfflineToast";
import { theme } from "../theme/theme";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "InuShelf" },
    ],
    links: [{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
  }),
  shellComponent: Document,
  component: App,
  notFoundComponent: () => <Typography>Page not found.</Typography>,
  errorComponent: () => (
    <Typography sx={{ p: 3 }}>Something went wrong. Is the API running?</Typography>
  ),
});

function Document({ children }: { children: ReactNode }) {
  const [cache] = useState(() => createCache({ key: "css" }));
  return (
    // lang lets the browser offer to translate the page; no translation files needed.
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <InitColorSchemeScript attribute="class" />
        <CacheProvider value={cache}>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            {children}
          </ThemeProvider>
        </CacheProvider>
        <Scripts />
      </body>
    </html>
  );
}

function App() {
  useEffect(() => {
    void import("web-vitals").then(({ onCLS, onINP, onLCP }) => {
      // Logged for now; production would send these to a monitoring service.
      const report = (metric: { name: string; value: number }) =>
        console.info(`[web-vitals] ${metric.name}: ${Math.round(metric.value * 1000) / 1000}`);
      onCLS(report);
      onINP(report);
      onLCP(report);
    });
  }, []);
  return (
    <>
      <Header />
      <Box component="main">
        <Outlet />
      </Box>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="body2" color="text.secondary">
          A portfolio mock-up, not affiliated with Muse Asia. Videos play from Muse Asia's official
          YouTube channel.
        </Typography>
      </Container>
      <OfflineToast />
    </>
  );
}
