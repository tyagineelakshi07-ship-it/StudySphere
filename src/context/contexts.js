import { createContext } from "react";

// A Context is like a "shared box" of data.
// Any component inside the matching Provider can read from the box
// without passing props through every level.
export const StudyContext = createContext(null); // tasks, notes, quizzes, settings, user
export const TimerContext = createContext(null); // Pomodoro timer
