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

import { emailRegex, nameRegex, usernameRegex } from "./regexes";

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
