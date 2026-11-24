import { Container, Stack, Text, Title } from "@mantine/core";

import { KeyHierarchyExplorer } from "~/app/_components/codemasterComponents/keyGeneration/KeyHierarchyExplorer";

export default function KeyHierarchyPage() {
  return (
    <Container size="xl" py="xl">
      <Stack gap="lg">
        <Stack gap={4}>
          <Title order={1}>Key hierarchy generation</Title>
          <Text c="dimmed">
            Hold &amp; vary generation preview: the grandmaster key sits at the
            root of the tree; each level varies one additional position.
          </Text>
        </Stack>
        <KeyHierarchyExplorer />
      </Stack>
    </Container>
  );
}
