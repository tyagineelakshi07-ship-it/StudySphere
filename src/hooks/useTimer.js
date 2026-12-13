import { useContext } from "react";
import { TimerContext } from "../context/contexts.js";

// Short way to read the Pomodoro timer: const { timeLeft } = useTimer();
export function useTimer() {
  const value = useContext(TimerContext);
  if (!value) {
    throw new Error("useTimer must be used inside <TimerProvider>");
  }
  return value;
}
