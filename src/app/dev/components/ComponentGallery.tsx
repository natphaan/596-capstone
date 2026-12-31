"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  Code,
  Group,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Bitting } from "~/app/_components/common/ui/Bitting";
import { ConfirmDialog } from "~/app/_components/common/ui/ConfirmDialog";
import {
  FormNumberInput,
  FormPasswordInput,
  FormTextInput,
} from "~/app/_components/common/ui/FormFields";
import { Modal } from "~/app/_components/common/ui/Modal";
import { PageHeader } from "~/app/_components/common/ui/PageHeader";

const schema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  pins: z
    .number({ message: "Enter a number of pins" })
    .int()
    .min(1, "At least 1 pin")
    .max(9, "At most 9 pins"),
});

type Values = z.infer<typeof schema>;

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card withBorder padding="lg">
      <Stack gap="md">
        <Text fw={600}>{title}</Text>
        {children}
      </Stack>
    </Card>
  );
}

export function ComponentGallery() {
  const [modalOpened, setModalOpened] = useState(false);
  const [longModalOpened, setLongModalOpened] = useState(false);
  const [confirmOpened, setConfirmOpened] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [submitted, setSubmitted] = useState<Values | null>(null);

  const { control, handleSubmit } = useForm<Values>({
    resolver: standardSchemaResolver(schema),
    defaultValues: { username: "", password: "", pins: 6 },
  });

  return (
    <Stack gap="lg">
      <PageHeader
        title="Component gallery"
        description="Dev-only preview of the shared UI components and design tokens."
        actions={<Button variant="default">Header action</Button>}
      />

      <Section title="Typography">
        <Text>
          Sans: The quick brown fox jumps over the lazy dog 0123456789
        </Text>
        <Text ff="monospace">
          Mono: The quick brown fox jumps over the lazy dog 0123456789
        </Text>
      </Section>

      <Section title="Color roles">
        <Group>
          <Button>Primary</Button>
          <Button color="success">Success</Button>
          <Button color="danger">Danger</Button>
          <Badge color="success">Confirmed</Badge>
          <Badge color="danger">Irreversible</Badge>
        </Group>
      </Section>

      <Section title="Bitting">
        <Group>
          <Bitting value="012345" />
          <Bitting value="032345" highlight={[1]} />
          <Bitting value="012349" highlight={[5]} size="lg" />
        </Group>
      </Section>

      <Section title="Form fields (React Hook Form + Zod)">
        <form
          onSubmit={handleSubmit((values) => setSubmitted(values))}
          noValidate
        >
          <Stack gap="sm" maw={360}>
            <FormTextInput control={control} name="username" label="Username" />
            <FormPasswordInput
              control={control}
              name="password"
              label="Password"
            />
            <FormNumberInput
              control={control}
              name="pins"
              label="Number of pins"
            />
            <Button type="submit">Submit</Button>
          </Stack>
        </form>
        {submitted && (
          <Code data-testid="submitted">
            {JSON.stringify({ ...submitted, password: "***" })}
          </Code>
        )}
      </Section>

      <Section title="Modal">
        <Group>
          <Button onClick={() => setModalOpened(true)}>Open modal</Button>
          <Button variant="default" onClick={() => setLongModalOpened(true)}>
            Open long modal
          </Button>
        </Group>
        <Modal
          opened={modalOpened}
          onClose={() => setModalOpened(false)}
          title="Rename key system"
          footer={
            <>
              <Button variant="default" onClick={() => setModalOpened(false)}>
                Cancel
              </Button>
              <Button onClick={() => setModalOpened(false)}>Save</Button>
            </>
          }
        >
          <TextInput label="Name" placeholder="Main building" />
        </Modal>
        <Modal
          opened={longModalOpened}
          onClose={() => setLongModalOpened(false)}
          title="Long content"
          size="md"
          footer={
            <Button onClick={() => setLongModalOpened(false)}>Done</Button>
          }
        >
          <Stack gap="sm">
            {Array.from({ length: 40 }, (_, i) => (
              <Text key={i}>Row {i + 1}</Text>
            ))}
          </Stack>
        </Modal>
      </Section>

      <Section title="Confirm dialog">
        <Group>
          <Button color="danger" onClick={() => setConfirmOpened(true)}>
            Delete key system
          </Button>
          {confirmed && <Badge color="success">Confirmed</Badge>}
        </Group>
        <ConfirmDialog
          opened={confirmOpened}
          onClose={() => setConfirmOpened(false)}
          onConfirm={() => {
            setConfirmed(true);
            setConfirmOpened(false);
          }}
          title="Delete key system?"
          confirmLabel="Delete"
          tone="danger"
        >
          This cannot be undone.
        </ConfirmDialog>
      </Section>
    </Stack>
  );
}
