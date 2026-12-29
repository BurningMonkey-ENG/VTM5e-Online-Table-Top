import { expect, test, vi } from "vitest";
import { drawFaces } from "@/server/chance";

/** How far the counts are from equal ones (chi-square). */
function distance(counts: number[]): number {
  const expected = counts.reduce((sum, count) => sum + count, 0) / counts.length;
  return counts.reduce((sum, count) => sum + (count - expected) ** 2 / expected, 0);
}

test("DICE-12: draws as many faces as asked, whole numbers from 1 to 10", () => {
  for (const dice of [1, 2, 40]) {
    const faces = drawFaces(dice);
    expect(faces).toHaveLength(dice);
    for (const face of faces) expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).toContain(face);
  }
});

test("DICE-12, ARCH-3: each face is equally likely, and no die depends on the one before", () => {
  const single = new Array<number>(10).fill(0);
  const pairs = new Array<number>(100).fill(0);
  for (let request = 0; request < 25_000; request++) {
    const faces = drawFaces(40);
    for (const [place, face] of faces.entries()) {
      single[face - 1] = (single[face - 1] ?? 0) + 1;
      const next = faces[place + 1];
      if (next === undefined) continue;
      const pair = (face - 1) * 10 + next - 1;
      pairs[pair] = (pairs[pair] ?? 0) + 1;
    }
  }
  // Fair dice go beyond these about once in 100 million runs. A byte modulo 10 gives about 370.
  expect(distance(single)).toBeLessThan(56);
  expect(distance(pairs)).toBeLessThan(195);
}, 30_000);

test("DICE-12, ARCH-3: the faces do not come from Math.random", () => {
  const random = vi.spyOn(Math, "random");
  try {
    drawFaces(40);
    expect(random).not.toHaveBeenCalled();
  } finally {
    random.mockRestore();
  }
});
