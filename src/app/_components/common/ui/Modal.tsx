"use client";

import { CloseButton, Group, Title } from "@mantine/core";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";

const widths = { sm: "28rem", md: "40rem", lg: "56rem" };

/**
 * Shared modal on the native <dialog> element (focus trap, focus return and
 * top layer come from the browser). Mantine's Modal crashes on the React
 * bundled with Next 15.5, which `main` still uses.
 *
 * Children unmount on close, so a form inside starts fresh each time. Mantine
 * dropdowns (Select, Menu, ...) inside need `withinPortal={false}` (through
 * `comboboxProps` on Select): portaled ones render behind the dialog.
 */
export function Modal({
  opened,
  onClose,
  title,
  children,
  footer,
  size = "sm",
  dismissible = true,
}: {
  opened: boolean;
  /** Called on Escape, backdrop press and the close button. */
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Actions, right-aligned below the content; stays visible on scroll. */
  footer?: ReactNode;
  size?: keyof typeof widths;
  /** Set to false while work is in flight to block every user dismissal. */
  dismissible?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (opened && !dialog.open) dialog.showModal();
    if (!opened && dialog.open) dialog.close();
  }, [opened]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      // Chrome force-closes on a second Escape despite preventDefault below.
      closedby={dismissible ? "closerequest" : "none"}
      // Escape: let the parent decide, then close through `opened`.
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        if (dismissible) onClose();
      }}
      // The browser can close without a cancelable event; keep state in sync.
      onClose={() => {
        if (opened) onClose();
      }}
      // The inner div covers the whole box, so only the backdrop hits <dialog>.
      // Press, not click: a text selection dragged outside must not dismiss.
      onMouseDown={(event) => {
        if (dismissible && event.target === event.currentTarget) onClose();
      }}
      style={{
        // Tailwind's preflight zeroes margins, which un-centers <dialog>.
        margin: "auto",
        width: `min(${widths[size]}, calc(100vw - 2rem))`,
        maxWidth: "none",
        maxHeight: "none",
        padding: 0,
        border: "1px solid var(--mantine-color-default-border)",
        borderRadius: "var(--mantine-radius-lg)",
        background: "var(--mantine-color-body)",
        color: "var(--mantine-color-text)",
      }}
    >
      {opened && (
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: "var(--mantine-spacing-lg)",
            maxHeight: "calc(100dvh - 4rem)",
            padding: "var(--mantine-spacing-xl)",
          }}
        >
          <Title
            order={2}
            id={titleId}
            fz="lg"
            pr="xl"
            style={{ overflowWrap: "anywhere" }}
          >
            {title}
          </Title>
          <div style={{ minHeight: 0, overflowY: "auto" }}>{children}</div>
          {footer && (
            <Group justify="flex-end" gap="sm">
              {footer}
            </Group>
          )}
          {/* Last in the DOM so the content or footer gets initial focus. */}
          {dismissible && (
            <CloseButton
              aria-label="Close"
              onClick={onClose}
              style={{
                position: "absolute",
                top: "var(--mantine-spacing-lg)",
                right: "var(--mantine-spacing-lg)",
              }}
            />
          )}
        </div>
      )}
    </dialog>
  );
}
