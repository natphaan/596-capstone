import { describe, it, expect } from "vitest";
import { checkMasterKeyCode } from "../src/lib/input-checkers";

describe("Test for grandmaster key code restrictions checking function", () => {
  const numPins = 6;
  const depthRange: [number, number] = [0, 9];
  let grandmasterKeyCode = "123456";

  it("keycode that is not an integer", () => {
    grandmasterKeyCode = "12b45a";
    expect(
      checkMasterKeyCode(grandmasterKeyCode, depthRange[0], numPins),
    ).toStrictEqual({
      errorMessages: ["Error: Master key must be an integer"],
      noErrors: false,
    });
  });

  it("key code that is too short", () => {
    grandmasterKeyCode = "12345";
    expect(
      checkMasterKeyCode(grandmasterKeyCode, depthRange[0], numPins),
    ).toStrictEqual({
      errorMessages: ["Error: Master key has the wrong number of digits"],
      noErrors: false,
    });
  });

  it("key code that is too long", () => {
    grandmasterKeyCode = "1234567";
    expect(
      checkMasterKeyCode(grandmasterKeyCode, depthRange[0], numPins),
    ).toStrictEqual({
      errorMessages: ["Error: Master key has the wrong number of digits"],
      noErrors: false,
    });
  });

  it("key without minimum depth requirement", () => {
    grandmasterKeyCode = "123456";
    expect(
      checkMasterKeyCode(grandmasterKeyCode, depthRange[0], numPins),
    ).toStrictEqual({
      warningMessages: [
        "Warning: Master key code should have at least one bitting of the minimum depth",
      ],
      noErrors: true,
    });
  });

  it("key without alternating even/odd digits requirement", () => {
    grandmasterKeyCode = "012346";
    expect(
      checkMasterKeyCode(grandmasterKeyCode, depthRange[0], numPins),
    ).toStrictEqual({
      warningMessages: [
        "Warning: Adjacent digits in the master key code should alternate between even and odd",
      ],
      noErrors: true,
    });
  });

  it("key without alternating even/odd digits warning and minimum depth warning", () => {
    grandmasterKeyCode = "112346";
    expect(
      checkMasterKeyCode(grandmasterKeyCode, depthRange[0], numPins),
    ).toStrictEqual({
      warningMessages: [
        "Warning: Adjacent digits in the master key code should alternate between even and odd",
        "Warning: Master key code should have at least one bitting of the minimum depth",
      ],
      noErrors: true,
    });
  });

  it("valid key code", () => {
    grandmasterKeyCode = "012345";
    expect(
      checkMasterKeyCode(grandmasterKeyCode, depthRange[0], numPins),
    ).toStrictEqual({
      warningMessages: [],
      noErrors: true,
    });
  });
});
