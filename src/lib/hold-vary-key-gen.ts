import { isEven } from "./helpers";

/*
Returns a set of all viable key codes using the hold and vary key generation method, EXCEPT for the grandmaster key.

  Notes:
    Assumes holdVaryPattern never has only holds... Make sure the provided argument is good!!!!
    holdVaryPattern is an array of strings with each index containing "H" if hold and "V" if vary
*/

export function genHVKeyCodes(
  grandmasterKeyCode: string,
  depthRange: [number, number],
  numPins: number,
  macs: number,
  holdVaryPattern: string[],
) {
  let minEvenDepth: number;
  let minOddDepth: number;
  // Find numbers corresponding to the minimum depth that is even and minimum depth that is odd
  if (isEven(depthRange[0])) {
    minEvenDepth = depthRange[0];
    minOddDepth = depthRange[0] + 1;
  } else {
    minEvenDepth = depthRange[0] + 1;
    minOddDepth = depthRange[0];
  }
  // Keycodes must be stored as string because keycodes may have leading 0s
  const keyCodes = new Set<string>();

  // Set hold codes to the master key value, set vary codes to the minimum even or odd depth
  const startingKeyCodeString: string[] = [];
  for (let i = 0; i < grandmasterKeyCode.length; i++) {
    if (holdVaryPattern[i]!.toUpperCase() === "H") {
      startingKeyCodeString[i] = grandmasterKeyCode[i]!;
    } else if (isEven(parseInt(grandmasterKeyCode[i]!))) {
      startingKeyCodeString[i] = minEvenDepth.toString();
    } else {
      startingKeyCodeString[i] = minOddDepth.toString();
    }
  }
  const startingKeyCode: number[] = startingKeyCodeString.map(Number);
  const keyCode: number[] = Array.from(startingKeyCode);

  const varyPinNumbers: number[] = [];
  // Get the numbers of vary pins in an array one after the other
  for (let pinNum = 0; pinNum < numPins; pinNum++) {
    if (holdVaryPattern[pinNum]!.toUpperCase() === "V") {
      varyPinNumbers[varyPinNumbers.length] = pinNum;
    }
  }

  if (varyPinNumbers.length === 0) {
    throw new Error("Hold & vary pattern must vary at least one position");
  }

  let exit = false;
  while (!exit) {
    // Check if keycode is above the maximum adjacent cut specification
    let satisfiesMacs = true;
    for (let digit = 1; digit < numPins; digit++) {
      if (Math.abs(keyCode[digit]! - keyCode[digit - 1]!) > macs) {
        satisfiesMacs = false;
      }
    }
    if (satisfiesMacs) {
      let keyCodeString = "";
      for (const digit of keyCode) {
        keyCodeString += digit.toString();
      }
      if (keyCodeString !== grandmasterKeyCode) {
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
      if (keyCode[pinNum]! > depthRange[1]) {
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
