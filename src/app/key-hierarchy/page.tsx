import { Box, Container, Stack, Text } from "@mantine/core";

import { PageHeader } from "~/app/_components/common/ui/PageHeader";
import { KeyHierarchyExplorer } from "~/app/_components/codemasterComponents/keyGeneration/KeyHierarchyExplorer";

export default function KeyHierarchyPage() {
  return (
    <Box
      w="100%"
      style={{
        background: "var(--mantine-color-navy-0)",
        minHeight: "100vh",
      }}
    >
      <Container size="xl" py="xl">
        <Stack gap="lg">
          <Box style={{ color: "var(--mantine-color-surface-0)" }}>
            <PageHeader title="Key hierarchy generation" />
            <Text maw={760} c="surface">
              Progression (CPSTNE-5) builds a pins + 1 level tree: keys vary
              consecutively right to left, and each level fixes one more
              position from the left. Hold &amp; vary (CPSTNE-6) places the
              master key over a flat set of change keys.
            </Text>
          </Box>
          <KeyHierarchyExplorer />
        </Stack>
      </Container>
    </Box>
  );
}
