"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
} from "@mantine/core";

import { Bitting } from "~/app/_components/common/ui/Bitting";
import { genHVKeyCodes } from "~/lib/hold-vary-key-gen";
import { buildKeyHierarchy, progressionLevels } from "~/lib/key-hierarchy";
import { checkMasterKeyCode } from "~/lib/input-checkers";
import {
  fitsMacs,
  generateProgressionHierarchy,
  type KeyNode,
} from "~/lib/progression-key-gen";
import { KeyTree, RoleChip, type TreeMode } from "./KeyTree";
import { monoFontFamily } from "~/styles/theme";
import { ConfirmDialog } from "~/app/_components/common/ui/ConfirmDialog";

const HOLD = "H" as const;
const VARY = "V" as const;
type HoldVary = typeof HOLD | typeof VARY;

const DEFAULT_PATTERN: HoldVary[] = ["V", "V", "H", "H", "H", "V"];

const cardStyles = {
  root: { background: "var(--mantine-color-surface-0)" },
};

export function KeyHierarchyExplorer() {
  const [mode, setMode] = useState<TreeMode>("progression");

  // Progression inputs (CPSTNE-5)
  const [brand, setBrand] = useState("Schlage");
  const [pins, setPins] = useState<number>(5);
  const [minDepth, setMinDepth] = useState<number>(0);
  const [maxDepth, setMaxDepth] = useState<number>(9);
  const [macs, setMacs] = useState<number>(7);
  const [grandmaster, setGrandmaster] = useState("52185");
  const [progResult, setProgResult] = useState<{
    brand: string;
    hierarchy: KeyNode;
  } | null>(null);
  const [progErrors, setProgErrors] = useState<string[]>([]);
  const [progExpanded, setProgExpanded] = useState<ReadonlySet<string>>(
    new Set(),
  );
  const [progQuery, setProgQuery] = useState("");

  // Hold & vary inputs (CPSTNE-6)
  const [masterKeyCode, setMasterKeyCode] = useState("012345");
  const [hvMinDepth, setHvMinDepth] = useState<number>(0);
  const [hvMaxDepth, setHvMaxDepth] = useState<number>(9);
  const [hvPins, setHvPins] = useState<number>(6);
  const [hvMacs, setHvMacs] = useState<number>(7);
  const [pattern, setPattern] = useState<HoldVary[]>(DEFAULT_PATTERN);
  const [hvErrors, setHvErrors] = useState<string[]>([]);
  const [hvWarnings, setHvWarnings] = useState<string[]>([]);
  const [hvWarningsDialogOpen, setHvWarningsDialogOpen] = useState(false);
  const [hvRoot, setHvRoot] = useState<KeyNode | null>(null);
  const [hvExpanded, setHvExpanded] = useState<ReadonlySet<string>>(new Set());
  const [hvQuery, setHvQuery] = useState("");

  const [jsonOpen, setJsonOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  // Expansion captured when a search starts, restored when it clears.
  const preSearch = useRef<Record<TreeMode, ReadonlySet<string> | null>>({
    progression: null,
    hv: null,
  });

  // NumberInput emits string values while typing; ignore non-numeric input
  const setNumeric =
    (setter: (value: number) => void) => (value: number | string) => {
      const parsed = typeof value === "number" ? value : Number(value);
      if (!Number.isNaN(parsed)) setter(parsed);
    };

  const levels = useMemo(
    () => (Number.isInteger(pins) && pins > 0 ? progressionLevels(pins) : []),
    [pins],
  );

  const generateProgression = () => {
    try {
      const result = generateProgressionHierarchy({
        brand,
        pins,
        depthRange: [minDepth, maxDepth],
        macs,
        grandMasterCode: grandmaster,
        levels,
      });
      setProgResult(result);
      setProgErrors([]);
      preSearch.current.progression = null;
      setProgExpanded(new Set([result.hierarchy.code]));
    } catch (error) {
      setProgResult(null);
      setProgErrors([error instanceof Error ? error.message : String(error)]);
    }
  };

  // Keep one H/V control per pin when the pin count changes
  const setHvPinsCount = (pinsValue: number | string) => {
    const n = typeof pinsValue === "number" ? pinsValue : Number(pinsValue);
    if (Number.isNaN(n)) return;
    setHvPins(n);
    setPattern((prev) => {
      const next = [...prev];
      while (next.length < n) next.push(VARY);
      return next.slice(0, n);
    });
  };

  const getHvErrorsWarnings = () => {
    const nextErrors: string[] = [];
    let nextWarnings: string[] = [];

    const check = checkMasterKeyCode(masterKeyCode, hvMinDepth, hvPins);
    if (check.noErrors) {
      nextWarnings = check.warningMessages;
    } else {
      nextErrors.push(check.errorMessage);
    }

    if (!fitsMacs(masterKeyCode.split("").map(Number), hvMacs)) {
      nextErrors.push("Master key code exceeds MACS");
    }
    for (const digit of masterKeyCode) {
      const value = Number(digit);
      if (Number.isNaN(value) || value < hvMinDepth || value > hvMaxDepth) {
        nextErrors.push(
          `Every bitting of the master key code must be between ${hvMinDepth} and ${hvMaxDepth}`,
        );
        break;
      }
    }
    if (pattern.length === hvPins) {
      if (pattern.every((p) => p === HOLD)) {
        nextErrors.push("Hold & vary pattern must vary at least one position");
      }
      if (pattern.every((p) => p === VARY)) {
        nextErrors.push("Hold & vary pattern must hold at least one position");
      }
    }

    if (nextErrors.length > 0) {
      setHvErrors(nextErrors);
      setHvRoot(null);
      // Do not open warning dialog because there are errors to for the user to fix first
      return { errors: true };
    }
    if (nextWarnings.length > 0) {
      setHvErrors([]);
      setHvWarnings(nextWarnings);
      // Open warning dialog because there are warnings
      return { errors: false, warnings: true };
    }
    // Do not open warning dialog because there are no warnings
    return { errors: false, warnings: false };
  };

  const generateHv = () => {
    /*const nextErrors: string[] = [];

    if (masterKeyCode.length !== hvPins) {
      nextErrors.push(`Master key code must have exactly ${hvPins} bittings`);
    }
    for (const digit of masterKeyCode) {
      const value = Number(digit);
      if (Number.isNaN(value) || value < hvMinDepth || value > hvMaxDepth) {
        nextErrors.push(
          `Every bitting of the master key code must be between ${hvMinDepth} and ${hvMaxDepth}`,
        );
        break;
      }
    }
    if (pattern.length === hvPins) {
      if (pattern.every((p) => p === HOLD)) {
        nextErrors.push("Hold & vary pattern must vary at least one position");
      }
      if (pattern.every((p) => p === VARY)) {
        nextErrors.push("Hold & vary pattern must hold at least one position");
      }
    }

    if (nextErrors.length > 0) {
      setHvErrors(nextErrors);
      setHvRoot(null);
      return;
    }*/

    setHvErrors([]);
    setHvWarnings([]);
    const codes = genHVKeyCodes(
      masterKeyCode,
      [hvMinDepth, hvMaxDepth],
      hvPins,
      hvMacs,
      pattern,
    );
    setHvRoot(buildKeyHierarchy(masterKeyCode, codes));
    preSearch.current.hv = null;
    setHvExpanded(new Set([masterKeyCode]));
  };

  const tree =
    mode === "progression" ? (progResult?.hierarchy ?? null) : hvRoot;
  const query = mode === "progression" ? progQuery : hvQuery;
  const setQuery = mode === "progression" ? setProgQuery : setHvQuery;
  const expanded = mode === "progression" ? progExpanded : hvExpanded;
  const setExpanded = mode === "progression" ? setProgExpanded : setHvExpanded;

  const toggleNode = (code: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (!next.delete(code)) next.add(code);
      return next;
    });

  // Matches plus the ancestor codes to open so they become visible
  const search = useMemo(() => {
    const q = query.trim();
    if (!tree || !q) return null;
    const codes: string[] = [];
    const expand = new Set<string>([tree.code]);
    const walk = (node: KeyNode, path: string[]): void => {
      if (node.code.includes(q)) {
        codes.push(node.code);
        for (const code of path) expand.add(code);
      }
      for (const child of node.children) walk(child, [...path, node.code]);
    };
    walk(tree, []);
    return { codes, expand };
  }, [tree, query]);

  const matches = useMemo(() => new Set(search?.codes ?? []), [search]);

  useEffect(() => {
    if (!tree) return;
    const q = query.trim();
    if (!q) {
      const saved = preSearch.current[mode];
      if (saved) {
        setExpanded(saved);
        preSearch.current[mode] = null;
      }
      return;
    }
    if (!search) return;
    preSearch.current[mode] ??= expanded;
    // Replace so narrowing the query closes unrelated branches.
    setExpanded(search.expand);
    // setExpanded changes identity when the mode switches; that is fine here,
    // the effect only reacts to search changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  // Scroll only once the search's expansion has rendered. Manual toggles make a
  // new set, so they do not scroll again.
  useEffect(() => {
    const first = search?.codes[0];
    if (!first || expanded !== search.expand) return;
    document
      .getElementById(`kh-row-${first}`)
      ?.scrollIntoView({ block: "center" });
  }, [search, expanded]);

  const expandAll = () => {
    if (!tree) return;
    const codes: string[] = [];
    const walk = (node: KeyNode): void => {
      if (node.children.length === 0) return;
      codes.push(node.code);
      for (const child of node.children) walk(child);
    };
    walk(tree);
    setExpanded(new Set(codes));
  };

  const stats = useMemo(() => {
    if (!tree) return null;
    let total = 0;
    let leaves = 0;
    let submasters = 0;
    let maxLevel = 0;
    const walk = (node: KeyNode, depth: number) => {
      total++;
      if (depth > 0) {
        if (node.children.length === 0) leaves++;
        else submasters++;
      }
      if (depth > maxLevel) maxLevel = depth;
      for (const child of node.children) walk(child, depth + 1);
    };
    walk(tree, 0);
    return { total, levels: maxLevel + 1, submasters, leaves };
  }, [tree]);

  const json = useMemo(() => {
    if (mode === "progression") {
      return progResult ? JSON.stringify(progResult, null, 2) : "";
    }
    return hvRoot ? JSON.stringify(hvRoot, null, 2) : "";
  }, [mode, progResult, hvRoot]);

  const copyJson = () => {
    void navigator.clipboard.writeText(json).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <Stack gap="lg">
      <Group justify="space-between" wrap="wrap">
        <SegmentedControl
          data={[
            { value: "progression", label: "Progression" },
            { value: "hv", label: "Hold & vary" },
          ]}
          value={mode}
          onChange={setMode}
        />
        <Badge variant="outline" color="navy" radius="full">
          {mode === "progression" ? "CPSTNE-5 output" : "CPSTNE-6 output"}
        </Badge>
      </Group>

      <Grid gap="lg">
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Card withBorder padding="lg" radius="md" styles={cardStyles}>
            <Stack gap="md">
              <Stack gap={2}>
                <Title order={4}>
                  {mode === "progression"
                    ? "Progression inputs"
                    : "Hold & vary inputs"}
                </Title>
                <Text size="xs" c="dimmed">
                  Code Master test view
                </Text>
              </Stack>

              {mode === "progression" ? (
                <>
                  <Group grow>
                    <TextInput
                      label="Brand"
                      value={brand}
                      onChange={(e) => setBrand(e.currentTarget.value)}
                    />
                    <NumberInput
                      label="Pins"
                      min={1}
                      max={9}
                      value={pins}
                      onChange={setNumeric(setPins)}
                    />
                  </Group>
                  <Group grow>
                    <NumberInput
                      label="Min depth"
                      min={0}
                      max={9}
                      value={minDepth}
                      onChange={setNumeric(setMinDepth)}
                    />
                    <NumberInput
                      label="Max depth"
                      min={0}
                      max={9}
                      value={maxDepth}
                      onChange={setNumeric(setMaxDepth)}
                    />
                  </Group>
                  <Group grow>
                    <NumberInput
                      label="MACS"
                      description="Max adjacent cut specification"
                      min={0}
                      max={9}
                      value={macs}
                      onChange={setNumeric(setMacs)}
                    />
                    <TextInput
                      label="Grandmaster key code"
                      styles={{ input: { fontFamily: monoFontFamily } }}
                      value={grandmaster}
                      onChange={(e) => setGrandmaster(e.currentTarget.value)}
                    />
                  </Group>
                  <Box
                    p="sm"
                    style={{
                      background: "white",
                      border: "1px solid var(--mantine-color-gray-3)",
                      borderRadius: "var(--mantine-radius-md)",
                    }}
                  >
                    <Stack gap={6}>
                      <Text size="xs" c="dimmed">
                        {levels.length + 1} levels: grandmaster, then level 1
                        varies pin 1 and each deeper level varies one more
                        position. Progression is consecutive right to left
                        (ADR-011): from the grandmaster down, pins vary left to
                        right.
                      </Text>
                      <Group gap={4} wrap="wrap">
                        {levels.map((positions, k) => (
                          <Badge
                            key={k}
                            size="xs"
                            variant="outline"
                            color="navy"
                          >
                            L{k + 1} · pin{" "}
                            {positions.map((p) => p + 1).join(",")}
                          </Badge>
                        ))}
                      </Group>
                    </Stack>
                  </Box>
                  <Button onClick={generateProgression} fullWidth>
                    Generate hierarchy
                  </Button>
                  {progErrors.length > 0 && (
                    <Alert color="danger" title="Invalid inputs" radius="sm">
                      <Stack gap={2}>
                        {progErrors.map((error) => (
                          <Text key={error} size="sm">
                            {error}
                          </Text>
                        ))}
                      </Stack>
                    </Alert>
                  )}
                </>
              ) : (
                <>
                  <TextInput
                    label="Grandmaster key code"
                    description={`${hvPins} bittings, adjacent digits alternate even/odd, at least one at the minimum depth`}
                    value={masterKeyCode}
                    onChange={(e) => setMasterKeyCode(e.currentTarget.value)}
                    styles={{ input: { fontFamily: monoFontFamily } }}
                  />
                  <Group grow>
                    <NumberInput
                      label="Min depth"
                      min={0}
                      max={9}
                      value={hvMinDepth}
                      onChange={setNumeric(setHvMinDepth)}
                    />
                    <NumberInput
                      label="Max depth"
                      min={0}
                      max={9}
                      value={hvMaxDepth}
                      onChange={setNumeric(setHvMaxDepth)}
                    />
                  </Group>
                  <Group grow>
                    <NumberInput
                      label="Number of pins"
                      description="Fixed to 6 for Schlage"
                      min={1}
                      max={9}
                      value={hvPins}
                      onChange={setHvPinsCount}
                    />
                    <NumberInput
                      label="MACS"
                      description="Max adjacent cut specification"
                      min={0}
                      max={9}
                      value={hvMacs}
                      onChange={setNumeric(setHvMacs)}
                    />
                  </Group>
                  <Stack gap={4}>
                    <Text size="sm" fw={500}>
                      Hold &amp; vary pattern
                    </Text>
                    <Text size="xs" c="dimmed">
                      H = hold the master bitting, V = vary. Positions are
                      1-indexed left to right.
                    </Text>
                    {Array.from({ length: hvPins }, (_, i) => (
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
                  <Button
                    onClick={() => {
                      // Check if there are no errors
                      const result = getHvErrorsWarnings();
                      if (!result.errors) {
                        // Check if there are warnings
                        if (result.warnings) {
                          setHvWarningsDialogOpen(true);
                        } else {
                          generateHv();
                        }
                      }
                    }}
                    fullWidth
                  >
                    Generate hierarchy
                  </Button>
                  <ConfirmDialog
                    opened={hvWarningsDialogOpen}
                    onClose={() => {
                      setHvWarnings([]);
                      setHvWarningsDialogOpen(false);
                    }}
                    onConfirm={() => {
                      generateHv();
                      setHvWarningsDialogOpen(false);
                    }}
                    title={"Warning(s) detected.  Do you wish to continue?"}
                    confirmLabel={"Continue"}
                  >
                    <Stack gap={"md"}>
                      <Text size="sm" c="dimmed">
                        Fixing the following warnings can improve security.
                      </Text>
                      {hvWarnings.map((warning) => (
                        <Group
                          key={warning}
                          gap={6}
                          align="flex-start"
                          wrap="nowrap"
                        >
                          <Text span>⚠️</Text>

                          <Text
                            size="sm"
                            style={{
                              flex: 1,
                              minWidth: 0,
                              overflowWrap: "anywhere",
                            }}
                          >
                            {warning}
                          </Text>
                        </Group>
                      ))}
                    </Stack>
                  </ConfirmDialog>
                  {hvErrors.length > 0 && (
                    <Alert color="danger" title="Invalid inputs" radius="sm">
                      <Stack gap={2}>
                        {hvErrors.map((error) => (
                          <Text key={error} size="sm">
                            {error}
                          </Text>
                        ))}
                      </Stack>
                    </Alert>
                  )}
                </>
              )}
            </Stack>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 8 }}>
          <Card withBorder padding="lg" radius="md" styles={cardStyles}>
            {!tree || !stats ? (
              <Stack gap="xs" py="xl" align="center">
                <Text c="dimmed">
                  Set the inputs and press{" "}
                  <Text span fw={600} component="span">
                    Generate hierarchy
                  </Text>{" "}
                  to preview the key tree.
                </Text>
                <Text size="xs" c="dimmed">
                  {mode === "progression"
                    ? "Progression builds a pins + 1 level tree of change keys (CPSTNE-5)."
                    : "Hold & vary places the master over a flat set of change keys (CPSTNE-6)."}
                </Text>
              </Stack>
            ) : (
              <Stack gap="md">
                <Box
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(7.5rem, 1fr))",
                    gap: "0.75rem",
                  }}
                >
                  {(
                    [
                      ["Keys", stats.total],
                      ["Levels", stats.levels],
                      ["Submasters", stats.submasters],
                      ["Change keys", stats.leaves],
                    ] as const
                  ).map(([label, value]) => (
                    <Box
                      key={label}
                      ta="center"
                      py="sm"
                      style={{
                        background: "white",
                        border: "1px solid var(--mantine-color-gray-3)",
                        borderRadius: "var(--mantine-radius-md)",
                      }}
                    >
                      <Text
                        span
                        style={{
                          fontFamily:
                            "var(--font-roboto), var(--font-inter), sans-serif",
                          fontSize: "1.75rem",
                          fontWeight: 700,
                          lineHeight: "2.25rem",
                          display: "block",
                        }}
                      >
                        {value}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {label}
                      </Text>
                    </Box>
                  ))}
                </Box>

                <Group justify="space-between" wrap="wrap">
                  <Group gap="xs">
                    <Button size="xs" variant="outline" onClick={expandAll}>
                      Expand all
                    </Button>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() => setExpanded(new Set())}
                    >
                      Collapse all
                    </Button>
                  </Group>
                  <Group gap="xs">
                    <TextInput
                      size="sm"
                      placeholder="Search a bitting, e.g. 74301"
                      value={query}
                      onChange={(e) => setQuery(e.currentTarget.value)}
                      w={220}
                      aria-label="Search key tree"
                    />
                    {query.trim() && (
                      <Text size="xs" c="dimmed">
                        {search
                          ? `${search.codes.length} match${search.codes.length === 1 ? "" : "es"}`
                          : "no matches"}
                      </Text>
                    )}
                  </Group>
                </Group>

                <KeyTree
                  root={tree}
                  mode={mode}
                  expanded={expanded}
                  onToggle={toggleNode}
                  query={query.trim()}
                  matches={matches}
                />

                <Group gap="lg" wrap="wrap">
                  <Group gap={6}>
                    <Bitting value="72185" highlight={[0]} />
                    <Text size="xs" c="dimmed">
                      highlighted digits differ from the parent key
                    </Text>
                  </Group>
                  <Group gap={6}>
                    {mode === "progression" ? (
                      <>
                        <RoleChip label="Grandmaster" kind="master" />
                        <RoleChip label="Submaster L1" kind="sub" />
                        <RoleChip label="Change key" kind="leaf" />
                        <Text size="xs" c="dimmed">
                          key role by depth
                        </Text>
                      </>
                    ) : (
                      <>
                        <RoleChip label="Master" kind="master" />
                        <RoleChip label="Change key" kind="leaf" />
                        <Text size="xs" c="dimmed">
                          flat master over change keys
                        </Text>
                      </>
                    )}
                  </Group>
                </Group>

                <Divider />

                <Group gap="xs">
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => setJsonOpen((open) => !open)}
                    aria-expanded={jsonOpen}
                  >
                    {jsonOpen ? "Hide JSON" : "Show JSON"}
                  </Button>
                  {jsonOpen && (
                    <Button size="xs" variant="outline" onClick={copyJson}>
                      {copied ? "Copied" : "Copy"}
                    </Button>
                  )}
                </Group>
                {jsonOpen && (
                  <Stack gap={4}>
                    <Text size="xs" c="dimmed">
                      {mode === "progression"
                        ? "Full CPSTNE-5 output: { brand, hierarchy }"
                        : "KeyNode tree: master over its change keys"}
                    </Text>
                    <JsonInput
                      readOnly
                      rows={14}
                      ff="monospace"
                      styles={{ input: { fontSize: "0.75rem" } }}
                      value={json}
                      aria-label="Generated key hierarchy JSON"
                    />
                  </Stack>
                )}
              </Stack>
            )}
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
