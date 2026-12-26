import { describe, expect, it } from "vitest";
import {
  SPRING_PRESETS,
  clamp,
  createSpring,
  md,
  mix,
  rollDigits,
  seg,
  soft,
  spring,
} from "./d3motion-core";

describe("d3motion-core", () => {
  it("keeps easing and math helpers bounded", () => {
    expect(clamp(-1)).toBe(0);
    expect(clamp(2)).toBe(1);
    expect(mix(10, 20, 0.25)).toBe(12.5);
    expect(seg(5, 0, 10)).toBe(0.5);
    expect(md(-1, 5)).toBe(4);
    expect(spring(0)).toBe(0);
    expect(spring(1)).toBe(1);
    expect(soft(0)).toBe(0);
    expect(soft(1)).toBe(1);
    expect(spring(0.5)).toBeGreaterThan(0.5);
  });

  it("exposes all spring presets adapted from the d3motion-pro kit", () => {
    expect(Object.keys(SPRING_PRESETS)).toEqual([
      "follow",
      "settle",
      "soft",
      "lead",
      "trail",
      "pop",
      "fade",
    ]);
  });

  it("substeps a spring toward its target until settled", () => {
    const value = createSpring(0, "settle");
    value.setTarget(10, "follow");
    for (let i = 0; i < 180; i++) value.step(1 / 60);
    expect(value.value).toBeCloseTo(10, 1);
    expect(value.isSettled(0.05)).toBe(true);
  });

  it("renders an odometer digit strip for numeric changes", () => {
    const html = rollDigits("0", "2", 0.4);
    expect(html).toContain('class="rc"');
    expect(html).toContain("translateY(");
    expect(html).toContain(">9</b>");
  });
});
