import { Box, Container, Stack, Text } from "@mantine/core";

import { PageHeader } from "~/app/_components/common/ui/PageHeader";
import { KeyHierarchyExplorer } from "~/app/_components/codemasterComponents/keyGeneration/KeyHierarchyExplorer";

export const metadata = { title: "Key hierarchy" };

export default function KeyHierarchyPage() {
  return (
    <Box
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "var(--mantine-color-navy-0)",
      }}
    >
      {/* Kit nav rail: bg/surface strip; item = caption label below an icon,
          accent pill behind the icon when active. */}
      <Box
        component="nav"
        aria-label="Sections"
        w={88}
        py="md"
        style={{
          background: "var(--mantine-color-surface-0)",
          flexShrink: 0,
        }}
      >
        <Box ta="center" aria-current="page" px="sm">
          <Box
            mx="auto"
            c="black"
            style={{
              width: "2.5rem",
              height: "2.5rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "var(--mantine-radius-full)",
              background: "var(--mantine-color-accent-0)",
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="7" />
            </svg>
          </Box>
          <Text size="xs" fw={500}>
            Key Hierarchy
          </Text>
        </Box>
      </Box>

      <Box style={{ flex: 1, minWidth: 0 }}>
        <Container size="xl" py="xl">
          <Stack gap="lg">
            <Box style={{ color: "var(--mantine-color-surface-0)" }}>
              <PageHeader title="Key hierarchy generation" />
              <Text maw={760} c="surface">
                Progression (CPSTNE-5) builds a pins + 1 level tree. Progression
                is consecutive right to left: from the grandmaster down, pins
                vary left to right, each level fixing one more position. Hold
                &amp; vary (CPSTNE-6) places the master key over a flat set of
                change keys.
              </Text>
            </Box>
            <KeyHierarchyExplorer />
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
