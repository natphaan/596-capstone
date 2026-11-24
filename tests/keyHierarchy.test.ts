import { describe, it, expect } from "vitest";

import {
  buildKeyHierarchy,
  type KeyHierarchyNode,
} from "../src/lib/key-hierarchy";
import { genHVKeyCodes } from "../src/lib/hold-vary-key-gen";

const collect = (node: KeyHierarchyNode, acc: KeyHierarchyNode[] = []) => {
  acc.push(node);
  for (const child of node.children) {
    collect(child, acc);
  }
  return acc;
};

const variedCount = (keyCode: string, master: string) => {
  let count = 0;
  for (let i = 0; i < keyCode.length; i++) {
    if (keyCode[i] !== master[i]) count++;
  }
  return count;
};

describe("buildKeyHierarchy", () => {
  const master = "123456";

  it("root is the grandmaster key with level 0", () => {
    const tree = buildKeyHierarchy(master, []);
    expect(tree).toStrictEqual({ keyCode: master, level: 0, children: [] });
  });

  it("deduplicates the grandmaster when present in the generated set", () => {
    const tree = buildKeyHierarchy(master, [master, "123458"]);
    expect(collect(tree).filter((n) => n.keyCode === master)).toHaveLength(1);
    expect(tree.children.map((c) => c.keyCode)).toStrictEqual(["123458"]);
  });

  it("attaches a key to its generated parent with one fewer varied position", () => {
    // 123408 varies positions 4 and 5; restoring 5 gives 123406, which exists
    const tree = buildKeyHierarchy(master, ["123406", "123408"]);
    expect(tree.children.map((c) => c.keyCode)).toStrictEqual(["123406"]);
    const parent = tree.children[0]!;
    expect(parent.level).toBe(1);
    expect(parent.children.map((c) => c.keyCode)).toStrictEqual(["123408"]);
    expect(parent.children[0]!.level).toBe(2);
  });

  it("skips to the nearest existing ancestor when the natural parent is filtered out", () => {
    // Natural parent of 123408 is 123406; it is absent, so fall back to master
    const tree = buildKeyHierarchy(master, ["123408"]);
    expect(tree.children.map((c) => c.keyCode)).toStrictEqual(["123408"]);
    expect(tree.children[0]!.level).toBe(1);
  });

  it("throws for codes that do not match the grandmaster length", () => {
    expect(() => buildKeyHierarchy(master, ["12345"])).toThrow(
      "Key code 12345 does not have 6 bittings",
    );
  });

  it("produces a valid tree from the full hold & vary output", () => {
    const codes = genHVKeyCodes("123456", [0, 9], 6, 7, [
      "V",
      "V",
      "H",
      "H",
      "H",
      "V",
    ]);
    const tree = buildKeyHierarchy("123456", codes);
    const nodes = collect(tree);

    // Every generated code appears exactly once, plus the root. The
    // generator's set can contain the grandmaster itself (the increment
    // ladder passes back through it), so the root is deduplicated.
    expect(nodes).toHaveLength(new Set([...codes, "123456"]).size);
    const keyCodeCounts = new Map<string, number>();
    for (const node of nodes) {
      keyCodeCounts.set(
        node.keyCode,
        (keyCodeCounts.get(node.keyCode) ?? 0) + 1,
      );
    }
    for (const code of codes) {
      expect(keyCodeCounts.get(code)).toBe(1);
    }

    // Tree invariant: a node's parent varies strictly fewer positions, and
    // each node's level equals its parent's level + 1
    const check = (node: KeyHierarchyNode) => {
      for (const child of node.children) {
        expect(variedCount(child.keyCode, "123456")).toBeGreaterThan(
          variedCount(node.keyCode, "123456"),
        );
        expect(child.level).toBe(node.level + 1);
        check(child);
      }
    };
    expect(variedCount(tree.keyCode, "123456")).toBe(0);
    check(tree);
  });
});
