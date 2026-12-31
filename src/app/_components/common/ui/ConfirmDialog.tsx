"use client";

import { Button, Text } from "@mantine/core";
import type { ReactNode } from "react";

import { Modal } from "~/app/_components/common/ui/Modal";

/**
 * Yes/no confirmation built on the shared Modal. Use `tone="danger"` for
 * irreversible actions. It cannot be dismissed while `loading`.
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
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={title}
      dismissible={!loading}
      footer={
        <>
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
        </>
      }
    >
      <Text component="div" size="sm">
        {children}
      </Text>
    </Modal>
  );
}
