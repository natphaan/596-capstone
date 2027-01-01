import React, { useState } from "react";
import { Paper } from "@mantine/core";
import type { PaperProps, MantineColor } from "@mantine/core";

export interface CustomCardProps extends PaperProps {
  children: React.ReactNode;
  bg?: MantineColor;
  onClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
  onMouseEnter?: (event: React.MouseEvent<HTMLDivElement>) => void;
  onMouseLeave?: (event: React.MouseEvent<HTMLDivElement>) => void;
  hoverEffect?: boolean;
  hoverBg?: MantineColor;
}

export const Card: React.FC<CustomCardProps> = ({
  children,
  bg = "white",
  onClick,
  onMouseEnter,
  onMouseLeave,
  hoverEffect = false,
  hoverBg,
  style,
  shadow = "sm",
  radius = "md",
  p = "md",
  withBorder = true,
  ...rest
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const isInteractive = Boolean(onClick || hoverEffect || hoverBg);
  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsHovered(true);
    onMouseEnter?.(e);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsHovered(false);
    onMouseLeave?.(e);
  };

  return (
    <Paper
      bg={isHovered && hoverBg ? hoverBg : bg}
      shadow={isHovered && hoverEffect ? "md" : shadow}
      radius={radius}
      p={p}
      withBorder={withBorder}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={[
        {
          cursor: onClick ? "pointer" : "default",
          transition: isInteractive
            ? "transform 150ms ease, box-shadow 150ms ease, background-color 150ms ease"
            : undefined,
          transform: isHovered && hoverEffect ? "translateY(-2px)" : "none",
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </Paper>
  );
};
