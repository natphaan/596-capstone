import { Text as MantineText, type TextProps } from "@mantine/core";
import type { PropsWithChildren } from "react";

type AppTextProps = PropsWithChildren<
  TextProps & {
    type?: "primary" | "secondary" | "on-action" | "on-page";
    typography?:
      | "display"
      | "heading"
      | "title"
      | "body"
      | "body-small"
      | "label"
      | "caption";
  }
>;

export function Text({
  type = "primary",
  typography = "body",
  ...props
}: AppTextProps) {
  let color;
  switch (type) {
    case "primary":
      color = "var(--color-text-primary)";
      break;
    case "secondary":
      color = "var(--color-text-secondary)";
      break;
    case "on-action":
      color = "var(--color-text-on-action)";
      break;
    case "on-page":
      color = "var(--color-text-on-page)";
      break;
  }

  let ff;
  let fz;
  let lh;
  let fw;
  switch (typography) {
    case "display":
      ff = "var(--font-primary)";
      fz = "var(--size-xl)";
      lh = "var(--line-xl)";
      fw = "var(--weight-bold)";
      break;
    case "heading":
      ff = "var(--font-primary)";
      fz = "var(--size-lg)";
      lh = "var(--line-lg)";
      fw = "var(--weight-medium)";
      break;
    case "title":
      ff = "var(--font-secondary)";
      fz = "var(--size-md)";
      lh = "var(--line-md)";
      fw = "var(--weight-semibold)";
      break;
    case "body":
      ff = "var(--font-secondary)";
      fz = "var(--size-md)";
      lh = "var(--line-md)";
      fw = "var(--weight-regular)";
      break;
    case "body-small":
      ff = "var(--font-secondary)";
      fz = "var(--size-sm)";
      lh = "var(--line-sm)";
      fw = "var(--weight-regular)";
      break;
    case "label":
      ff = "var(--font-secondary)";
      fz = "var(--size-sm)";
      lh = "var(--line-sm)";
      fw = "var(--weight-medium)";
      break;
    case "caption":
      ff = "var(--font-secondary)";
      fz = "var(--size-xs)";
      lh = "var(--line-xs)";
      fw = "var(--weight-medium)";
      break;
  }

  return <MantineText c={color} ff={ff} fz={fz} lh={lh} fw={fw} {...props} />;
}
