"use client";

import { Button, Group, Text, Title } from "@mantine/core";
import { useEffect, useId, useRef, type ReactNode } from "react";

/**
 * Confirmation dialog on the native <dialog> element (focus trap, backdrop and
 * Escape come from the browser). Mantine's Modal cannot be used: it calls
 * React's useEffectEvent, which the React bundled with Next 15.5 lacks and
 * crashes the page. Use `tone="danger"` for irreversible actions.
 */
export function ConfirmDialog({
  opened,
  onClose,
  onConfirm,
  title,
  children,
  confirmLabel = "Confirm",
  tone = "primary",
  loading = false,
}: {
  opened: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  children: ReactNode;
  confirmLabel?: string;
  tone?: "primary" | "danger";
  loading?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (opened && !dialog.open) dialog.showModal();
    if (!opened && dialog.open) dialog.close();
  }, [opened]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      // Fires on Escape and on programmatic close; only a user dismissal counts.
      onClose={() => {
        if (opened) onClose();
      }}
      style={{
        // Tailwind's preflight zeroes margins, which un-centers <dialog>.
        margin: "auto",
        width: "min(28rem, calc(100vw - 2rem))",
        padding: "var(--mantine-spacing-lg)",
        border: "1px solid var(--mantine-color-default-border)",
        borderRadius: "var(--mantine-radius-md)",
        background: "var(--mantine-color-body)",
        color: "var(--mantine-color-text)",
      }}
    >
      <Title order={4} id={titleId} mb="xs">
        {title}
      </Title>
      <Text component="div" size="sm">
        {children}
      </Text>
      <Group justify="flex-end" mt="lg">
        <Button variant="default" onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          color={tone === "danger" ? "danger" : undefined}
          onClick={onConfirm}
          loading={loading}
        >
          {confirmLabel}
        </Button>
      </Group>
    </dialog>
  );
}
