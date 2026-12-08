import { describe, expect, it } from "vitest";
import { eyeOffset } from "./pointer";

describe("eyeOffset", () => {
  it("keeps the eyes centred when the pointer is on the mascot", () => {
    expect(eyeOffset(0, 0)).toEqual([0, 0]);
  });

  it("looks all the way once the pointer is far away", () => {
    expect(eyeOffset(1000, 0)).toEqual([70, 0]);
    expect(eyeOffset(0, -1000)).toEqual([0, -56]);
  });

  it("looks part of the way when the pointer is close", () => {
    const [x, y] = eyeOffset(130, 0);
    expect(x).toBeCloseTo(35);
    expect(y).toBe(0);
  });
});
