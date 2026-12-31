import { beforeEach, expect, test } from "vitest";
import { viewerId } from "./viewer";

beforeEach(() => localStorage.clear());

test("creates an ID once and reuses it", () => {
  const first = viewerId();
  expect(first).toMatch(/^[0-9a-f-]{36}$/);
  expect(viewerId()).toBe(first);
});
