import { randomInt } from "node:crypto";

/** DICE-12: that many faces from 1 to 10, each equally likely, from a secure random source. */
export function drawFaces(dice: number): number[] {
  return Array.from({ length: dice }, () => randomInt(1, 11));
}
