/**
 * A collection of reusable functions that
 * check a user input type (ex. username, password, etc.)
 *
 * Each function performs basic formatting checks, such as
 * numbers in a first name, then formats the input if needed
 *
 * A function should never perform advanced behaviors, like
 * checking if a username exists
 */

import {
  emailRegex,
  nameRegex,
  positiveIntRegex,
  usernameRegex,
} from "./regexes";
import { isEven } from "./helpers";

export const checkName = (
  input: string,
):
  | { isProper: false; errorMessage: string }
  | { isProper: true; formattedInput: string } => {
  if (input.length === 0) {
    return {
      isProper: false,
      errorMessage: "Name cannot be blank",
    };
  }

  const trimmedInput = input.trim();
  const splitNames = trimmedInput.split(" ");
  if (splitNames.length > 3) {
    return {
      isProper: false,
      errorMessage: "Name cannot have more than 2 spaces",
    };
  }

  if (trimmedInput.length > 30) {
    return {
      isProper: false,
      errorMessage: "Name too long (max 30 characters)",
    };
  }

  if (splitNames.map((name) => nameRegex.test(name)).includes(false)) {
    return {
      isProper: false,
      errorMessage: "Only alphabetical names are accepted",
    };
  }

  return {
    isProper: true,
    formattedInput: trimmedInput,
  };
};

export const checkUsername = (
  input: string,
):
  | { isProper: false; errorMessage: string }
  | { isProper: true; formattedInput: string } => {
  if (input.length === 0) {
    return {
      isProper: false,
      errorMessage: "Username cannot be blank",
    };
  }

  if (input.length < 6) {
    return {
      isProper: false,
      errorMessage: "Username too short (min. 6 characters)",
    };
  }

  if (input.length > 20) {
    return {
      isProper: false,
      errorMessage: "Username too long (max. 20 characters)",
    };
  }

  if (!usernameRegex.test(input)) {
    return {
      isProper: false,
      errorMessage: "Username can only be alphanumeric",
    };
  }

  return {
    isProper: true,
    formattedInput: input,
  };
};

export const checkPassword = (
  input: string,
):
  | { isProper: false; errorMessage: string }
  | { isProper: true; formattedInput: string } => {
  if (input.length === 0) {
    return {
      isProper: false,
      errorMessage: "Password cannot be blank",
    };
  }

  if (input.length < 9) {
    return {
      isProper: false,
      errorMessage: "Password too short (min. 9 characters)",
    };
  }

  return {
    isProper: true,
    formattedInput: input,
  };
};

export const checkEmail = (
  input: string,
):
  | { isProper: false; errorMessage: string }
  | { isProper: true; formattedInput: string } => {
  if (!emailRegex.test(input)) {
    return {
      isProper: false,
      errorMessage: "Invalid email",
    };
  }

  return {
    isProper: true,
    formattedInput: input,
  };
};

// Returns true if master key code has no errors in it, and a string array of the warning messages which the keycode triggers (can be empty an array).
// Returns false if there was an error encountered and a string array of the error message that caused it.
export const checkMasterKeyCode = (checkMasterKeyCodeParams: {
  masterKeyCode: string;
  minDepth: number;
  maxDepth: number;
  numPins: number;
}):
  | { noErrors: false; errorMessage: string }
  | { noErrors: true; warningMessages: string[] } => {
  const errorMessages: Array<string> = [];
  let previousDigitEven: boolean | undefined;
  let minDepthReqMet = false;

  if (!positiveIntRegex.test(checkMasterKeyCodeParams.masterKeyCode)) {
    return {
      noErrors: false,
      errorMessage: "Error: Master key must be an integer",
    };
  }
  const keyCodeDigits = checkMasterKeyCodeParams.masterKeyCode
    .split("")
    .map(Number);

  if (keyCodeDigits.length != checkMasterKeyCodeParams.numPins) {
    return {
      noErrors: false,
      errorMessage: "Error: Master key has the wrong number of digits",
    };
  }

  for (const digit of keyCodeDigits) {
    // Check that each digit of the grandmaster key code is within the depth range
    if (
      digit < checkMasterKeyCodeParams.minDepth ||
      digit > checkMasterKeyCodeParams.maxDepth
    ) {
      return {
        noErrors: false,
        errorMessage: "Error: Master key digit is outside of depth range",
      };
    }
  }

  for (const digit of keyCodeDigits) {
    // Check that grandmaster key code alternates between even and odd (starting even or odd doesn't matter)
    if (
      previousDigitEven !== undefined &&
      previousDigitEven === isEven(digit)
    ) {
      errorMessages.push(
        "Adjacent digits in the master key code should alternate between even and odd",
      );
      break;
    }
    previousDigitEven = isEven(digit);
  }

  for (const digit of keyCodeDigits) {
    // Check that grandmaster key code has at least 1 bitting of the minimum depth
    if (digit === checkMasterKeyCodeParams.minDepth) {
      minDepthReqMet = true;
    }
  }
  if (!minDepthReqMet) {
    errorMessages.push(
      "Master key code should have at least one bitting of the minimum depth",
    );
  }
  return { noErrors: true, warningMessages: errorMessages };
};
