import { describe, it, expect } from "vitest";
import { checkMasterKeyCode } from "../src/lib/input-checkers";

describe("Test for grandmaster key code restrictions checking function", () => {
  const numPins = 6;
  const depthRange: [number, number] = [0, 9];
  let grandmasterKeyCode = "123456";

  it("key code that is too short", () => {
    grandmasterKeyCode = "12345";
    expect(
      checkMasterKeyCode(grandmasterKeyCode, depthRange[0], numPins),
    ).toStrictEqual({
      errorMessage: "Invalid master key code size",
      isProper: false,
    });
  });

  it("key code that is too long", () => {
    grandmasterKeyCode = "1234567";
    expect(
      checkMasterKeyCode(grandmasterKeyCode, depthRange[0], numPins),
    ).toStrictEqual({
      errorMessage: "Invalid master key code size",
      isProper: false,
    });
  });

  it("key without minimum depth requirement", () => {
    grandmasterKeyCode = "123456";
    expect(
      checkMasterKeyCode(grandmasterKeyCode, depthRange[0], numPins),
    ).toStrictEqual({
      errorMessage:
        "Master key code must have at least one bitting of the minimum depth",
      isProper: false,
    });
  });

  it("key without alternating even/odd digits requirement", () => {
    grandmasterKeyCode = "012346";
    expect(
      checkMasterKeyCode(grandmasterKeyCode, depthRange[0], numPins),
    ).toStrictEqual({
      errorMessage:
        "Adjacent digits in the master key code must alternate between even and odd",
      isProper: false,
    });
  });

  it("valid key code", () => {
    grandmasterKeyCode = "012345";
    expect(
      checkMasterKeyCode(grandmasterKeyCode, depthRange[0], numPins),
    ).toStrictEqual({
      isProper: true,
    });
  });
});
