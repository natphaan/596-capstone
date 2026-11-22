import { describe, it, expect } from "vitest";
import { checkKeyCode } from "../src/app/keygen/HoldAndVaryKeyGen";

describe("Test for grandmaster key code restrictions checking function", () => {
  const numPins = 6;
  const depthRange: [number, number] = [0, 9];
  let grandmasterKeyCode = "123456";

  it("key code that is too short", () => {
    grandmasterKeyCode = "12345";
    expect(checkKeyCode(grandmasterKeyCode, depthRange[0], numPins)).toBe(
      false,
    );
  });

  it("key code that is too long", () => {
    grandmasterKeyCode = "1234567";
    expect(checkKeyCode(grandmasterKeyCode, depthRange[0], numPins)).toBe(
      false,
    );
  });

  it("key without minimum depth requirement", () => {
    grandmasterKeyCode = "123456";
    expect(checkKeyCode(grandmasterKeyCode, depthRange[0], numPins)).toBe(
      false,
    );
  });

  it("key without alternating even/odd digits requirement", () => {
    grandmasterKeyCode = "012346";
    expect(checkKeyCode(grandmasterKeyCode, depthRange[0], numPins)).toBe(
      false,
    );
  });

  it("valid key code", () => {
    grandmasterKeyCode = "012345";
    expect(checkKeyCode(grandmasterKeyCode, depthRange[0], numPins)).toBe(true);
  });
});
