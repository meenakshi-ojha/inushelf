/** Layer 1, primitive tokens: raw values with no meaning attached. */
export const primitive = {
  blue: {
    25: "#E9F1FF",
    50: "#F5F8FF",
    300: "#93C5FD",
    500: "#3B82F6",
    600: "#2563EB",
    800: "#1E40AF",
  },
  violet: { 500: "#7C3AED" },
  ink: { 700: "#1A2236", 800: "#111827", 900: "#070B14" },
  slate: { 50: "#F8FAFC", 100: "#F1F5F9", 500: "#64748B", 800: "#1E293B", 900: "#0F172A" },
  white: "#FFFFFF",
  radius: { md: 14 },
} as const;

/** Layer 2, semantic tokens: what a value is for. Dark mode swaps only this layer. */
export const semantic = {
  light: {
    primary: { main: primitive.blue[600], light: primitive.blue[500], dark: primitive.blue[800] },
    background: { default: primitive.blue[25], paper: primitive.blue[50] },
    text: { primary: primitive.slate[900], secondary: primitive.slate[500] },
  },
  dark: {
    primary: { main: primitive.blue[300], light: primitive.blue[50], dark: primitive.blue[500] },
    background: { default: primitive.ink[900], paper: primitive.ink[800] },
    text: { primary: primitive.slate[100], secondary: "#94A3B8" },
  },
};
