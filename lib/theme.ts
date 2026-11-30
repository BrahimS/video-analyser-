export const theme = {
  colors: {
    bg: "#0f1115",
    surface: "#181c24",
    border: "#2a3040",
    text: "#e8eaf0",
    muted: "#9aa3b5",
    accent: "#5b8cff",
    danger: "#ff6b6b",
    success: "#4ade80",
  },
  radius: "10px",
} as const;

export type Theme = typeof theme;
