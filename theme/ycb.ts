import { defineTheme } from "@astryxdesign/core/theme";
import { neutralTheme } from "@astryxdesign/theme-neutral";

/** Repeated in the touch rule below, because the parent theme resets fonts and text sizes on phones. */
const brand = {
  "--font-family-body": "var(--font-body, system-ui), sans-serif",
  "--font-family-heading": "var(--font-disp, Georgia), serif",
  "--color-accent": "#b9341a", "--color-accent-muted": "#b9341a14", "--color-on-accent": "#ffffff", "--color-text-accent": "#a52c14", "--color-icon-accent": "#b9341a",
  "--color-text-primary": "#101a2c", "--color-text-secondary": "#515b6b", "--color-icon-primary": "#101a2c", "--color-icon-secondary": "#515b6b",
  "--color-background-body": "#ffffff", "--color-background-surface": "#ffffff", "--color-background-card": "#ffffff", "--color-background-popover": "#ffffff", "--color-background-muted": "#f5f2ec",
  "--color-border": "#e4dfd5", "--color-border-emphasized": "#c9c1b2", "--color-border-control": "#8a8478", "--color-track": "#d2cbbd", "--color-neutral": "#101a2c0f",
  "--radius-element": "6px", "--radius-container": "10px",
  "--size-element-sm": "40px", "--size-element-md": "46px", "--size-element-lg": "52px",
  "--text-display-1-size": "clamp(2.9rem, 5.7vw, 5.1rem)", "--text-display-1-weight": "400", "--text-display-1-leading": "1.02",
  "--text-display-2-size": "clamp(2.15rem, 3.8vw, 3.3rem)", "--text-display-2-weight": "400", "--text-display-2-leading": "1.08",
  "--text-display-3-size": "1.25rem", "--text-display-3-weight": "650", "--text-display-3-leading": "1.2",
} as const;

/** Brand theme. After any change run: npm run theme */
export const ycbTheme = defineTheme({
  name: "ycb",
  extends: neutralTheme,
  typography: { scale: { base: 16, ratio: 1.2 } },
  tokens: brand,
  onDark: { tokens: { "--color-accent": "#c43b1f", "--color-on-accent": "#ffffff" } },
  adaptations: { rules: [{ when: { width: { below: "lg" }, pointer: "coarse" }, value: { tokens: brand } }] },
  components: {
    heading: { base: { letterSpacing: "-0.012em" } },
    button: {
      "size:lg": { paddingInline: "26px" }, "size:md": { paddingInline: "18px" },
      "variant:secondary": { backgroundColor: "transparent", border: "1.5px solid color-mix(in srgb, currentColor 55%, transparent)" },
    },
    "toggle-button": {
      base: { border: "1.5px solid var(--color-border-control)", backgroundColor: "var(--color-background-surface)", paddingInline: "16px" },
      "isPressed:true": { backgroundColor: "var(--color-text-primary)", borderColor: "var(--color-text-primary)", color: "#ffffff" },
    },
    "collapsible-trigger": { "density:spacious": { paddingBlock: "19px" } },
    "collapsible-content": { "density:spacious": { paddingBlockEnd: "22px" } },
  },
});
