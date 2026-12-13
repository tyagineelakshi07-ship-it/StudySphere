import {
  averageQuizScore,
  quizAverageByTopic,
  focusMinutesOnDay,
  focusMinutesPerDay,
  totalFocusMinutes,
  buildRecentActivity,
} from "../utils/stats.js";
import { toDateKey } from "../utils/dateHelpers.js";

const attempts = [
  { id: "1", topic: "React", percentage: 80, correct: 4, total: 5, completedAt: "2026-12-01T10:00:00.000Z" },
  { id: "2", topic: "React", percentage: 60, correct: 3, total: 5, completedAt: "2026-12-02T10:00:00.000Z" },
  { id: "3", topic: "SQL", percentage: 100, correct: 5, total: 5, completedAt: "2026-12-03T10:00:00.000Z" },
];

describe("quiz statistics", () => {
  test("average score is null when there are no quizzes", () => {
    expect(averageQuizScore([])).toBeNull();
  });

  test("average score is rounded", () => {
    expect(averageQuizScore(attempts)).toBe(80); // (80+60+100)/3
  });

  test("average by topic groups and sorts best first", () => {
    expect(quizAverageByTopic(attempts)).toEqual([
      { name: "SQL", score: 100, count: 1 },
      { name: "React", score: 70, count: 2 },
    ]);
  });
});

describe("focus statistics", () => {
  const today = new Date();
  const sessions = [
    { id: "a", minutes: 25, date: today.toISOString() },
    { id: "b", minutes: 30, date: today.toISOString() },
    { id: "c", minutes: 45, date: new Date(2020, 0, 1).toISOString() },
  ];

  test("minutes for one day", () => {
    expect(focusMinutesOnDay(sessions, toDateKey(today))).toBe(55);
  });

  test("total minutes", () => {
    expect(totalFocusMinutes(sessions)).toBe(100);
  });

  test("per-day list has one entry per day and today holds the minutes", () => {
    const list = focusMinutesPerDay(sessions, 7);
    expect(list).toHaveLength(7);
    expect(list[6].minutes).toBe(55);
    expect(list[0].minutes).toBe(0);
  });
});

test("recent activity mixes sources and puts the newest first", () => {
  const activity = buildRecentActivity({
    attempts,
    sessions: [{ id: "s", minutes: 25, date: "2026-12-05T10:00:00.000Z" }],
    notes: [{ id: "n", title: "Hooks", subject: "React", updatedAt: "2026-12-04T10:00:00.000Z" }],
  });
  expect(activity.map((item) => item.type)).toEqual(["focus", "note", "quiz", "quiz", "quiz"]);
  expect(buildRecentActivity({ attempts, sessions: [], notes: [] }, 2)).toHaveLength(2);
});