// Functions that calculate numbers for the Home and Performance pages.
// They only READ the saved data and return results (no React inside).

import { getLastDays, toDateKey } from "./dateHelpers.js";

// Total focus minutes studied on one day
export function focusMinutesOnDay(sessions, dayKey) {
  return sessions
    .filter((session) => toDateKey(session.date) === dayKey)
    .reduce((total, session) => total + session.minutes, 0);
}

// [{ key, label, minutes }, ...] for the last N days (used by the bar chart)
export function focusMinutesPerDay(sessions, dayCount) {
  return getLastDays(dayCount).map((day) => ({
    ...day,
    minutes: focusMinutesOnDay(sessions, day.key),
  }));
}

export function totalFocusMinutes(sessions) {
  return sessions.reduce((total, session) => total + session.minutes, 0);
}

// Average of all quiz percentages (returns null when there are no quizzes)
export function averageQuizScore(attempts) {
  if (attempts.length === 0) return null;
  const sum = attempts.reduce((total, attempt) => total + attempt.percentage, 0);
  return Math.round(sum / attempts.length);
}

// Groups quiz attempts by topic and averages each one:
// [{ name: "React Hooks", score: 80, count: 2 }, ...] best score first
export function quizAverageByTopic(attempts) {
  const groups = {};
  attempts.forEach((attempt) => {
    const name = attempt.topic || "Untitled quiz";
    if (!groups[name]) groups[name] = { total: 0, count: 0 };
    groups[name].total += attempt.percentage;
    groups[name].count += 1;
  });

  return Object.entries(groups)
    .map(([name, { total, count }]) => ({ name, score: Math.round(total / count), count }))
    .sort((a, b) => b.score - a.score);
}

// Combines quizzes, focus sessions and notes into one "recent activity" list.
export function buildRecentActivity({ attempts, sessions, notes }, limit = 6) {
  const items = [];

  attempts.forEach((attempt) =>
    items.push({
      id: `quiz-${attempt.id}`,
      type: "quiz",
      title: `Quiz completed: ${attempt.topic}`,
      detail: `${attempt.correct} of ${attempt.total} correct`,
      result: `${attempt.percentage}%`,
      time: attempt.completedAt,
    })
  );

  sessions.forEach((session) =>
    items.push({
      id: `focus-${session.id}`,
      type: "focus",
      title: "Focus session completed",
      detail: "Pomodoro timer",
      result: `${session.minutes} min`,
      time: session.date,
    })
  );

  notes.forEach((note) =>
    items.push({
      id: `note-${note.id}`,
      type: "note",
      title: `Note saved: ${note.title}`,
      detail: note.subject,
      result: "Note",
      time: note.updatedAt || note.date,
    })
  );

  return items
    .filter((item) => item.time)
    .sort((a, b) => new Date(b.time) - new Date(a.time))
    .slice(0, limit);
}
