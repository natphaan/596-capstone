function isEven(num: number) {
  return num % 2 === 0;
}

export function checkKeyCode(
  grandmasterKeyCode: string,
  minDepth: number,
  numPins: number,
) {
  let isAlternating = true;
  let previousDigitEven: boolean | undefined;
  let containsMinDepth = false;

  const keyCodeDigits = grandmasterKeyCode.split("").map(Number);

  if (keyCodeDigits.length != numPins) {
    return false;
  }

  for (const digit of keyCodeDigits) {
    // Must enforce that grandmaster key code alternates between even and odd (starting even or odd doesn't matter)
    if (
      previousDigitEven !== undefined &&
      previousDigitEven === isEven(digit)
    ) {
      isAlternating = false;
      break;
    }
    previousDigitEven = isEven(digit);

    // Must enforce that grandmaster key code has at least 1 bitting of the minimum depth
    if (digit === minDepth) {
      containsMinDepth = true;
    }
  }
  return isAlternating && containsMinDepth;
}

// Assumes holdVaryPattern never has only holds... Make sure the provided argument is good!!!!
// holdVaryPattern is an array of strings with each index containing "H" if hold and "V" if vary
// Grandmaster key code must be stored as a string because leading 0s in numbers are not allowed
export function genHierarchy(
  grandmasterKeyCode: string,
  depthRange: [number, number],
  numPins: number,
  keyBrand: string,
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

  const startingKeyCodeString: string[] = [];
  for (let i = 0; i < grandmasterKeyCode.length; i++) {
    if (isEven(parseInt(grandmasterKeyCode[i]!))) {
      startingKeyCodeString[i] = minEvenDepth.toString();
    } else {
      startingKeyCodeString[i] = minOddDepth.toString();
    }
  }
  const startingKeyCode: number[] = startingKeyCodeString.map(Number);
  const keyCode: number[] = Array.from(startingKeyCode);

  /*
  let rightmostVaryPin: number;
  // Find rightmost vary pin
  for (let pinNum = numPins - 1; pinNum > 0; pinNum--) {
    if (holdVaryPattern[pinNum]!.toUpperCase() === "V") {
      rightmostVaryPin = pinNum;
      break;
    }
  }
   */

  let exit = false;
  while (!exit) {
    keyCodes.add(keyCode.toString());
    keyCode[numPins - 1]! += 2;
    // If increment by 2 would cause an overflow, reset pin to min value and carry the +2 to the column to the left
    for (let pinNum = numPins - 1; pinNum >= 0; pinNum--) {
      if (keyCode[pinNum]! > depthRange[1]) {
        // Exit loops as all keys have been generated
        if (pinNum === 0) {
          exit = true;
          break;
        }
        // Reset pin value and carry +2
        console.log("PIN NUM: " + pinNum);
        keyCode[pinNum] = startingKeyCode[pinNum]!;
        console.log(startingKeyCode[pinNum]);
        keyCode[pinNum - 1]! += 2;
      }
    }
  }

  for (const key of keyCodes) {
    console.log(key);
  }
  console.log(keyCodes.size);
}

genHierarchy("123456", [0, 9], 6, "Schlage", 7, ["H", "H", "H", "V", "V", "V"]);
