import { hashPassword } from "../utils/auth.js";

test("the same password always gives the same 64-character hash", async () => {
  const first = await hashPassword("secret123");
  const second = await hashPassword("secret123");
  expect(first).toBe(second);
  expect(first).toMatch(/^[0-9a-f]{64}$/);
});

test("different passwords give different hashes and the password is not visible", async () => {
  const a = await hashPassword("secret123");
  const b = await hashPassword("secret124");
  expect(a).not.toBe(b);
  expect(a).not.toContain("secret");
});