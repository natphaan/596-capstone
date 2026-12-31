import { isEven } from "./helpers";
import { checkMasterKeyCode } from "./input-checkers";
import { positiveIntRegex } from "./regexes";
/*
Returns a set of all viable key codes using the hold and vary key generation method, EXCEPT for the grandmaster key.
    holdVaryPattern is an array of strings with each index containing "H" if hold and "V" if vary
*/

function checkParams(genHVKeyCodesParams: {
  grandmasterKeyCode: string;
  depthRange: [number, number];
  numPins: number;
  macs: number;
  holdVaryPattern: string[];
}) {
  const result = checkMasterKeyCode({
    masterKeyCode: genHVKeyCodesParams.grandmasterKeyCode,
    minDepth: genHVKeyCodesParams.depthRange[0],
    maxDepth: genHVKeyCodesParams.depthRange[1],
    numPins: genHVKeyCodesParams.numPins,
  });
  if (!result.noErrors) {
    throw new Error(result.errorMessage);
  }

  if (
    isNaN(genHVKeyCodesParams.depthRange[0]) ||
    !positiveIntRegex.test(String(genHVKeyCodesParams.depthRange[0]))
  ) {
    throw new Error("Minimum depth must be an integer");
  }
  if (
    isNaN(genHVKeyCodesParams.depthRange[1]) ||
    !positiveIntRegex.test(String(genHVKeyCodesParams.depthRange[1]))
  ) {
    throw new Error("Maximum depth must be an integer");
  }
  if (genHVKeyCodesParams.depthRange[1] > 9) {
    throw new Error("Maximum depth cannot be greater than 9");
  }
  if (genHVKeyCodesParams.depthRange[1] < 0) {
    throw new Error("The maximum bitting depth cannot be negative");
  }
  if (genHVKeyCodesParams.depthRange[0] > 9) {
    throw new Error("Minimum depth cannot be greater than 9");
  }
  if (genHVKeyCodesParams.depthRange[0] < 0) {
    throw new Error("The minimum bitting depth cannot be negative");
  }
  if (genHVKeyCodesParams.depthRange[0] > genHVKeyCodesParams.depthRange[1]) {
    throw new Error(
      "The minimum bitting depth cannot be greater than the maximum depth range",
    );
  }

  if (
    isNaN(genHVKeyCodesParams.numPins) ||
    !positiveIntRegex.test(String(genHVKeyCodesParams.numPins))
  ) {
    throw new Error("Number of pins must be an integer");
  }
  if (
    genHVKeyCodesParams.numPins !==
    genHVKeyCodesParams.grandmasterKeyCode.length
  ) {
    throw new Error(
      "The length of the master key code must be equal to the number of pins",
    );
  }
  if (genHVKeyCodesParams.numPins < 0) {
    throw new Error("Number of pins cannot negative");
  }
  if (
    genHVKeyCodesParams.numPins !== genHVKeyCodesParams.holdVaryPattern.length
  ) {
    throw new Error(
      "The length of the HV pattern must be equal to the number of pins",
    );
  }

  if (
    isNaN(genHVKeyCodesParams.macs) ||
    !positiveIntRegex.test(String(genHVKeyCodesParams.macs))
  ) {
    throw new Error("MACS must be an integer");
  }
  if (genHVKeyCodesParams.macs < 0) {
    throw new Error("MACS cannot negative");
  }

  let allHold = true;
  let allVary = true;
  for (const chamber of genHVKeyCodesParams.holdVaryPattern) {
    if (chamber.toUpperCase() !== "H" && chamber.toUpperCase() !== "V") {
      throw new Error("Hold and vary key code must only contain 'H' or 'V'");
    } else if (chamber.toUpperCase() === "H") {
      allVary = false;
    } else if (chamber.toUpperCase() === "V") {
      allHold = false;
    }
  }
  if (allHold) {
    throw new Error("HV pattern must include at least one vary");
  }
  if (allVary) {
    throw new Error("HV pattern must include at least one hold");
  }
}

export function genHVKeyCodes(genHVKeyCodesParams: {
  grandmasterKeyCode: string;
  depthRange: [number, number];
  numPins: number;
  macs: number;
  holdVaryPattern: string[];
}) {
  checkParams(genHVKeyCodesParams);
  let minEvenDepth: number;
  let minOddDepth: number;
  // Find numbers corresponding to the minimum depth that is even and minimum depth that is odd
  if (isEven(genHVKeyCodesParams.depthRange[0])) {
    minEvenDepth = genHVKeyCodesParams.depthRange[0];
    minOddDepth = genHVKeyCodesParams.depthRange[0] + 1;
  } else {
    minEvenDepth = genHVKeyCodesParams.depthRange[0] + 1;
    minOddDepth = genHVKeyCodesParams.depthRange[0];
  }
  // Keycodes must be stored as string because keycodes may have leading 0s
  const keyCodes = new Set<string>();

  // Set hold codes to the master key value, set vary codes to the minimum even or odd depth
  const startingKeyCodeString: string[] = [];
  for (let i = 0; i < genHVKeyCodesParams.grandmasterKeyCode.length; i++) {
    if (genHVKeyCodesParams.holdVaryPattern[i]!.toUpperCase() === "H") {
      startingKeyCodeString[i] = genHVKeyCodesParams.grandmasterKeyCode[i]!;
    } else if (isEven(parseInt(genHVKeyCodesParams.grandmasterKeyCode[i]!))) {
      startingKeyCodeString[i] = minEvenDepth.toString();
    } else {
      startingKeyCodeString[i] = minOddDepth.toString();
    }
  }
  const startingKeyCode: number[] = startingKeyCodeString.map(Number);
  const keyCode: number[] = Array.from(startingKeyCode);

  const varyPinNumbers: number[] = [];
  // Get the numbers of vary pins in an array one after the other
  for (let pinNum = 0; pinNum < genHVKeyCodesParams.numPins; pinNum++) {
    if (genHVKeyCodesParams.holdVaryPattern[pinNum]!.toUpperCase() === "V") {
      varyPinNumbers[varyPinNumbers.length] = pinNum;
    }
  }

  let exit = false;
  while (!exit) {
    // Check if keycode is above the maximum adjacent cut specification
    let satisfiesMacs = true;
    for (let digit = 1; digit < genHVKeyCodesParams.numPins; digit++) {
      if (
        Math.abs(keyCode[digit]! - keyCode[digit - 1]!) >
        genHVKeyCodesParams.macs
      ) {
        satisfiesMacs = false;
      }
    }
    if (satisfiesMacs) {
      let keyCodeString = "";
      for (const digit of keyCode) {
        keyCodeString += digit.toString();
      }
      if (keyCodeString !== genHVKeyCodesParams.grandmasterKeyCode) {
        keyCodes.add(keyCodeString);
      }
    }
    // Increment rightmost vary pin by 2
    keyCode[varyPinNumbers.at(-1)!]! += 2;
    // If increment by 2 would cause an overflow, reset pin to min value and carry the +2 to the vary pin to the left
    for (
      let varyPinNumbersIndex = varyPinNumbers.length - 1;
      varyPinNumbersIndex >= 0;
      varyPinNumbersIndex--
    ) {
      const pinNum = varyPinNumbers[varyPinNumbersIndex]!;
      if (keyCode[pinNum]! > genHVKeyCodesParams.depthRange[1]) {
        // Exit loops as all keys have been generated (leftmost vary pin has overflowed)
        if (pinNum === varyPinNumbers[0]) {
          exit = true;
          break;
        }
        // Reset pin value and carry +2 to vary pin to the left
        keyCode[pinNum] = startingKeyCode[pinNum]!;
        keyCode[varyPinNumbers[varyPinNumbersIndex - 1]!]! += 2;
      }
    }
  }
  return keyCodes;
}
