/**
 * Turns the flat set of key codes produced by the key generation
 * functions (e.g. genHVKeyCodes in hold-vary-key-gen.ts) into the
 * nested JSON representation of the key hierarchy.
 *
 * Hierarchy convention (pending Jason's confirmation, per CPSTNE-6):
 *   - The root of the tree is the grandmaster key.
 *   - A key's natural parent is itself with its highest-indexed varied
 *     position restored to the grandmaster's bitting. This gives every
 *     key exactly one parent, so the result is a true tree: each level
 *     adds one varied position.
 *   - If that parent code is not a member of the generated set (MACS
 *     filtering can remove it), the key is attached to the nearest
 *     existing ancestor, falling back to the grandmaster.
 */

export interface KeyHierarchyNode {
  keyCode: string;
  level: number;
  children: KeyHierarchyNode[];
}

const variedPositions = (keyCode: string, master: string): number[] => {
  const positions: number[] = [];
  for (let i = 0; i < keyCode.length; i++) {
    if (keyCode[i] !== master[i]) {
      positions.push(i);
    }
  }
  return positions;
};

/**
 * Walks the key code up toward the grandmaster by restoring varied
 * positions from highest index to lowest, and returns the first
 * ancestor that is part of the generated set (or the master itself).
 */
const nearestAncestor = (
  keyCode: string,
  master: string,
  generatedCodes: Set<string>,
): string => {
  const digits = keyCode.split("");
  const varied = variedPositions(keyCode, master);
  for (let i = varied.length - 1; i >= 0; i--) {
    const pos = varied[i]!;
    digits[pos] = master[pos]!;
    const ancestor = digits.join("");
    if (ancestor === master || generatedCodes.has(ancestor)) {
      return ancestor;
    }
  }
  return master;
};

/**
 * Builds the nested JSON key hierarchy for a set of generated key codes.
 *
 * @param grandmasterKeyCode the code at the root of the hierarchy
 * @param keyCodes all viable generated key codes (master may be included;
 * it is deduplicated against the root)
 * @returns the root node of the hierarchy tree
 */
export function buildKeyHierarchy(
  grandmasterKeyCode: string,
  keyCodes: Iterable<string>,
): KeyHierarchyNode {
  const codes = new Set<string>();
  for (const code of keyCodes) {
    if (code.length !== grandmasterKeyCode.length) {
      throw new Error(
        `Key code ${code} does not have ${grandmasterKeyCode.length} bittings`,
      );
    }
    if (code !== grandmasterKeyCode) {
      codes.add(code);
    }
  }

  const root: KeyHierarchyNode = {
    keyCode: grandmasterKeyCode,
    level: 0,
    children: [],
  };
  const nodesByCode = new Map<string, KeyHierarchyNode>([[root.keyCode, root]]);

  // Parents always vary strictly fewer positions than their children, so
  // processing in ascending order of varied-position count guarantees a
  // node's parent has already been placed when it is attached.
  const orderedCodes = [...codes].sort((a, b) => {
    const variedDiff =
      variedPositions(a, grandmasterKeyCode).length -
      variedPositions(b, grandmasterKeyCode).length;
    return variedDiff !== 0 ? variedDiff : a.localeCompare(b);
  });

  for (const code of orderedCodes) {
    const parentCode = nearestAncestor(code, grandmasterKeyCode, codes);
    const parent = nodesByCode.get(parentCode)!;
    const node: KeyHierarchyNode = {
      keyCode: code,
      level: parent.level + 1,
      children: [],
    };
    nodesByCode.set(code, node);
    parent.children.push(node);
  }

  const sortChildren = (node: KeyHierarchyNode) => {
    node.children.sort((a, b) => a.keyCode.localeCompare(b.keyCode));
    for (const child of node.children) {
      sortChildren(child);
    }
  };
  sortChildren(root);

  return root;
}
