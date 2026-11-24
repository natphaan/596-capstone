"use client";

import { useMemo, useState } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  Card,
  Divider,
  Grid,
  Group,
  JsonInput,
  NumberInput,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
  Title,
  UnstyledButton,
} from "@mantine/core";

import { genHVKeyCodes } from "~/lib/hold-vary-key-gen";
import { buildKeyHierarchy, type KeyHierarchyNode } from "~/lib/key-hierarchy";
import { checkMasterKeyCode } from "~/lib/input-checkers";

const HOLD = "H" as const;
const VARY = "V" as const;
type HoldVary = typeof HOLD | typeof VARY;

const DEFAULT_PATTERN: HoldVary[] = ["V", "V", "H", "H", "H", "V"];

const varyPositions = (keyCode: string, parent: string): number[] => {
  const positions: number[] = [];
  for (let i = 0; i < keyCode.length; i++) {
    if (keyCode[i] !== parent[i]) positions.push(i);
  }
  return positions;
};

const KeyBittingLabel = ({
  keyCode,
  parentCode,
  isMaster,
}: {
  keyCode: string;
  parentCode: string;
  isMaster: boolean;
}) => (
  <Group gap={6}>
    <Group gap={1} component="span">
      {keyCode.split("").map((digit, i) => (
        <Text
          key={i}
          span
          fw={700}
          ff="monospace"
          size="sm"
          c={isMaster ? "dimmed" : digit !== parentCode[i] ? "blue" : undefined}
        >
          {digit}
        </Text>
      ))}
    </Group>
    {isMaster ? (
      <Badge size="xs" variant="light" color="violet">
        Grandmaster
      </Badge>
    ) : (
      <Text size="xs" c="dimmed" span>
        varies{" "}
        {varyPositions(keyCode, parentCode)
          .map((p) => p + 1)
          .join(", ")}
      </Text>
    )}
  </Group>
);

// Mantine's Tree (and ScrollArea) call React's useEffectEvent, which the React
// vendored by Next 15.5 does not export, so the tree is built from primitives.
function KeyTreeNode({
  node,
  parentCode,
  expanded,
  onToggle,
}: {
  node: KeyHierarchyNode;
  parentCode: string;
  expanded: ReadonlySet<string>;
  onToggle: (keyCode: string) => void;
}) {
  const hasChildren = node.children.length > 0;
  const isExpanded = expanded.has(node.keyCode);

  return (
    <Box role="treeitem" aria-expanded={hasChildren ? isExpanded : undefined}>
      <Group gap={4} wrap="nowrap" py={2}>
        {hasChildren ? (
          <UnstyledButton
            onClick={() => onToggle(node.keyCode)}
            aria-label={`${isExpanded ? "Collapse" : "Expand"} ${node.keyCode}`}
            w={20}
            ta="center"
            c="dimmed"
          >
            {isExpanded ? "▾" : "▸"}
          </UnstyledButton>
        ) : (
          <Box w={20} />
        )}
        <KeyBittingLabel
          keyCode={node.keyCode}
          parentCode={parentCode}
          isMaster={node.level === 0}
        />
        {hasChildren && (
          <Badge size="xs" variant="outline" color="gray">
            {node.children.length}
          </Badge>
        )}
      </Group>
      {hasChildren && isExpanded && (
        <Box
          role="group"
          ml={10}
          pl={10}
          style={{
            borderLeft: "1px solid var(--mantine-color-default-border)",
          }}
        >
          {node.children.map((child) => (
            <KeyTreeNode
              key={child.keyCode}
              node={child}
              parentCode={node.keyCode}
              expanded={expanded}
              onToggle={onToggle}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}

export function KeyHierarchyExplorer() {
  const [masterKeyCode, setMasterKeyCode] = useState("012345");
  const [minDepth, setMinDepth] = useState<number>(0);
  const [maxDepth, setMaxDepth] = useState<number>(9);
  const [numPins, setNumPins] = useState<number>(6);
  const [macs, setMacs] = useState<number>(7);
  const [pattern, setPattern] = useState<HoldVary[]>(DEFAULT_PATTERN);
  const [errors, setErrors] = useState<string[]>([]);
  const [tree, setTree] = useState<KeyHierarchyNode | null>(null);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());

  // NumberInput emits string values while typing; ignore non-numeric input
  const setNumeric =
    (setter: (value: number) => void) => (value: number | string) => {
      const parsed = typeof value === "number" ? value : Number(value);
      if (!Number.isNaN(parsed)) setter(parsed);
    };

  // Keep one H/V control per pin when the pin count changes
  const setPins = (pins: number | string) => {
    const n = typeof pins === "number" ? pins : Number(pins);
    if (Number.isNaN(n)) return;
    setNumPins(n);
    setPattern((prev) => {
      const next = [...prev];
      while (next.length < n) next.push(VARY);
      return next.slice(0, n);
    });
  };

  const generate = () => {
    const nextErrors: string[] = [];

    if (masterKeyCode.length !== numPins) {
      nextErrors.push(`Master key code must have exactly ${numPins} bittings`);
    } else {
      const check = checkMasterKeyCode(masterKeyCode, minDepth, numPins);
      if (!check.isProper) nextErrors.push(check.errorMessage);
    }
    for (const digit of masterKeyCode) {
      const value = Number(digit);
      if (Number.isNaN(value) || value < minDepth || value > maxDepth) {
        nextErrors.push(
          `Every bitting of the master key code must be between ${minDepth} and ${maxDepth}`,
        );
        break;
      }
    }
    if (pattern.length === numPins) {
      if (pattern.every((p) => p === HOLD)) {
        nextErrors.push("Hold & vary pattern must vary at least one position");
      }
      if (pattern.every((p) => p === VARY)) {
        nextErrors.push("Hold & vary pattern must hold at least one position");
      }
    }

    if (nextErrors.length > 0) {
      setErrors(nextErrors);
      setTree(null);
      return;
    }

    setErrors([]);
    const codes = genHVKeyCodes(
      masterKeyCode,
      [minDepth, maxDepth],
      numPins,
      macs,
      pattern,
    );
    setTree(buildKeyHierarchy(masterKeyCode, codes));
    setExpanded(new Set([masterKeyCode]));
  };

  const toggleNode = (keyCode: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (!next.delete(keyCode)) next.add(keyCode);
      return next;
    });

  // Key codes of every node with children, for "Expand all"
  const branchKeyCodes = useMemo(() => {
    const codes: string[] = [];
    const walk = (node: KeyHierarchyNode) => {
      if (node.children.length > 0) codes.push(node.keyCode);
      node.children.forEach(walk);
    };
    if (tree) walk(tree);
    return codes;
  }, [tree]);

  const keyCount = useMemo(() => {
    if (!tree) return 0;
    const count = (node: KeyHierarchyNode): number =>
      node.children.reduce((acc, c) => acc + count(c), 1);
    return count(tree);
  }, [tree]);

  const maxLevel = useMemo(() => {
    if (!tree) return 0;
    let max = 0;
    const walk = (node: KeyHierarchyNode) => {
      max = Math.max(max, node.level);
      for (const child of node.children) walk(child);
    };
    walk(tree);
    return max;
  }, [tree]);

  return (
    <Grid gap="lg">
      <Grid.Col span={{ base: 12, md: 4 }}>
        <Card withBorder padding="lg" radius="md">
          <Stack gap="md">
            <Title order={4}>Generation inputs</Title>
            <TextInput
              label="Grandmaster key code"
              description={`${numPins} bittings, adjacent digits alternate even/odd, at least one at the minimum depth`}
              value={masterKeyCode}
              onChange={(e) => setMasterKeyCode(e.currentTarget.value)}
              ff="monospace"
            />
            <Group grow>
              <NumberInput
                label="Min depth"
                value={minDepth}
                min={0}
                max={9}
                onChange={setNumeric(setMinDepth)}
              />
              <NumberInput
                label="Max depth"
                value={maxDepth}
                min={0}
                max={9}
                onChange={setNumeric(setMaxDepth)}
              />
            </Group>
            <Group grow>
              <NumberInput
                label="Number of pins"
                description="Fixed to 6 for Schlage"
                value={numPins}
                min={1}
                max={9}
                onChange={setPins}
              />
              <NumberInput
                label="MACS"
                description="Max adjacent cut specification"
                value={macs}
                min={0}
                max={9}
                onChange={setNumeric(setMacs)}
              />
            </Group>
            <Stack gap={4}>
              <Text size="sm" fw={500}>
                Hold &amp; vary pattern
              </Text>
              <Text size="xs" c="dimmed">
                H = hold the master bitting, V = vary. Positions are 1-indexed
                left to right.
              </Text>
              {Array.from({ length: numPins }, (_, i) => (
                <Group key={i} justify="space-between" gap="xs">
                  <Text size="sm" c="dimmed">
                    Pin {i + 1}
                  </Text>
                  <SegmentedControl
                    size="xs"
                    data={[HOLD, VARY]}
                    value={pattern[i] ?? VARY}
                    onChange={(value) =>
                      setPattern((prev) => {
                        const next = [...prev];
                        next[i] = value;
                        return next;
                      })
                    }
                  />
                </Group>
              ))}
            </Stack>
            <Button onClick={generate} fullWidth>
              Generate hierarchy
            </Button>
            {errors.length > 0 && (
              <Alert color="red" title="Invalid inputs" radius="sm">
                <Stack gap={2}>
                  {errors.map((error) => (
                    <Text key={error} size="sm">
                      {error}
                    </Text>
                  ))}
                </Stack>
              </Alert>
            )}
          </Stack>
        </Card>
      </Grid.Col>

      <Grid.Col span={{ base: 12, md: 8 }}>
        <Card withBorder padding="lg" radius="md">
          {!tree ? (
            <Stack gap="xs" py="xl" align="center">
              <Text c="dimmed">
                Enter generation inputs and press{" "}
                <Text span fw={600} component="span">
                  Generate hierarchy
                </Text>{" "}
                to preview the key hierarchy tree.
              </Text>
            </Stack>
          ) : (
            <Stack gap="md">
              <Group justify="space-between" wrap="wrap">
                <Group gap="sm">
                  <Title order={4}>Key hierarchy</Title>
                  <Badge variant="light" color="blue">
                    {keyCount} keys
                  </Badge>
                  <Badge variant="light" color="teal">
                    {maxLevel + 1} levels
                  </Badge>
                </Group>
                <Group gap="xs">
                  <Button
                    size="xs"
                    variant="subtle"
                    onClick={() => setExpanded(new Set(branchKeyCodes))}
                  >
                    Expand all
                  </Button>
                  <Button
                    size="xs"
                    variant="subtle"
                    onClick={() => setExpanded(new Set())}
                  >
                    Collapse all
                  </Button>
                </Group>
              </Group>
              <Divider />
              <Box mah={420} role="tree" style={{ overflow: "auto" }}>
                <KeyTreeNode
                  node={tree}
                  parentCode={tree.keyCode}
                  expanded={expanded}
                  onToggle={toggleNode}
                />
              </Box>
              <Divider />
              <Stack gap={4}>
                <Text size="sm" fw={500}>
                  Nested JSON output
                </Text>
                <JsonInput
                  readOnly
                  rows={12}
                  styles={{ input: { fontSize: "0.75rem" } }}
                  value={JSON.stringify(tree, null, 2)}
                  aria-label="Generated key hierarchy JSON"
                />
                <Text size="xs" c="dimmed">
                  Blue bittings differ from the parent key; H positions keep the
                  grandmaster bitting at every level.
                </Text>
              </Stack>
            </Stack>
          )}
        </Card>
      </Grid.Col>
    </Grid>
  );
}
