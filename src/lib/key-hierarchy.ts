/**
 * Key hierarchy conventions (ADR-011):
 *   - Hold & vary is flat: the master sits over a flat set of change
 *     keys, so the tree is the master root with leaf children.
 *   - Progression is consecutive, right to left: change keys vary the
 *     rightmost positions. From the top down, level 1 varies position 0,
 *     level 2 position 1, and so on.
 */

import type { KeyNode } from "./progression-key-gen";

/**
 * Builds the hold & vary hierarchy: the grandmaster root over a flat,
 * ascending-sorted list of change-key leaves (children: []). The master
 * is deduplicated if it appears in the generated set.
 */
export function buildKeyHierarchy(
  grandmasterKeyCode: string,
  keyCodes: Iterable<string>,
): KeyNode {
  const children: KeyNode[] = [];
  for (const code of keyCodes) {
    if (code.length !== grandmasterKeyCode.length) {
      throw new Error(
        `Key code ${code} does not have ${grandmasterKeyCode.length} bittings`,
      );
    }
    if (code !== grandmasterKeyCode) {
      children.push({ code, children: [] });
    }
  }
  children.sort((a, b) => a.code.localeCompare(b.code));
  return { code: grandmasterKeyCode, children };
}

/**
 * CPSTNE-5 `levels` input for a fixed-depth, consecutive right-to-left
 * progression, listed from the top level (leftmost pin) down:
 * progressionLevels(5) => [[0],[1],[2],[3],[4]].
 */
export function progressionLevels(pins: number): number[][] {
  if (!Number.isInteger(pins) || pins <= 0) {
    throw new Error(`Need a positive whole number of pins, got ${pins}`);
  }
  return Array.from({ length: pins }, (_, position) => [position]);
}
