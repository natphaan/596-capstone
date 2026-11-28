import { Group, Text, type MantineSize } from "@mantine/core";

/**
 * Renders a bitting: one cut depth per pin position, e.g. "012345". This is
 * not a key's alphanumeric identifier. `highlight` takes 0-based positions to
 * emphasise, e.g. the positions that differ from a parent key.
 */
export function Bitting({
  value,
  highlight = [],
  size = "sm",
}: {
  value: string;
  highlight?: readonly number[];
  size?: MantineSize;
}) {
  return (
    <Group gap={1} component="span" wrap="nowrap">
      {[...value].map((depth, position) => {
        const on = highlight.includes(position);
        return (
          <Text
            key={position}
            span
            ff="monospace"
            fw={700}
            size={size}
            c={on ? "black" : undefined}
            style={
              on
                ? {
                    background: "var(--mantine-color-accent-0)",
                    borderRadius: "var(--mantine-radius-sm)",
                    padding: "0 2px",
                  }
                : undefined
            }
          >
            {depth}
          </Text>
        );
      })}
    </Group>
  );
}
