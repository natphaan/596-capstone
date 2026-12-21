import {
  createTheme,
  colorsTuple,
  type DefaultMantineColor,
  type MantineColorsTuple,
} from "@mantine/core";

/**
 * Single place for design tokens (fonts, colors, radii). The Figma
 * "Design UI Kit" (docs/sources/design/Design UI Kit.png) is the source of
 * truth; edit this file when the kit changes and every component that uses
 * these tokens follows.
 *
 * Semantic colors: use `color="danger"` / `color="success"` on Mantine
 * components (and `var(--mantine-color-danger-6)` in CSS) instead of naming a
 * palette such as "red", so the meaning survives a palette change.
 *
 * Keep this object plain data: it is built in the server layout and passed to
 * the client MantineProvider, so no functions and no `Component.extend()`.
 */

type SemanticColor =
  | "danger"
  | "success"
  | "secondary"
  | "surface"
  | "navy"
  | "action"
  | "accent"
  | "line";

declare module "@mantine/core" {
  export interface MantineThemeColorsOverride {
    colors: Record<SemanticColor | DefaultMantineColor, MantineColorsTuple>;
  }
}

/** Kit status chip: shade 0 = status background, shades 6+ = status fg. */
const status = (bg: string, fg: string): MantineColorsTuple => [
  bg,
  bg,
  bg,
  bg,
  bg,
  bg,
  fg,
  fg,
  fg,
  fg,
];

/**
 * `--font-inter` / `--font-roboto` are set on <html> by next/font in
 * `app/layout.tsx`. Kit: body = Inter, headings = Roboto.
 */
export const sansFontFamily =
  "var(--font-inter), ui-sans-serif, system-ui, sans-serif";
export const headingFontFamily =
  "var(--font-roboto), var(--font-inter), ui-sans-serif, system-ui, sans-serif";

/** System stack on purpose: no extra network font fetch for key codes. */
export const monoFontFamily =
  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

export const theme = createTheme({
  // bg/action: primary buttons are dark with white text (kit Button).
  primaryColor: "action",
  fontFamily: sansFontFamily,
  fontFamilyMonospace: monoFontFamily,
  headings: {
    fontFamily: headingFontFamily,
    // Heading style: Roboto Medium 28/36.
    sizes: {
      h1: { fontSize: "28px", lineHeight: "36px", fontWeight: "500" },
    },
  },
  // Kit spacing: xs 4, sm 8, md 12, lg 16, xl 24.
  spacing: {
    xs: "4px",
    sm: "8px",
    md: "12px",
    lg: "16px",
    xl: "24px",
  },
  // Kit radius: sm 4, md 8, lg 12.
  radius: {
    xs: "2px",
    sm: "4px",
    md: "8px",
    lg: "12px",
    xl: "16px",
    full: "10000px", // kit pill/chip radius
  },
  defaultRadius: "sm",
  // Kit typography: Body 16/24, Body Small & Label 14/20, Caption 12/16.
  fontSizes: {
    xs: "12px",
    sm: "14px",
    md: "16px",
    lg: "20px",
    xl: "24px",
  },
  // Kit line heights: Caption 12/16, Body Small 14/20, Body 16/24.
  lineHeights: { xs: "1.33", sm: "1.43", md: "1.5" },
  black: "#1e1e1e", // text/primary (Mantine's default text color)
  colors: {
    secondary: colorsTuple("#49454f"), // text/secondary
    surface: colorsTuple("#dde6ed"), // bg/surface, text/on-page
    navy: colorsTuple("#27374d"), // bg/page
    action: colorsTuple("#2c2c2c"), // bg/action, border/strong
    accent: colorsTuple("#81acc6"), // accent/default, border/accent
    line: colorsTuple("#d9d9d9"), // border/default
    danger: status("#f9dedc", "#b3261e"), // status/lost
    success: status("#e3f2e5", "#2e7d32"), // status/assigned
  },
});
