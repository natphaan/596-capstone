import {
  createTheme,
  DEFAULT_THEME,
  type DefaultMantineColor,
  type MantineColorsTuple,
} from "@mantine/core";

/**
 * Single place for design tokens (fonts, colors, radii). The Figma design kit
 * is the source of truth for the real values; edit this file when it is
 * adopted and every component that uses these tokens follows.
 *
 * Semantic colors: use `color="danger"` / `color="success"` on Mantine
 * components (and `var(--mantine-color-danger-6)` in CSS) instead of naming a
 * palette such as "red", so the meaning survives a palette change.
 *
 * Keep this object plain data: it is built in the server layout and passed to
 * the client MantineProvider, so no functions and no `Component.extend()`.
 */

type SemanticColor = "danger" | "success";

declare module "@mantine/core" {
  export interface MantineThemeColorsOverride {
    colors: Record<SemanticColor | DefaultMantineColor, MantineColorsTuple>;
  }
}

/** `--font-geist-sans` is set on <html> by next/font in `app/layout.tsx`. */
export const sansFontFamily =
  "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif";

/** System stack on purpose: no extra network font fetch for key codes. */
export const monoFontFamily =
  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

export const theme = createTheme({
  primaryColor: "blue",
  fontFamily: sansFontFamily,
  fontFamilyMonospace: monoFontFamily,
  headings: { fontFamily: sansFontFamily },
  defaultRadius: "md",
  colors: {
    // Placeholder palettes: Mantine's red/green until the kit's values land.
    danger: DEFAULT_THEME.colors.red,
    success: DEFAULT_THEME.colors.green,
  },
});
