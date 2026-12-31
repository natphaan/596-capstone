import { useState } from "react";
import { Box, Button, Group, Text, UnstyledButton } from "@mantine/core";

import { Bitting } from "~/app/_components/common/ui/Bitting";
import type { KeyNode } from "~/lib/progression-key-gen";

export type TreeMode = "progression" | "hv";

/** Sibling chips render in chunks so long flat lists stay cheap to paint. */
export const CHIP_CHUNK = 60;

const varyPositions = (keyCode: string, parent: string): number[] => {
  const positions: number[] = [];
  for (let i = 0; i < keyCode.length; i++) {
    if (keyCode[i] !== parent[i]) positions.push(i);
  }
  return positions;
};

/** Kit Status Chip: full pill, 1px border in the fg color, caption text. */
export const RoleChip = ({
  label,
  kind,
}: {
  label: string;
  kind: "master" | "sub" | "leaf";
}) => (
  <Box
    style={{
      borderRadius: "var(--mantine-radius-full)",
      padding: "0 0.5rem",
      fontSize: "0.7rem",
      fontWeight: 500,
      whiteSpace: "nowrap",
      background:
        kind === "master"
          ? "var(--mantine-color-action-0)"
          : kind === "sub"
            ? "var(--mantine-color-accent-0)"
            : "white",
      color:
        kind === "master"
          ? "white"
          : kind === "sub"
            ? "var(--mantine-color-black)"
            : "var(--mantine-color-secondary-0)",
      border:
        kind === "master"
          ? "1px solid white"
          : kind === "sub"
            ? "1px solid var(--mantine-color-black)"
            : "1px solid var(--mantine-color-line-0)",
    }}
  >
    {label}
  </Box>
);

const Chip = ({
  child,
  parentCode,
  matched,
}: {
  child: KeyNode;
  parentCode: string;
  matched: boolean;
}) => (
  <Box
    id={`kh-row-${child.code}`}
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: "0.5rem",
      padding: "0.25rem 0.5rem",
      background: matched ? "var(--mantine-color-orange-1)" : "white",
      border: matched
        ? "1px solid var(--mantine-color-orange-5)"
        : "1px solid var(--mantine-color-line-0)",
      borderRadius: "var(--mantine-radius-sm)",
    }}
  >
    <Bitting
      value={child.code}
      highlight={varyPositions(child.code, parentCode)}
    />
  </Box>
);

function TreeNode({
  node,
  parentCode,
  depth,
  mode,
  expanded,
  onToggle,
  query,
  matches,
}: {
  node: KeyNode;
  parentCode: string;
  depth: number;
  mode: TreeMode;
  expanded: ReadonlySet<string>;
  onToggle: (code: string) => void;
  query: string;
  matches: ReadonlySet<string>;
}) {
  const hasChildren = node.children.length > 0;
  const isExpanded = expanded.has(node.code);
  const isMatch = query !== "" && matches.has(node.code);
  return (
    <Box
      role="treeitem"
      aria-expanded={hasChildren ? isExpanded : undefined}
      id={`kh-row-${node.code}`}
      style={{
        background: isMatch ? "var(--mantine-color-orange-1)" : undefined,
      }}
    >
      <Group gap={6} wrap="nowrap" py={3} px={2}>
        {hasChildren ? (
          <UnstyledButton
            onClick={() => onToggle(node.code)}
            aria-label={`${isExpanded ? "Collapse" : "Expand"} ${node.code}`}
            aria-expanded={isExpanded}
            w={20}
            ta="center"
            c="dimmed"
          >
            {isExpanded ? "▾" : "▸"}
          </UnstyledButton>
        ) : (
          <Box w={20} />
        )}
        <Bitting
          value={node.code}
          highlight={depth === 0 ? [] : varyPositions(node.code, parentCode)}
        />
        {depth === 0 ? (
          <RoleChip
            label={mode === "progression" ? "Grandmaster" : "Master"}
            kind="master"
          />
        ) : (
          <RoleChip
            label={
              hasChildren && mode === "progression"
                ? `Submaster L${depth}`
                : "Change key"
            }
            kind={hasChildren && mode === "progression" ? "sub" : "leaf"}
          />
        )}
        {hasChildren && (
          <Text size="xs" c="dimmed" span style={{ whiteSpace: "nowrap" }}>
            {node.children.length} keys
          </Text>
        )}
      </Group>
      {hasChildren && isExpanded && (
        <Box
          role="group"
          ml={10}
          pl={10}
          style={{ borderLeft: "1px solid var(--mantine-color-line-0)" }}
        >
          {depth === 0 && mode === "hv" ? (
            <ChipGrid
              items={node.children}
              parentCode={node.code}
              query={query}
              matches={matches}
            />
          ) : (
            node.children.map((child) => (
              <TreeNode
                key={child.code}
                node={child}
                parentCode={node.code}
                depth={depth + 1}
                mode={mode}
                expanded={expanded}
                onToggle={onToggle}
                query={query}
                matches={matches}
              />
            ))
          )}
        </Box>
      )}
    </Box>
  );
}

function ChipGrid({
  items,
  parentCode,
  query,
  matches,
}: {
  items: KeyNode[];
  parentCode: string;
  query: string;
  matches: ReadonlySet<string>;
}) {
  const [visible, setVisible] = useState(CHIP_CHUNK);
  // Searching lists only the matches, still chunked, so a large set never
  // mounts all at once.
  const listed = query ? items.filter((item) => matches.has(item.code)) : items;
  const shown = Math.min(listed.length, visible);
  return (
    <>
      <Box
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(8.5rem, 1fr))",
          gap: "0.5rem",
        }}
      >
        {listed.slice(0, shown).map((child) => (
          <Chip
            key={child.code}
            child={child}
            parentCode={parentCode}
            matched={query !== ""}
          />
        ))}
      </Box>
      {shown < listed.length && (
        <Group justify="center" gap="xs" mt="sm">
          <Text size="xs" c="dimmed">
            {listed.length - shown} more change keys
          </Text>
          <Button
            size="xs"
            variant="outline"
            onClick={() => setVisible((v) => v + CHIP_CHUNK)}
          >
            Show {Math.min(CHIP_CHUNK, listed.length - shown)} more
          </Button>
        </Group>
      )}
    </>
  );
}

export function KeyTree({
  root,
  mode,
  expanded,
  onToggle,
  query,
  matches,
}: {
  root: KeyNode;
  mode: TreeMode;
  expanded: ReadonlySet<string>;
  onToggle: (code: string) => void;
  query: string;
  matches: ReadonlySet<string>;
}) {
  return (
    <Box role="tree" style={{ maxHeight: "30rem", overflowY: "auto" }}>
      <TreeNode
        node={root}
        parentCode={root.code}
        depth={0}
        mode={mode}
        expanded={expanded}
        onToggle={onToggle}
        query={query}
        matches={matches}
      />
    </Box>
  );
}
