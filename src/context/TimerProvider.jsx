import { useCallback, useEffect, useRef, useState } from "react";
import { TimerContext } from "./contexts.js";
import { useStudy } from "../hooks/useStudy.js";
import { playBell, showDesktopNotification } from "../utils/alerts.js";
import { formatClock } from "../utils/dateHelpers.js";
import { SHORT_BREAK_MINUTES, LONG_BREAK_MINUTES } from "../utils/config.js";

// How long is one session of each mode?
function minutesForMode(mode, focusMinutes) {
  if (mode === "Short Break") return SHORT_BREAK_MINUTES;
  if (mode === "Long Break") return LONG_BREAK_MINUTES;
  return focusMinutes;
}

// The timer lives here (not inside the Pomodoro page), so it keeps
// running when the user visits another page.
function TimerProvider({ children }) {
  const { settings, addFocusSession } = useStudy();

  const [mode, setMode] = useState("Focus");
  const [focusMinutes, setFocusMinutes] = useState(settings.defaultFocusMinutes);
  const [timeLeft, setTimeLeft] = useState(settings.defaultFocusMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [message, setMessage] = useState("");

  // useRef stores a value WITHOUT causing a re-render.
  // We store the exact time when the timer should end. Using the real clock
  // keeps the timer accurate even if the browser slows down background tabs.
  const endTimeRef = useRef(0);

  const totalMinutes = minutesForMode(mode, focusMinutes);

  // Runs once when the countdown reaches zero.
  // useCallback is used because this function is a dependency of useEffect below.
  const finishTimer = useCallback(() => {
    setIsRunning(false);
    setTimeLeft(0);

    if (settings.soundOn) playBell();

    if (mode === "Focus") {
      addFocusSession(focusMinutes);
      setMessage("Focus complete! Great work. Take a break.");
      if (settings.notificationsOn) {
        showDesktopNotification("StudySphere", "Focus session complete! Time for a break.");
      }
    } else {
      setMessage("Break complete! Ready to study again?");
      if (settings.notificationsOn) {
        showDesktopNotification("StudySphere", "Break is over. Ready to study again?");
      }
    }
  }, [mode, focusMinutes, settings.soundOn, settings.notificationsOn, addFocusSession]);

  // Check the clock 4 times a second while the timer is running
  useEffect(() => {
    if (!isRunning) return;

    const intervalId = setInterval(() => {
      const secondsLeft = Math.ceil((endTimeRef.current - Date.now()) / 1000);
      if (secondsLeft <= 0) {
        clearInterval(intervalId); // stop right away so the session is only counted once
        finishTimer();
      } else {
        setTimeLeft(secondsLeft);
      }
    }, 250);

    // Cleanup: stop the interval when the timer pauses or the component closes
    return () => clearInterval(intervalId);
  }, [isRunning, finishTimer]);

  // Show the remaining time in the browser tab title
  useEffect(() => {
    document.title = isRunning ? `${formatClock(timeLeft)} · ${mode} | StudySphere` : "StudySphere";
  }, [isRunning, timeLeft, mode]);

  // ----- Actions used by the Pomodoro page -----

  function startPause() {
    if (isRunning) {
      setIsRunning(false); // pause: timeLeft is kept, so we can resume later
      return;
    }
    // Start, resume, or start again after finishing
    const secondsToRun = timeLeft === 0 ? totalMinutes * 60 : timeLeft;
    setTimeLeft(secondsToRun);
    endTimeRef.current = Date.now() + secondsToRun * 1000;
    setMessage("");
    setIsRunning(true);
  }

  function resetTimer() {
    setIsRunning(false);
    setTimeLeft(totalMinutes * 60);
    setMessage("");
  }

  function changeMode(newMode) {
    setMode(newMode);
    setIsRunning(false);
    setTimeLeft(minutesForMode(newMode, focusMinutes) * 60);
    setMessage("");
  }

  function changeDuration(minutes) {
    setFocusMinutes(minutes);
    setMode("Focus");
    setIsRunning(false);
    setTimeLeft(minutes * 60);
    setMessage("");
  }

  const value = {
    mode,
    focusMinutes,
    totalMinutes,
    timeLeft,
    isRunning,
    message,
    startPause,
    resetTimer,
    changeMode,
    changeDuration,
  };

  return <TimerContext.Provider value={value}>{children}</TimerContext.Provider>;
}

export default TimerProvider;
