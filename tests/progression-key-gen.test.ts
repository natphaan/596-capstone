import { describe, it, expect } from "vitest";
import {
  generateProgressionHierarchy,
  type KeyNode,
  type ProgressionInput,
} from "../src/lib/progression-key-gen";

const input: ProgressionInput = {
  brand: "Schlage",
  pins: 6,
  depthRange: [0, 9],
  macs: 7,
  grandMasterCode: "254163",
  levels: [
    [0, 1],
    [2, 3],
    [4, 5],
  ],
};

const flatten = (node: KeyNode): KeyNode[] => [
  node,
  ...node.children.flatMap(flatten),
];

describe("generateProgressionHierarchy", () => {
  const { brand, hierarchy } = generateProgressionHierarchy(input);
  const keys = flatten(hierarchy);

  it("roots at the grand master and keeps the brand", () => {
    expect(brand).toBe("Schlage");
    expect(hierarchy.code).toBe("254163");
  });

  it("generates every code once", () => {
    expect(new Set(keys.map((k) => k.code)).size).toBe(keys.length);
  });

  it("keeps every code within MACS", () => {
    for (const { code } of keys) {
      const cuts = code.split("").map(Number);
      cuts.slice(1).forEach((cut, i) => {
        expect(Math.abs(cut - cuts[i]!)).toBeLessThanOrEqual(input.macs);
      });
    }
  });

  it("progresses only the level's positions by same parity steps", () => {
    const check = (node: KeyNode, level: number) => {
      for (const child of node.children) {
        for (let p = 0; p < input.pins; p++) {
          const parent = Number(node.code[p]);
          const cut = Number(child.code[p]);
          if (input.levels[level]!.includes(p)) {
            expect(cut).not.toBe(Number(input.grandMasterCode[p]));
            expect(Math.abs(cut - parent) % 2).toBe(0);
          } else {
            expect(cut).toBe(parent);
          }
        }
        check(child, level + 1);
      }
    };
    check(hierarchy, 0);
  });

  it("puts change keys only at the bottom level", () => {
    const leafDepth = (node: KeyNode, depth: number): number[] =>
      node.children.length === 0
        ? [depth]
        : node.children.flatMap((child) => leafDepth(child, depth + 1));
    expect(new Set(leafDepth(hierarchy, 0))).toEqual(new Set([3]));
  });

  it("yields 4 cuts per position with no MACS limit", () => {
    const open = generateProgressionHierarchy({ ...input, macs: 9 });
    expect(open.hierarchy.children).toHaveLength(16);
    expect(flatten(open.hierarchy)).toHaveLength(1 + 16 + 256 + 4096);
  });

  it("matches the worked example from the CLK progression video", () => {
    const { hierarchy: master } = generateProgressionHierarchy({
      ...input,
      pins: 5,
      grandMasterCode: "05274",
      levels: [
        [0, 1, 2],
        [3, 4],
      ],
    });
    const subMaster = master.children[0]!;
    expect(subMaster.code).toBe("27474");
    expect(subMaster.children.map((k) => k.code)).toEqual(
      "27496 27498 27492 27416 27418 27410 27412 27436 27438 27430 27432 27456 27458 27450 27452".split(
        " ",
      ),
    );
  });

  it("rejects bad input", () => {
    const bad: Partial<ProgressionInput>[] = [
      { grandMasterCode: "25416" },
      { grandMasterCode: "25416a" },
      { grandMasterCode: "092163" },
      { depthRange: [0, 10] },
      { depthRange: [-1, 9] },
      { depthRange: [0.5, 9] },
      { depthRange: [9, 0] },
      { levels: [] },
      { levels: [[4, 5]] },
      {
        levels: [
          [0, 1, 2, 3],
          [4, 4],
        ],
      },
      {
        levels: [
          [0, 1, 2, 3],
          [4, 6],
        ],
      },
      { levels: [[0, 1, 2, 3, 4, 5], []] },
    ];
    for (const override of bad) {
      expect(() =>
        generateProgressionHierarchy({ ...input, ...override }),
      ).toThrow();
    }
  });
});
