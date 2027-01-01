import {
  Button as MantineButton,
  type ButtonProps,
  type ElementProps,
} from "@mantine/core";
import type { PropsWithChildren } from "react";

type AppButtonProps = PropsWithChildren<
  ButtonProps &
    ElementProps<"button", keyof ButtonProps | "type"> & {
      type?: "primary" | "secondary" | "danger";
    }
>;

export function Button({
  type = "primary",
  color = "var(--color-background-action)",
  ...props
}: AppButtonProps) {
  let variant;
  if (type === "primary") {
    variant = "filled";
  } else if (type === "secondary") {
    variant = "outline";
  } else if (type === "danger") {
    variant = "filled";
    color = "var(--color-background-danger)";
  }

  if (props.disabled === true) {
    if (typeof props.style === "undefined") {
      props.style = {
        backgroundColor: "var(--color-background-disabled)",
      };
    } else {
      if (!Object.hasOwn(props.style, "backgroundColor"))
        Object.assign(props.style, {
          backgroundColor: "var(--color-background-disabled)",
        });
    }
    if (type === "secondary") {
      if (!Object.hasOwn(props.style, "border")) {
        Object.assign(props.style, {
          border: "1px solid var(--color-border-default)",
        });
      }
    }
  }

  return <MantineButton variant={variant} color={color} {...props} />;
}
