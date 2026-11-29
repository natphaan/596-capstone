import { describe, it, expect } from "vitest";

import { buildKeyHierarchy, progressionLevels } from "../src/lib/key-hierarchy";
import { genHVKeyCodes } from "../src/lib/hold-vary-key-gen";
import {
  generateProgressionHierarchy,
  type KeyNode,
} from "../src/lib/progression-key-gen";

const pattern = ["V", "V", "H", "H", "H", "V"];
describe("buildKeyHierarchy (hold & vary, ADR-011)", () => {
  it("root is the master over a flat, ascending-sorted set of leaf children", () => {
    const generated = genHVKeyCodes("123456", [0, 9], 6, 7, pattern);
    const tree = buildKeyHierarchy("123456", generated);

    expect(tree.code).toBe("123456");
    expect(tree.children.every((c) => c.children.length === 0)).toBe(true);
    // genHVKeyCodes currently also returns the master (CPSTNE-6 bug).
    expect(tree.children.map((c) => c.code)).toStrictEqual(
      [...generated].filter((c) => c !== "123456").sort(),
    );
  });

  it("deduplicates the master when it appears in the input", () => {
    const tree = buildKeyHierarchy("123456", ["123456", "123458"]);
    expect(tree.children.map((c) => c.code)).toStrictEqual(["123458"]);
  });

  it("throws for codes that do not match the master length", () => {
    expect(() => buildKeyHierarchy("123456", ["12345"])).toThrow(
      "Key code 12345 does not have 6 bittings",
    );
  });
});

describe("progressionLevels", () => {
  it("varies positions 0..pins-1, one per level", () => {
    expect(progressionLevels(5)).toStrictEqual([[0], [1], [2], [3], [4]]);
  });

  it("rejects 0 pins", () => {
    expect(() => progressionLevels(0)).toThrow();
  });
});

describe("progression hierarchy with progressionLevels (ADR-011)", () => {
  const levels = progressionLevels(5);
  const { hierarchy } = generateProgressionHierarchy({
    brand: "Schlage",
    pins: 5,
    depthRange: [0, 9],
    macs: 7,
    grandMasterCode: "52185",
    levels,
  });

  it("contains the client example path 52185 -> 72185 -> 74185 -> 74385 -> 74305 -> 74301", () => {
    const path = ["52185", "72185", "74185", "74385", "74305", "74301"];
    let node = hierarchy;
    expect(node.code).toBe(path[0]);
    for (const code of path.slice(1)) {
      node = node.children.find((c) => c.code === code)!;
      expect(node, `missing ${code} in path`).toBeDefined();
    }
  });

  it("every root-to-leaf path has 6 nodes", () => {
    const check = (node: KeyNode, depth: number) => {
      if (node.children.length === 0) {
        expect(depth).toBe(6);
        return;
      }
      for (const child of node.children) check(child, depth + 1);
    };
    check(hierarchy, 1);
  });

  it("each child differs from its parent at exactly the position assigned to that depth", () => {
    const check = (node: KeyNode, depth: number) => {
      for (const child of node.children) {
        const diff = [...child.code].filter(
          (cut, i) => cut !== node.code[i],
        ).length;
        expect(diff).toBe(1);
        const position = [...child.code].findIndex(
          (cut, i) => cut !== node.code[i],
        );
        expect(levels[depth]).toStrictEqual([position]);
        check(child, depth + 1);
      }
    };
    check(hierarchy, 0);
  });
});
