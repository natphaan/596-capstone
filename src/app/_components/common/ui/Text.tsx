import {
  Text as MantineText,
  type TextProps,
  type ElementProps,
} from "@mantine/core";
import type { PropsWithChildren } from "react";

type AppTextProps = PropsWithChildren<
  TextProps &
    ElementProps<"p", keyof TextProps> & {
      type?: "primary" | "secondary" | "onAction" | "onPage";
      typography?:
        | "display"
        | "heading"
        | "title"
        | "body"
        | "bodySmall"
        | "label"
        | "caption";
    }
>;

const typeList = {
  primary: "var(--color-text-primary)",
  secondary: "var(--color-text-secondary)",
  onAction: "var(--color-text-on-action)",
  onPage: "var(--color-text-on-page)",
};
const display = {
  ff: "var(--font-primary)",
  fz: "var(--size-xl)",
  lh: "var(--line-xl)",
  fw: "var(--weight-bold)",
};
const heading = {
  ff: "var(--font-primary)",
  fz: "var(--size-lg)",
  lh: "var(--line-lg)",
  fw: "var(--weight-medium)",
};
const title = {
  ff: "var(--font-secondary)",
  fz: "var(--size-md)",
  lh: "var(--line-md)",
  fw: "var(--weight-semibold)",
};
const body = {
  ff: "var(--font-secondary)",
  fz: "var(--size-md)",
  lh: "var(--line-md)",
  fw: "var(--weight-regular)",
};
const bodySmall = {
  ff: "var(--font-secondary)",
  fz: "var(--size-sm)",
  lh: "var(--line-sm)",
  fw: "var(--weight-regular)",
};
const label = {
  ff: "var(--font-secondary)",
  fz: "var(--size-sm)",
  lh: "var(--line-sm)",
  fw: "var(--weight-medium)",
};
const caption = {
  ff: "var(--font-secondary)",
  fz: "var(--size-xs)",
  lh: "var(--line-xs)",
  fw: "var(--weight-medium)",
};
const typographyList = {
  display,
  heading,
  title,
  body,
  bodySmall,
  label,
  caption,
};

export function Text({
  type = "primary",
  typography = "body",
  color,
  size,
  inline,
  inherit,
  ff,
  fz,
  lh,
  fw,
  ...props
}: AppTextProps) {
  if (typeof color === "undefined") color = typeList[type];
  if (typeof ff === "undefined") ff = typographyList[typography].ff;
  if (
    typeof fz === "undefined" &&
    typeof inherit === "undefined" &&
    typeof size === "undefined"
  )
    fz = typographyList[typography].fz;
  if (
    typeof lh === "undefined" &&
    typeof inherit === "undefined" &&
    typeof size === "undefined" &&
    typeof inline === "undefined"
  )
    lh = typographyList[typography].lh;
  if (typeof fw === "undefined" && typeof inherit === "undefined")
    fw = typographyList[typography].fw;

  return (
    <MantineText
      c={color}
      ff={ff}
      fz={fz}
      lh={lh}
      fw={fw}
      inline={inline}
      inherit={inherit}
      size={size}
      {...props}
    />
  );
}
