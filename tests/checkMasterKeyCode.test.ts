import { beforeEach, describe, it, expect } from "vitest";
import { checkMasterKeyCode } from "../src/lib/input-checkers";

describe("Test for grandmaster key code restrictions checking function", () => {
  let numPins: number;
  let depthRange: [number, number];
  let grandmasterKeyCode: string;

  beforeEach(() => {
    numPins = 6;
    depthRange = [0, 9];
    grandmasterKeyCode = "123456";
  });

  it("keycode that is not an integer", () => {
    grandmasterKeyCode = "12b4.5";
    expect(
      checkMasterKeyCode({
        masterKeyCode: grandmasterKeyCode,
        minDepth: depthRange[0],
        maxDepth: depthRange[1],
        numPins: numPins,
      }),
    ).toStrictEqual({
      errorMessage: "Error: Master key must be an integer",
      noErrors: false,
    });
  });

  it("key code that is too short", () => {
    grandmasterKeyCode = "12345";
    expect(
      checkMasterKeyCode({
        masterKeyCode: grandmasterKeyCode,
        minDepth: depthRange[0],
        maxDepth: depthRange[1],
        numPins: numPins,
      }),
    ).toStrictEqual({
      errorMessage: "Error: Master key has the wrong number of digits",
      noErrors: false,
    });
  });

  it("key code that is too long", () => {
    grandmasterKeyCode = "1234567";
    expect(
      checkMasterKeyCode({
        masterKeyCode: grandmasterKeyCode,
        minDepth: depthRange[0],
        maxDepth: depthRange[1],
        numPins: numPins,
      }),
    ).toStrictEqual({
      errorMessage: "Error: Master key has the wrong number of digits",
      noErrors: false,
    });
  });

  it("key without minimum depth requirement", () => {
    grandmasterKeyCode = "123456";
    expect(
      checkMasterKeyCode({
        masterKeyCode: grandmasterKeyCode,
        minDepth: depthRange[0],
        maxDepth: depthRange[1],
        numPins: numPins,
      }),
    ).toStrictEqual({
      warningMessages: [
        "Master key code should have at least one bitting of the minimum depth",
      ],
      noErrors: true,
    });
  });

  it("key code digit less than minimum depth", () => {
    depthRange[0] = 3;
    grandmasterKeyCode = "123456";
    expect(
      checkMasterKeyCode({
        masterKeyCode: grandmasterKeyCode,
        minDepth: depthRange[0],
        maxDepth: depthRange[1],
        numPins: numPins,
      }),
    ).toStrictEqual({
      errorMessage: "Error: Master key digit is outside of depth range",
      noErrors: false,
    });
  });

  it("key code digit greater than maximum depth", () => {
    depthRange[1] = 7;
    grandmasterKeyCode = "123458";
    expect(
      checkMasterKeyCode({
        masterKeyCode: grandmasterKeyCode,
        minDepth: depthRange[0],
        maxDepth: depthRange[1],
        numPins: numPins,
      }),
    ).toStrictEqual({
      errorMessage: "Error: Master key digit is outside of depth range",
      noErrors: false,
    });
  });

  it("key without alternating even/odd digits requirement", () => {
    grandmasterKeyCode = "012346";
    expect(
      checkMasterKeyCode({
        masterKeyCode: grandmasterKeyCode,
        minDepth: depthRange[0],
        maxDepth: depthRange[1],
        numPins: numPins,
      }),
    ).toStrictEqual({
      warningMessages: [
        "Adjacent digits in the master key code should alternate between even and odd",
      ],
      noErrors: true,
    });
  });

  it("key without alternating even/odd digits warning and minimum depth warning", () => {
    grandmasterKeyCode = "112346";
    expect(
      checkMasterKeyCode({
        masterKeyCode: grandmasterKeyCode,
        minDepth: depthRange[0],
        maxDepth: depthRange[1],
        numPins: numPins,
      }),
    ).toStrictEqual({
      warningMessages: [
        "Adjacent digits in the master key code should alternate between even and odd",
        "Master key code should have at least one bitting of the minimum depth",
      ],
      noErrors: true,
    });
  });

  it("valid key code", () => {
    grandmasterKeyCode = "012345";
    expect(
      checkMasterKeyCode({
        masterKeyCode: grandmasterKeyCode,
        minDepth: depthRange[0],
        maxDepth: depthRange[1],
        numPins: numPins,
      }),
    ).toStrictEqual({
      warningMessages: [],
      noErrors: true,
    });
  });
});
