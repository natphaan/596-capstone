export type KeyNode = { code: string; children: KeyNode[] };

export type ProgressionInput = {
  brand: string;
  pins: number;
  depthRange: [number, number];
  macs: number;
  grandMasterCode: string;
  levels: number[][];
};

const fitsMacs = (cuts: number[], macs: number) =>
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

  const build = (cuts: number[], level: number): KeyNode => {
    const positions = levels[level];
    return {
      code: cuts.join(""),
      children: positions
        ? variants(cuts, positions)
            .filter((child) => fitsMacs(child, macs))
            .map((child) => build(child, level + 1))
        : [],
    };
  };

  return { brand, hierarchy: build(grandMaster, 0) };
}
