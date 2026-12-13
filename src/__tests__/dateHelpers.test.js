import { toDateKey, getLastDays, formatMinutes, formatClock, getGreeting } from "../utils/dateHelpers.js";

test("toDateKey uses year-month-day", () => {
  expect(toDateKey(new Date(2026, 11, 5))).toBe("2026-12-05");
});

test("getLastDays returns N days, oldest first, ending today", () => {
  const days = getLastDays(7, new Date(2026, 11, 10));
  expect(days).toHaveLength(7);
  expect(days[0].key).toBe("2026-12-04");
  expect(days[6].key).toBe("2026-12-10");
});

test("formatMinutes", () => {
  expect(formatMinutes(0)).toBe("0m");
  expect(formatMinutes(45)).toBe("45m");
  expect(formatMinutes(135)).toBe("2h 15m");
});

test("formatClock", () => {
  expect(formatClock(1500)).toBe("25:00");
  expect(formatClock(65)).toBe("01:05");
  expect(formatClock(0)).toBe("00:00");
});

test("getGreeting changes during the day", () => {
  expect(getGreeting(new Date(2026, 0, 1, 9))).toBe("Good morning");
  expect(getGreeting(new Date(2026, 0, 1, 14))).toBe("Good afternoon");
  expect(getGreeting(new Date(2026, 0, 1, 20))).toBe("Good evening");
});