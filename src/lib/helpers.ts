import dayjs from "dayjs";
import { integerRegex } from "./regexes";

/**
 * A collection of reusable functions that
 * do something useful
 */

/**
 * Takes a Date object from the DB and converts it into a presentable string
 * @param date
 * @returns A string in the form "ddd, MMM D at h:mm A"
 */
export const dbTimeToPrettyString = (date: Date) =>
  dayjs(date).format("ddd[,] MMM D [at] h:mm A");

export function isEven(num: number) {
  return num % 2 === 0;
}

export function isInteger(value: string): boolean {
  return integerRegex.test(value);
}
