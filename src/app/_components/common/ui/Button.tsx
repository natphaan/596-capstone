import { Button as MantineButton, type ButtonProps } from "@mantine/core";
import type { PropsWithChildren } from "react";

type AppButtonProps = PropsWithChildren<
  ButtonProps & {
    type?: "primary" | "secondary" | "danger";
  }
>;

export function Button({
  type = "primary",
  color = "var(--color-background-action)",
  ...props
}: AppButtonProps) {
  let variant;
  let style;
  if (type === "primary") {
    variant = "filled";
  } else if (type === "secondary") {
    variant = "outline";
  } else if (type === "danger") {
    variant = "filled";
    color = "var(--color-background-danger)";
  }

  if (props.disabled === true) {
    if (type === "secondary") {
      style = {
        border: "1px solid var(--color-border-default)",
        backgroundColor: "var(--color-background-disabled)",
      };
    } else {
      style = {
        backgroundColor: "var(--color-background-disabled)",
      };
    }
  }

  return (
    <MantineButton variant={variant} color={color} style={style} {...props} />
  );
}
