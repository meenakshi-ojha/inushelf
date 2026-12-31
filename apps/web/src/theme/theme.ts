import { createTheme } from "@mui/material/styles";
import { primitive, semantic } from "./tokens";

/** Layer 3, component tokens: per-component choices built from the layers above. */
export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: { palette: semantic.light },
    dark: { palette: semantic.dark },
  },
  shape: { borderRadius: primitive.radius.md },
  typography: {
    fontFamily: '"Avenir Next", Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    h2: { fontWeight: 800, letterSpacing: "-0.02em" },
    h4: { fontWeight: 800, letterSpacing: "-0.01em" },
    h5: { fontWeight: 700 },
    subtitle1: { fontWeight: 700 },
    button: { fontWeight: 700 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { textTransform: "none", borderRadius: 999, paddingInline: 22 } },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
  },
});

/** Brand gradient, shared by the logo and the main call to action. */
export const brandGradient = `linear-gradient(120deg, ${primitive.blue[600]}, ${primitive.violet[500]})`;
