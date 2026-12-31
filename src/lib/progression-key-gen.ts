export type KeyNode = { code: string; children: KeyNode[] };

export type ProgressionInput = {
  brand: string;
  pins: number;
  depthRange: [number, number];
  macs: number;
  grandMasterCode: string;
  levels: number[][];
};

export const fitsMacs = (cuts: number[], macs: number) =>
  cuts.every((cut, i) => i === 0 || Math.abs(cut - cuts[i - 1]!) <= macs);

export function generateProgressionHierarchy({
  brand,
  pins,
  depthRange: [min, max],
  macs,
  grandMasterCode,
  levels,
}: ProgressionInput) {
  const grandMaster = grandMasterCode.split("").map(Number);
  const usedPositions = levels.flat();

  if (!Number.isInteger(min) || !Number.isInteger(max) || min < 0 || max > 9) {
    throw new Error("Depth range must be whole numbers from 0 to 9");
  }

  if (
    !/^\d+$/.test(grandMasterCode) ||
    grandMaster.length !== pins ||
    grandMaster.some((cut) => cut < min || cut > max)
  ) {
    throw new Error("Grand master code needs one depth per pin within range");
  }
  if (!fitsMacs(grandMaster, macs)) {
    throw new Error("Grand master code exceeds MACS");
  }
  if (
    levels.some((level) => level.length === 0) ||
    new Set(usedPositions).size !== usedPositions.length ||
    usedPositions.some((p) => !Number.isInteger(p) || p < 0 || p >= pins)
  ) {
    throw new Error("Each level needs unique pin positions within pin count");
  }

  const progressions = grandMaster.map((gmCut) =>
    Array.from({ length: max - min + 1 }, (_, i) => min + i).filter(
      (depth) => depth !== gmCut && (depth - gmCut) % 2 === 0,
    ),
  );

  const variants = (cuts: number[], positions: number[]): number[][] => {
    const [position, ...rest] = positions;
    if (position === undefined) return [cuts];
    return progressions[position]!.flatMap((depth) =>
      variants(
        cuts.map((cut, i) => (i === position ? depth : cut)),
        rest,
      ),
    );
  };

  // Null when no branch below these cuts reaches the last level, so a dead end
  // is never returned as a change key.
  const build = (cuts: number[], level: number): KeyNode | null => {
    const positions = levels[level];
    if (!positions) return { code: cuts.join(""), children: [] };
    const children: KeyNode[] = [];
    for (const child of variants(cuts, positions)) {
      if (!fitsMacs(child, macs)) continue;
      const node = build(child, level + 1);
      if (node) children.push(node);
    }
    return children.length > 0 ? { code: cuts.join(""), children } : null;
  };

  const hierarchy = build(grandMaster, 0);
  if (!hierarchy) {
    throw new Error("No change keys satisfy these depths and MACS");
  }
  return { brand, hierarchy };
}
