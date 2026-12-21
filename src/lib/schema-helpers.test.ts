import { describe, expect, it } from "vitest";
import { uuidId, uuidRef } from "./schema-helpers";

describe("schema-helpers", () => {
  it("builds a primary-key uuid column", () => {
    const col = uuidId();
    expect(col).toBeDefined();
  });

  it("builds named foreign-key uuid columns", () => {
    const col = uuidRef("student_id");
    expect(col).toBeDefined();
  });
});
